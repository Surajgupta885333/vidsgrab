import type {
  DownloadFormat,
  InstagramInfo,
  InstagramMediaItem,
  VideoOption,
} from "./types";
import { formatDuration, formatFileSize } from "./format-utils";

const PARSE_PATH = "/api/contentsite_api/media/parse";
const PARSE_URLS = [
  `https://api.vidssave.com${PARSE_PATH}`,
  `https://api-ak.vidssave.com${PARSE_PATH}`,
];

const VIDSSAVE_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Content-Type": "application/x-www-form-urlencoded",
  Origin: "https://vidssave.com",
  Referer: "https://vidssave.com/",
};

const VIDEO_QUALITY_ORDER = [
  "2160P",
  "1440P",
  "1080P",
  "720P",
  "480P",
  "360P",
  "240P",
  "144P",
] as const;

export interface VidssaveResource {
  resource_id: string;
  quality: string;
  format: string;
  type: "video" | "audio" | "image";
  size: number;
  download_url: string;
}

export interface VidssaveParseResult {
  id: string;
  title: string;
  thumbnail: string;
  duration: number;
  durationString: string;
  channel: string;
  resources: VidssaveResource[];
}

interface VidssaveApiResponse {
  data?: {
    id?: string;
    title?: string;
    thumbnail?: string;
    duration?: number;
    resources?: VidssaveResource[];
    user_item?: { nickname?: string };
  };
  message?: string;
  code?: number;
}

const parseCache = new Map<
  string,
  { result: VidssaveParseResult; expiresAt: number }
>();

const CACHE_TTL_MS = 10 * 60 * 1000;
const PARSE_TIMEOUT_MS = 30_000;
const PARSE_MAX_RETRIES = 3;

const DEFAULT_VIDSSAVE_AUTH = "20250901majwlqo";
const DEFAULT_VIDSSAVE_DOMAIN = "api.vidssave.com";
const DOMAIN_CANDIDATES = ["api.vidssave.com", "api-ak.vidssave.com"] as const;

const PLACEHOLDER_AUTH_VALUES = new Set([
  "",
  "your_vidssave_auth_token",
  "not allow",
]);

interface VidssaveConfig {
  auth: string;
  domain: string;
}

function resolveAuth(raw?: string): string {
  const trimmed = raw?.trim() || "";
  if (PLACEHOLDER_AUTH_VALUES.has(trimmed) || trimmed.length < 8) {
    return DEFAULT_VIDSSAVE_AUTH;
  }
  return trimmed;
}

function resolveDomain(raw?: string): string {
  const trimmed = raw?.trim() || "";
  if ((DOMAIN_CANDIDATES as readonly string[]).includes(trimmed)) {
    return trimmed;
  }
  return DEFAULT_VIDSSAVE_DOMAIN;
}

function getVidssaveConfig(): VidssaveConfig {
  return {
    auth: resolveAuth(process.env.VIDSSAVE_AUTH),
    domain: resolveDomain(process.env.VIDSSAVE_DOMAIN),
  };
}

function maskAuth(auth: string): string {
  if (auth.length <= 6) return "***";
  return `${auth.slice(0, 4)}...${auth.slice(-2)}`;
}

function getVidssaveConfigCandidates(): VidssaveConfig[] {
  const envAuth = resolveAuth(process.env.VIDSSAVE_AUTH);
  const envDomain = resolveDomain(process.env.VIDSSAVE_DOMAIN);
  const candidates: VidssaveConfig[] = [];
  const seen = new Set<string>();

  const add = (auth: string, domain: string) => {
    const key = `${auth}::${domain}`;
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ auth, domain });
  };

  add(envAuth, envDomain);

  for (const domain of DOMAIN_CANDIDATES) {
    add(envAuth, domain);
    add(DEFAULT_VIDSSAVE_AUTH, domain);
  }

  return candidates;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractNestedMessage(msg: string): string {
  const jsonMatch = msg.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return msg;

  try {
    const nested = JSON.parse(jsonMatch[0]) as {
      msg?: string;
      status_code?: string;
      tracker?: { analyze_msg?: string };
    };
    return (
      nested.tracker?.analyze_msg ||
      nested.msg ||
      nested.status_code ||
      msg
    );
  } catch {
    return msg;
  }
}

