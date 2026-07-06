import type { DownloadFormat, VideoOption } from "./types";
import { formatDuration, formatFileSize } from "./format-utils";

const PARSE_URL = "https://api.vidssave.com/api/contentsite_api/media/parse";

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
  type: "video" | "audio";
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

function getVidssaveConfig() {
  return {
    auth: process.env.VIDSSAVE_AUTH?.trim() || "20250901majwlqo",
    domain: process.env.VIDSSAVE_DOMAIN?.trim() || "api-ak.vidssave.com",
  };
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

export async function parseYouTubeViaVidssave(
  url: string,
  options?: { skipCache?: boolean }
): Promise<VidssaveParseResult> {
  const normalized = normalizeYouTubeUrl(url);
  if (!options?.skipCache) {
    const cached = parseCache.get(normalized);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
  }

  const { auth, domain } = getVidssaveConfig();
  const body = new URLSearchParams({
    auth,
    domain,
    origin: "cache",
    link: normalized,
  });

  const response = await fetch(PARSE_URL, {
    method: "POST",
    headers: VIDSSAVE_HEADERS,
    body: body.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Video lookup failed (${response.status}). Please try again.`
    );
  }

  const json = (await response.json()) as VidssaveApiResponse;

  if (!json.data?.resources?.length) {
    throw new Error(
      json.message ||
        "No downloadable formats found. The video may be private or restricted."
    );
  }

  const duration = json.data.duration || 0;
  const result: VidssaveParseResult = {
    id: json.data.id || "",
    title: json.data.title || "YouTube Video",
    thumbnail: json.data.thumbnail || "",
    duration,
    durationString: duration > 0 ? formatDuration(duration) : "",
    channel: json.data.user_item?.nickname || "YouTube",
    resources: json.data.resources,
  };

  parseCache.set(normalized, {
    result,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return result;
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