function isAuthFailure(json: {
  status?: number;
  status_code?: string;
  msg?: string;
}): boolean {
  const code = json.status_code?.toLowerCase() || "";
  const msg = (json.msg || "").toLowerCase();
  return (
    code === "auth_failed" ||
    msg === "not allow" ||
    msg.includes("auth failed")
  );
}

function isAnalyzeFailure(json: {
  status?: number;
  status_code?: string;
  msg?: string;
}): boolean {
  const code = json.status_code?.toLowerCase() || "";
  const msg = (json.msg || "").toLowerCase();
  return (
    code === "analyze_failed" ||
    code === "content_not_found" ||
    code === "not_result" ||
    msg.includes("analyze failed") ||
    msg.includes("analyze_msg") ||
    msg.includes("parse error")
  );
}

function buildParseError(
  json: {
    status?: number;
    status_code?: string;
    msg?: string;
    message?: string;
  },
  httpStatus: number
): Error {
  if (isAuthFailure(json)) {
    return new Error("VIDSSAVE_AUTH_FAILED");
  }

  if (isAnalyzeFailure(json) || json.status === 0) {
    const raw = json.msg || json.message || json.status_code || "";
    const detail = raw ? extractNestedMessage(raw) : "";
    if (
      detail.toLowerCase().includes("analyze failed") ||
      json.status_code?.toLowerCase() === "analyze_failed"
    ) {
      return new Error("VIDSSAVE_ANALYZE_FAILED");
    }
    return new Error(
      detail || "No downloadable formats found. The content may be private or restricted."
    );
  }

  if (!json.msg && !json.message) {
    return new Error(`Video lookup failed (${httpStatus}). Please try again.`);
  }

  return new Error(extractNestedMessage(json.msg || json.message || ""));
}

function isRetryableParseError(error: Error): boolean {
  return (
    error.name === "AbortError" ||
    error.message === "VIDSSAVE_AUTH_FAILED" ||
    error.message === "VIDSSAVE_ANALYZE_FAILED" ||
    error.message.includes("fetch failed") ||
    error.message.includes("network") ||
    error.message.includes("lookup failed") ||
    error.message.includes("timed out")
  );
}

async function requestVidssaveParse(
  normalized: string,
  origin: VidssaveOrigin,
  config: VidssaveConfig,
  parseUrl: string
): Promise<VidssaveApiResponse & { status?: number; status_code?: string; msg?: string }> {
  const body = new URLSearchParams({
    auth: config.auth,
    domain: config.domain,
    origin,
    link: normalized,
  });

  const headers: Record<string, string> = {
    ...VIDSSAVE_HEADERS,
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.9",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    ...(origin === "ins"
      ? { Referer: "https://vidssave.com/ins" }
      : {}),
  };

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= PARSE_MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), PARSE_TIMEOUT_MS);

    try {
      const response = await fetch(parseUrl, {
        method: "POST",
        headers,
        body: body.toString(),
        cache: "no-store",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const rawText = await response.text();
      let json: VidssaveApiResponse & {
        status?: number;
        status_code?: string;
        msg?: string;
      };

      try {
        json = JSON.parse(rawText) as typeof json;
      } catch {
        console.error(
          `[vidssave] Non-JSON response (${response.status}) from ${parseUrl}:`,
          rawText.slice(0, 200)
        );
        throw new Error(
          `Video lookup failed (${response.status}). Please try again.`
        );
      }

      if (!response.ok) {
        throw buildParseError(json, response.status);
      }

      if (
        isAuthFailure(json) ||
        isAnalyzeFailure(json) ||
        json.status === 0 ||
        !json.data?.resources?.length
      ) {
        throw buildParseError(json, response.status);
      }

      return json;
    } catch (error) {
      clearTimeout(timeoutId);
      lastError =
        error instanceof Error
          ? error
          : new Error("Video lookup failed. Please try again.");

      if (lastError.name === "AbortError") {
        lastError = new Error("Video lookup timed out. Please try again.");
      }

      if (attempt < PARSE_MAX_RETRIES && isRetryableParseError(lastError)) {
        await sleep(800 * (attempt + 1));
        continue;
      }

      throw lastError;
    }
  }

  throw lastError || new Error("Video lookup failed. Please try again.");
}

function normalizeYouTubeUrl(url: string): string {
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    const videoId =
      parsed.searchParams.get("v") ||
      parsed.pathname.split("/shorts/")[1]?.split(/[?/]/)[0] ||
      parsed.pathname.split("/")[1];
    if (videoId && videoId.length === 11) {
      return `https://www.youtube.com/watch?v=${videoId}`;
    }
  } catch {
    // fall through
  }
  return trimmed;
}

function qualityToLabel(quality: string): string {
  if (quality === "2160P") return "4K";
  return quality.toLowerCase().replace(/p$/i, "p");
}

function labelToVidssaveQuality(label: string): string {
  if (label === "4K") return "2160P";
  return label.toUpperCase();
}

function formatToExt(format: string, type: string): string {
  const f = format.toLowerCase();
  if (type === "audio") {
    if (f === "m4a" || f === "opus") return "mp3";
    return f;
  }
  if (f === "webm") return "mp4";
  return f === "mp4" ? "mp4" : f;
}

function preferResource(
  current: VidssaveResource | undefined,
  candidate: VidssaveResource
): VidssaveResource {
  if (!current) return candidate;
  const score = (r: VidssaveResource) => {
    let s = 0;
    if (r.format.toUpperCase() === "MP4") s += 10;
    if (r.size > 0) s += 1;
    return s;
  };
  return score(candidate) >= score(current) ? candidate : current;
}

function pickVideoResource(
  resources: VidssaveResource[],
  vsQuality: string
): VidssaveResource | undefined {
  const matches = resources.filter(
    (r) => r.type === "video" && r.quality.toUpperCase() === vsQuality
  );
  return matches.reduce<VidssaveResource | undefined>(
    (best, r) => preferResource(best, r),
    undefined
  );
}

function pickBestAudio(resources: VidssaveResource[]): VidssaveResource | undefined {
  const audio = resources.filter((r) => r.type === "audio");
  if (!audio.length) return undefined;

  const ranked = [...audio].sort((a, b) => {
    const score = (r: VidssaveResource) => {
      const fmt = r.format.toUpperCase();
      if (fmt === "M4A") return 100;
      if (fmt === "MP3") return 90;
      if (r.quality.includes("128")) return 80;
      if (r.quality.includes("256")) return 70;
      return r.size;
    };
    return score(b) - score(a);
  });

  return ranked[0];
}

type VidssaveOrigin = "cache" | "ins";

function cacheKey(origin: VidssaveOrigin, url: string): string {
  return `${origin}:${url}`;
}

export function normalizeInstagramUrl(url: string): string {
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    const match = parsed.pathname.match(
      /\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/
    );
    if (match) {
      const segment = match[1] === "reels" ? "reel" : match[1];
      return `https://www.instagram.com/${segment}/${match[2]}/`;
    }
    const storyMatch = parsed.pathname.match(/\/stories\/[^/]+\/(\d+)/);
    if (storyMatch) {
      return `https://www.instagram.com/stories/${parsed.pathname.split("/")[3]}/${storyMatch[1]}/`;
    }
  } catch {
    // fall through
  }
  return trimmed;
}

async function parseViaVidssave(
  url: string,
  origin: VidssaveOrigin,
  options?: { skipCache?: boolean }
): Promise<VidssaveParseResult> {
  const normalized =
    origin === "ins" ? normalizeInstagramUrl(url) : normalizeYouTubeUrl(url);
  const key = cacheKey(origin, normalized);

  if (!options?.skipCache) {
    const cached = parseCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
  }

  const configs = getVidssaveConfigCandidates();
  let json: VidssaveApiResponse & {
    status?: number;
    status_code?: string;
    msg?: string;
  } | null = null;
  let lastError: Error | null = null;

  console.log(
    `[vidssave] Parsing ${origin} url=${normalized} candidates=${configs.length}`
  );

  attemptLoop: for (const parseUrl of PARSE_URLS) {
    for (const config of configs) {
      try {
        console.log(
          `[vidssave] Trying ${parseUrl} domain=${config.domain} auth=${maskAuth(config.auth)}`
        );
        json = await requestVidssaveParse(
          normalized,
          origin,
          config,
          parseUrl
        );
        console.log(
          `[vidssave] Success domain=${config.domain} resources=${json.data?.resources?.length ?? 0}`
        );
        lastError = null;
        break attemptLoop;
      } catch (error) {
        lastError =
          error instanceof Error
            ? error
            : new Error("Video lookup failed. Please try again.");

        console.error(
          `[vidssave] Failed ${parseUrl} domain=${config.domain} auth=${maskAuth(config.auth)}:`,
          lastError.message
        );
      }
    }
  }

  if (!json?.data?.resources?.length) {
    throw (
      lastError ||
      new Error("No downloadable formats found. The content may be private or restricted.")
    );
  }

  const duration = json.data.duration || 0;
  const defaultTitle = origin === "ins" ? "Instagram Media" : "YouTube Video";
  const defaultChannel = origin === "ins" ? "Instagram" : "YouTube";

  const result: VidssaveParseResult = {
    id: json.data.id || "",
    title: json.data.title || defaultTitle,
    thumbnail: json.data.thumbnail || "",
    duration,
    durationString: duration > 0 ? formatDuration(duration) : "",
    channel: json.data.user_item?.nickname || defaultChannel,
    resources: json.data.resources,
  };

  parseCache.set(key, {
    result,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return result;
}

export async function parseYouTubeViaVidssave(
  url: string,
  options?: { skipCache?: boolean }
): Promise<VidssaveParseResult> {
  return parseViaVidssave(url, "cache", options);
}

export async function parseInstagramViaVidssave(
  url: string,
  options?: { skipCache?: boolean }
): Promise<VidssaveParseResult> {
  return parseViaVidssave(url, "ins", options);
}

export function buildYouTubeDownloadApiUrl(
  sourceUrl: string,
  qualityLabel: string,
  title: string
): string {
  const params = new URLSearchParams({
    url: sourceUrl.trim(),
    quality: qualityLabel,
    title: title || "youtube_video",
  });
  return `/api/youtube?${params.toString()}`;
}

export function buildFormatsFromVidssave(
  resources: VidssaveResource[],
  options?: { sourceUrl?: string; title?: string }
): DownloadFormat[] {
  const formats: DownloadFormat[] = [];
  const title = options?.title || "youtube_video";
  const sourceUrl = options?.sourceUrl?.trim();

  for (const vsQuality of VIDEO_QUALITY_ORDER) {
    const resource = pickVideoResource(resources, vsQuality);
    if (!resource) continue;

    const label = qualityToLabel(vsQuality);
    const qualityLabel = label === "4K" ? "4K" : label;
    formats.push({
      id: qualityLabel,
      quality: qualityLabel,
      ext: formatToExt(resource.format, "video"),
      type: "video",
      filesize: resource.size > 0 ? resource.size : undefined,
      filesizeApprox: formatFileSize(resource.size),
      downloadUrl: sourceUrl
        ? buildYouTubeDownloadApiUrl(sourceUrl, qualityLabel, title)
        : undefined,
    });
  }

  const audio = pickBestAudio(resources);
  if (audio) {
    formats.push({
      id: "audio",
      quality: "Audio MP3",
      ext: "mp3",
      type: "audio",
      filesize: audio.size > 0 ? audio.size : undefined,
      filesizeApprox: formatFileSize(audio.size),
      downloadUrl: sourceUrl
        ? buildYouTubeDownloadApiUrl(sourceUrl, "Audio MP3", title)
        : undefined,
    });
  }

  return formats;
}

export function buildOptionsFromFormats(formats: DownloadFormat[]): VideoOption[] {
  return formats.map((f) => ({
    quality: f.quality,
    type: f.type === "audio" ? "audio" : "video",
    ext: f.ext,
    size: f.filesizeApprox || "~ MB",
  }));
}

export function buildInstagramDownloadApiUrl(
  sourceUrl: string,
  formatId: string,
  title: string,
  options?: { ext?: string; itemIndex?: number }
): string {
  const params = new URLSearchParams({
    url: sourceUrl.trim(),
    formatId,
    title: title || "instagram_media",
    ext: options?.ext || "mp4",
    itemIndex: String(options?.itemIndex ?? 0),
  });
  return `/api/instagram?${params.toString()}`;
}

function isImageResource(resource: VidssaveResource): boolean {
  if (resource.type === "image") return true;
  const fmt = resource.format.toLowerCase();
  return fmt === "jpg" || fmt === "jpeg" || fmt === "png" || fmt === "webp";
}

function mediaResources(resources: VidssaveResource[]): VidssaveResource[] {
  return resources.filter((r) => r.type !== "audio");
}

function resourceExt(resource: VidssaveResource): string {
  if (isImageResource(resource)) {
    const fmt = resource.format.toLowerCase();
    return fmt === "png" ? "png" : fmt === "webp" ? "webp" : "jpg";
  }
  return formatToExt(resource.format, "video");
}

function buildInstagramFormatsForItem(
  resources: VidssaveResource[],
  media: VidssaveResource,
  sourceUrl: string,
  title: string,
  itemIndex: number
): DownloadFormat[] {
  const formats: DownloadFormat[] = [];
  const isVideo = media.type === "video" && !isImageResource(media);

  if (isVideo) {
    formats.push({
      id: "best",
      quality: "Video (HD)",
      ext: resourceExt(media),
      type: "video",
      filesize: media.size > 0 ? media.size : undefined,
      filesizeApprox: formatFileSize(media.size),
      downloadUrl: buildInstagramDownloadApiUrl(sourceUrl, "best", title, {
        ext: resourceExt(media),
        itemIndex,
      }),
    });

    const audio = pickBestAudio(resources);
    if (audio) {
      formats.push({
        id: "audio",
        quality: "Audio MP3",
        ext: "mp3",
        type: "audio",
        filesize: audio.size > 0 ? audio.size : undefined,
        filesizeApprox: formatFileSize(audio.size),
        downloadUrl: buildInstagramDownloadApiUrl(sourceUrl, "audio", title, {
          ext: "mp3",
          itemIndex,
        }),
      });
    }
  } else {
    formats.push({
      id: "best",
      quality: "Photo (Full)",
      ext: resourceExt(media),
      type: "image",
      filesize: media.size > 0 ? media.size : undefined,
      filesizeApprox: formatFileSize(media.size),
      downloadUrl: buildInstagramDownloadApiUrl(sourceUrl, "best", title, {
        ext: resourceExt(media),
        itemIndex,
      }),
    });
  }

  return formats;
}

export function buildInstagramInfoFromVidssave(
  parsed: VidssaveParseResult,
  sourceUrl: string
): InstagramInfo {
  const media = mediaResources(parsed.resources);

  if (!media.length) {
    throw new Error(
      "No downloadable media found. The post may be private or restricted."
    );
  }

  const isCarousel = media.length > 1;
  const items: InstagramMediaItem[] = media.map((resource, index) => {
    const isVideo = resource.type === "video" && !isImageResource(resource);
    return {
      id: `${parsed.id || "ig"}-${index}`,
      type: isVideo ? "video" : "photo",
      thumbnail: parsed.thumbnail,
      title: isCarousel
        ? `${parsed.title} - ${index + 1}`
        : parsed.title,
      formats: buildInstagramFormatsForItem(
        parsed.resources,
        resource,
        sourceUrl,
        parsed.title,
        index
      ),
    };
  });

  return {
    id: parsed.id,
    title: parsed.title,
    thumbnail: parsed.thumbnail,
    uploader: parsed.channel,
    isCarousel,
    items,
  };
}

export function findInstagramResource(
  resources: VidssaveResource[],
  formatId: string,
  itemIndex: number
): VidssaveResource | null {
  if (formatId === "audio") {
    return pickBestAudio(resources) ?? null;
  }

  const media = mediaResources(resources);
  const item = media[itemIndex] ?? media[0];
  return item || null;
}

export function findResourceForQuality(
  resources: VidssaveResource[],
  qualityLabel: string
): VidssaveResource | null {
  const normalized =
    qualityLabel === "Audio MP3"
      ? "audio"
      : qualityLabel === "4K"
        ? "4K"
        : qualityLabel;

  if (normalized === "audio") {
    return pickBestAudio(resources) || null;
  }

  const vsQuality = labelToVidssaveQuality(normalized);
  return pickVideoResource(resources, vsQuality) || null;
}

function buildAttachmentHeader(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7E]/g, "_");
  const encoded = encodeURIComponent(filename);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

function isVidssaveApiUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host.includes("vidssave.com");
  } catch {
    return false;
  }
}

/** Follow vidssave redirect chain without downloading the file body. */
export async function resolveVidssaveFileUrl(
  downloadUrl: string
): Promise<string> {
  const fetchHeaders = {
    "User-Agent": VIDSSAVE_HEADERS["User-Agent"],
    Origin: VIDSSAVE_HEADERS.Origin,
    Referer: VIDSSAVE_HEADERS.Referer,
  };

  let currentUrl = downloadUrl;

  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await fetch(currentUrl, {
      method: "GET",
      headers: fetchHeaders,
      redirect: "manual",
      cache: "no-store",
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        throw new Error("Download redirect failed. Please try again.");
      }
      currentUrl = new URL(location, currentUrl).href;
      if (!isVidssaveApiUrl(currentUrl)) {
        return currentUrl;
      }
      continue;
    }

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const json = (await response.json()) as {
          data?: { url?: string; download_url?: string };
          url?: string;
        };
        const direct =
          json.data?.url ||
          json.data?.download_url ||
          json.url;
        if (direct) {
          currentUrl = direct;
          if (!isVidssaveApiUrl(currentUrl)) {
            return currentUrl;
          }
          continue;
        }
        throw new Error("Download link expired. Please try again.");
      }
      return currentUrl;
    }

    throw new Error(`Download failed (${response.status}). Please try again.`);
  }

  throw new Error("Download redirect limit reached. Please try again.");
}

export async function createProxiedDownloadResponse(
  downloadUrl: string,
  filename: string
): Promise<Response> {
  const fetchHeaders = {
    "User-Agent": VIDSSAVE_HEADERS["User-Agent"],
    Origin: VIDSSAVE_HEADERS.Origin,
    Referer: VIDSSAVE_HEADERS.Referer,
  };

  let currentUrl = downloadUrl;
  let fileResponse: Response | null = null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await fetch(currentUrl, {
      method: "GET",
      headers: fetchHeaders,
      redirect: "manual",
      cache: "no-store",
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        throw new Error("Download redirect failed. Please try again.");
      }
      currentUrl = new URL(location, currentUrl).href;
      continue;
    }

    if (response.ok) {
      fileResponse = response;
      break;
    }

    throw new Error(`Download failed (${response.status}). Please try again.`);
  }

  if (!fileResponse?.ok || !fileResponse.body) {
    throw new Error("Could not fetch the video file. Please try again.");
  }

  const contentType =
    fileResponse.headers.get("content-type") || "application/octet-stream";
  const contentLength = fileResponse.headers.get("content-length");

  return new Response(fileResponse.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": buildAttachmentHeader(filename),
      ...(contentLength ? { "Content-Length": contentLength } : {}),
      "Cache-Control": "no-store",
    },
  });
}