import { spawn, execFile } from "child_process";
import { promisify } from "util";
import { existsSync, createReadStream, readdirSync, statSync } from "fs";
import { mkdtemp, rm } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";
import { Readable } from "stream";
import type { DownloadFormat } from "./types";
import { formatFileSize } from "./format-utils";
import { formatUserError } from "./format-errors";

const execFileAsync = promisify(execFile);

export interface YtDlpVideoData {
  id: string;
  title: string;
  thumbnail?: string;
  duration?: number;
  duration_string?: string;
  uploader?: string;
  channel?: string;
  formats?: YtDlpFormat[];
  entries?: YtDlpVideoData[];
  _type?: string;
}

interface YtDlpFormat {
  format_id: string;
  ext: string;
  format_note?: string;
  resolution?: string;
  height?: number;
  width?: number;
  filesize?: number;
  filesize_approx?: number;
  vcodec?: string;
  acodec?: string;
  abr?: number;
}

export interface QualityPreset {
  id: string;
  quality: string;
  targetHeight: number;
  type: "video" | "audio";
  ext: string;
  selector: string;
}

/** All supported quality tiers with yt-dlp format strings */
export const YOUTUBE_QUALITY_PRESETS: QualityPreset[] = [
  {
    id: "1080p",
    quality: "1080p",
    targetHeight: 1080,
    type: "video",
    ext: "mp4",
    selector:
      "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=1080]+bestaudio/best[height<=1080]/best",
  },
  {
    id: "720p",
    quality: "720p",
    targetHeight: 720,
    type: "video",
    ext: "mp4",
    selector:
      "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=720]+bestaudio/best[height<=720]/best",
  },
  {
    id: "480p",
    quality: "480p",
    targetHeight: 480,
    type: "video",
    ext: "mp4",
    selector:
      "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=480]+bestaudio/best[height<=480]/best",
  },
  {
    id: "360p",
    quality: "360p",
    targetHeight: 360,
    type: "video",
    ext: "mp4",
    selector:
      "bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=360]+bestaudio/best[height<=360]/best",
  },
  {
    id: "240p",
    quality: "240p",
    targetHeight: 240,
    type: "video",
    ext: "mp4",
    selector:
      "bestvideo[height<=240][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=240]+bestaudio/best[height<=240]/best",
  },
  {
    id: "144p",
    quality: "144p",
    targetHeight: 144,
    type: "video",
    ext: "mp4",
    selector:
      "bestvideo[height<=144][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=144]+bestaudio/best[height<=144]/best",
  },
  {
    id: "audio",
    quality: "Audio MP3",
    targetHeight: 0,
    type: "audio",
    ext: "mp3",
    selector: "bestaudio/best",
  },
];

/** All option labels returned by the API */
export const YOUTUBE_OPTION_LABELS = [
  "1080p",
  "720p",
  "480p",
  "360p",
  "240p",
  "144p",
  "Audio MP3",
] as const;

const YT_DLP_CANDIDATES = [
  process.env.YT_DLP_PATH,
  "/opt/homebrew/bin/yt-dlp",
  "/usr/local/bin/yt-dlp",
  "yt-dlp",
].filter((p): p is string => Boolean(p));

let cachedYtDlpPath: string | null = null;

function getEnhancedEnv(): NodeJS.ProcessEnv {
  return {
    ...process.env,
    PATH: ["/opt/homebrew/bin", "/usr/local/bin", process.env.PATH || ""].join(
      ":"
    ),
  };
}

function cleanYtDlpError(raw: string): string {
  return raw
    .split("\n")
    .filter(
      (line) =>
        !line.includes("Deprecated Feature") &&
        !line.startsWith("WARNING:") &&
        !line.includes("Support for Python version 3.9")
    )
    .join("\n")
    .trim();
}

export function toUserError(raw: string): string {
  return formatUserError(cleanYtDlpError(raw));
}

export async function getYtDlpPath(): Promise<string> {
  if (cachedYtDlpPath) return cachedYtDlpPath;

  for (const candidate of YT_DLP_CANDIDATES) {
    if (candidate !== "yt-dlp" && !existsSync(candidate)) continue;
    try {
      await execFileAsync(candidate, ["--version"], {
        env: getEnhancedEnv(),
        timeout: 10000,
      });
      cachedYtDlpPath = candidate;
      return candidate;
    } catch {
      continue;
    }
  }

  throw new Error("yt-dlp not found. Install with: brew install yt-dlp ffmpeg");
}

export async function isYtDlpAvailable(): Promise<boolean> {
  try {
    await getYtDlpPath();
    return true;
  } catch {
    return false;
  }
}

export async function getYtDlpVersion(): Promise<string> {
  const bin = await getYtDlpPath();
  const { stdout } = await execFileAsync(bin, ["--version"], {
    env: getEnhancedEnv(),
  });
  return stdout.trim();
}

async function runYtDlp(
  args: string[],
  timeout = 120000
): Promise<{ stdout: string; stderr: string }> {
  const bin = await getYtDlpPath();
  try {
    const { stdout, stderr } = await execFileAsync(bin, args, {
      maxBuffer: 50 * 1024 * 1024,
      timeout,
      env: getEnhancedEnv(),
    });
    return { stdout, stderr };
  } catch (error: unknown) {
    const execError = error as {
      stderr?: string;
      stdout?: string;
      message?: string;
    };
    const raw =
      execError.stderr || execError.stdout || execError.message || "yt-dlp failed";
    throw new Error(toUserError(raw));
  }
}

const COMMON_ARGS = [
  "--no-playlist",
  "--no-warnings",
  "--no-check-certificates",
  "--retries",
  "3",
  "--fragment-retries",
  "3",
];

const YOUTUBE_FETCH_ARGS = [
  ...COMMON_ARGS,
  "--extractor-args",
  "youtube:player_client=tv,web",
];

const YOUTUBE_DOWNLOAD_ARGS = [...YOUTUBE_FETCH_ARGS];

const YOUTUBE_DOWNLOAD_FALLBACK_ARGS = [
  ...COMMON_ARGS,
  "--extractor-args",
  "youtube:player_client=ios,web",
];

function isYouTubeUrl(url: string): boolean {
  return /youtube\.com|youtu\.be/.test(url);
}

export async function fetchVideoData(url: string): Promise<YtDlpVideoData> {
  const { stdout } = await runYtDlp([
    "--dump-json",
    ...(isYouTubeUrl(url) ? YOUTUBE_FETCH_ARGS : COMMON_ARGS),
    url,
  ]);
  return JSON.parse(stdout) as YtDlpVideoData;
}

/** Effective resolution — handles Shorts (portrait) correctly */
export function getEffectiveResolution(f: YtDlpFormat): number {
  const h = f.height || 0;
  const w = f.width || 0;
  if (h > 0 && w > 0) {
    return h > w ? w : h;
  }
  return h || w || 0;
}

function getVideoFormats(formats: YtDlpFormat[]): YtDlpFormat[] {
  return formats.filter((f) => f.vcodec && f.vcodec !== "none" && f.format_id);
}

function getAudioFormats(formats: YtDlpFormat[]): YtDlpFormat[] {
  return formats.filter(
    (f) => f.vcodec === "none" && f.acodec && f.acodec !== "none" && f.format_id
  );
}

function getBestAudioFormat(formats: YtDlpFormat[]): YtDlpFormat | undefined {
  return getAudioFormats(formats).sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];
}

function pickBestVideoAtHeight(
  formats: YtDlpFormat[],
  targetHeight: number
): YtDlpFormat | undefined {
  const videos = getVideoFormats(formats);

  const atOrBelow = videos
    .filter((f) => getEffectiveResolution(f) <= targetHeight)
    .sort((a, b) => getEffectiveResolution(b) - getEffectiveResolution(a));

  if (atOrBelow.length > 0) return atOrBelow[0];

  return videos.sort(
    (a, b) => getEffectiveResolution(a) - getEffectiveResolution(b)
  )[0];
}

/** Build concrete yt-dlp selector from listed formats */
export function buildConcreteSelector(
  formats: YtDlpFormat[],
  preset: QualityPreset
): string {
  if (preset.type === "audio") {
    const audio = getBestAudioFormat(formats);
    if (audio) return audio.format_id;
    return "bestaudio/best";
  }

  const video = pickBestVideoAtHeight(formats, preset.targetHeight);
  const audio = getBestAudioFormat(formats);

  if (video && audio) {
    return `${video.format_id}+${audio.format_id}`;
  }
  if (video) {
    return `${video.format_id}+bestaudio/bestaudio/best`;
  }

  return buildGenericSelector(preset.targetHeight);
}

/** Get yt-dlp format string for a quality label (used by download route) */
export function getFormatStringForQuality(quality: string): {
  selector: string;
  isAudio: boolean;
  ext: string;
} {
  const preset = getPresetById(quality);
  if (preset) {
    return {
      selector: preset.selector,
      isAudio: preset.type === "audio",
      ext: preset.ext,
    };
  }
  return { selector: "best", isAudio: false, ext: "mp4" };
}

/** Generic fallback selectors when format IDs aren't usable */
export function buildGenericSelector(targetHeight: number): string {
  if (targetHeight <= 0) return "bestaudio/best";

  const preset = YOUTUBE_QUALITY_PRESETS.find(
    (p) => p.targetHeight === targetHeight && p.type === "video"
  );
  if (preset) return preset.selector;

  return [
    `bestvideo[height<=${targetHeight}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=${targetHeight}]+bestaudio/best[height<=${targetHeight}]/best`,
    `bestvideo[width<=${targetHeight}]+bestaudio/best`,
    `best[height<=${targetHeight}]`,
    `bestvideo+bestaudio/best`,
    `best[ext=mp4]/best`,
    `best`,
  ].join("/");
}

/** Full fallback chain for download attempts */
export function buildSelectorChain(
  formats: YtDlpFormat[],
  formatId: string,
  customSelector?: string
): string[] {
  const preset = getPresetById(formatId);
  const chain: string[] = [];

  if (customSelector) chain.push(customSelector);

  if (preset && formats.length > 0) {
    const concrete = buildConcreteSelector(formats, preset);
    if (!chain.includes(concrete)) chain.push(concrete);
  }

  if (preset) {
    if (!chain.includes(preset.selector)) chain.push(preset.selector);
    if (preset.type === "video") {
      const generic = buildGenericSelector(preset.targetHeight);
      if (!chain.includes(generic)) chain.push(generic);
    } else {
      chain.push("bestaudio/best", "best");
    }
  }

  chain.push("best[ext=mp4]/best", "best");

  return Array.from(new Set(chain));
}

function getMaxAvailableHeight(formats: YtDlpFormat[]): number {
  const videos = getVideoFormats(formats);
  if (videos.length === 0) return 0;
  return Math.max(...videos.map(getEffectiveResolution));
}

function estimatePresetSize(
  preset: QualityPreset,
  rawFormats: YtDlpFormat[]
): string | undefined {
  if (preset.type === "audio") {
    const audio = getBestAudioFormat(rawFormats);
    const size = audio?.filesize || audio?.filesize_approx;
    return size ? `~${formatFileSize(size)}` : undefined;
  }

  const video = pickBestVideoAtHeight(rawFormats, preset.targetHeight);
  const audio = getBestAudioFormat(rawFormats);
  const total =
    (video?.filesize || video?.filesize_approx || 0) +
    (audio?.filesize || audio?.filesize_approx || 0);

  return total > 0 ? `~${formatFileSize(total)}` : undefined;
}

export function buildYouTubeFormats(data: YtDlpVideoData): DownloadFormat[] {
  const rawFormats = data.formats || [];
  const maxHeight = getMaxAvailableHeight(rawFormats);

  if (maxHeight === 0 && getAudioFormats(rawFormats).length === 0) {
    return [];
  }

  const hasAudio = getAudioFormats(rawFormats).length > 0;

  return YOUTUBE_QUALITY_PRESETS.filter((preset) => {
    if (preset.type === "audio") return hasAudio;
    if (maxHeight >= preset.targetHeight) return true;
    // Always offer lower tiers when any video is available
    if (maxHeight > 0 && preset.targetHeight <= 360) return true;
    return false;
  }).map((preset) => {
    const concrete = buildConcreteSelector(rawFormats, preset);
    const actualVideo =
      preset.type === "video"
        ? pickBestVideoAtHeight(rawFormats, preset.targetHeight)
        : undefined;
    const actualRes = actualVideo ? getEffectiveResolution(actualVideo) : 0;

    let qualityLabel = preset.quality;
    if (
      preset.type === "video" &&
      actualRes > 0 &&
      actualRes < preset.targetHeight
    ) {
      qualityLabel = `${actualRes}p`;
    }

    return {
      id: preset.id,
      quality: qualityLabel,
      ext: preset.ext,
      type: preset.type,
      filesizeApprox: estimatePresetSize(preset, rawFormats),
      selector: concrete,
    };
  });
}

export function getPresetById(formatId: string): QualityPreset | undefined {
  const key = formatId.trim().toLowerCase();
  return YOUTUBE_QUALITY_PRESETS.find(
    (p) =>
      p.id.toLowerCase() === key ||
      p.quality.toLowerCase() === key ||
      p.id.toLowerCase() === key.replace(/\s+/g, "") ||
      (key === "audio" && p.type === "audio")
  );
}

/** Build options list for API response — only qualities actually available */
export function buildYouTubeOptions(formats: DownloadFormat[]): string[] {
  return YOUTUBE_OPTION_LABELS.filter((label) => {
    if (label === "Audio MP3") {
      return formats.some((f) => f.type === "audio");
    }
    return formats.some((f) => f.id === label);
  });
}

export interface TempDownloadResult {
  filePath: string;
  tempDir: string;
  ext: string;
  size: number;
}

async function attemptDownload(
  url: string,
  selector: string,
  isAudio: boolean,
  extraArgs: string[] = isYouTubeUrl(url) ? YOUTUBE_DOWNLOAD_ARGS : COMMON_ARGS
): Promise<TempDownloadResult> {
  const bin = await getYtDlpPath();
  const tempDir = await mkdtemp(join(tmpdir(), "vidsgrab-"));
  const outputTemplate = join(tempDir, "download.%(ext)s");

  const args = [
    "-f",
    selector,
    ...extraArgs,
    "--no-part",
    "--force-overwrites",
    "--merge-output-format",
    "mp4",
  ];

  if (isAudio) {
    args.push("-x", "--audio-format", "mp3", "--audio-quality", "0");
  } else {
    args.push("--remux-video", "mp4");
  }

  args.push("-o", outputTemplate, url);

  try {
    await execFileAsync(bin, args, {
      env: getEnhancedEnv(),
      timeout: 300000,
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (error: unknown) {
    await rm(tempDir, { recursive: true, force: true }).catch(() => {});
    const execError = error as { stderr?: string; message?: string };
    throw new Error(
      cleanYtDlpError(execError.stderr || execError.message || "Download failed")
    );
  }

  const files = readdirSync(tempDir).filter(
    (f) => !f.endsWith(".part") && !f.endsWith(".ytdl")
  );

  if (files.length === 0) {
    await rm(tempDir, { recursive: true, force: true }).catch(() => {});
    throw new Error("Download completed but no output file was created.");
  }

  const filePath = join(tempDir, files[0]);
  const size = statSync(filePath).size;
  const ext = files[0].split(".").pop() || (isAudio ? "mp3" : "mp4");

  return { filePath, tempDir, ext, size };
}

function isFormatUnavailableError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes("requested format is not available") ||
    lower.includes("format is not available") ||
    lower.includes("no such format") ||
    lower.includes("invalid filter")
  );
}

/**
 * Downloads with automatic fallback — tries concrete format IDs first,
 * then generic selectors, then best available MP4.
 */
export async function downloadToTempFile(
  url: string,
  formatId: string,
  customSelector?: string
): Promise<TempDownloadResult> {
  const preset = getPresetById(formatId);
  const isAudio = preset?.type === "audio";

  let formats: YtDlpFormat[] = [];
  try {
    const data = await fetchVideoData(url);
    formats = data.formats || [];
  } catch {
    // Continue with generic fallbacks
  }

  const selectors = buildSelectorChain(formats, formatId, customSelector);
  let lastError = "No compatible format found.";

  const argSets = isYouTubeUrl(url)
    ? [YOUTUBE_DOWNLOAD_ARGS, YOUTUBE_DOWNLOAD_FALLBACK_ARGS, COMMON_ARGS]
    : [COMMON_ARGS];

  for (const extraArgs of argSets) {
    for (const selector of selectors) {
      try {
        console.log(`[ytdlp] Trying selector: ${selector}`);
        const result = await attemptDownload(
          url,
          selector,
          !!isAudio,
          extraArgs
        );
        console.log(`[ytdlp] Success with: ${selector}`);
        return result;
      } catch (error) {
        lastError =
          error instanceof Error ? error.message : "Download failed";
        const retryable =
          isFormatUnavailableError(lastError) ||
          lastError.toLowerCase().includes("timed out") ||
          lastError.toLowerCase().includes("timeout");

        if (!retryable) {
          throw new Error(toUserError(lastError));
        }
        console.log(`[ytdlp] Selector failed (${selector}): ${lastError}`);
      }
    }
  }

  throw new Error(toUserError(lastError));
}

export function createFileReadStream(filePath: string): Readable {
  return createReadStream(filePath);
}

export async function cleanupTempDir(tempDir: string): Promise<void> {
  await rm(tempDir, { recursive: true, force: true }).catch(() => {});
}

/** Stream stdout — used by Instagram downloads */
export async function createDownloadStream(
  url: string,
  formatId: string
): Promise<Readable> {
  const bin = await getYtDlpPath();
  const preset = getPresetById(formatId);
  const selector =
    preset && preset.type === "video"
      ? buildGenericSelector(preset.targetHeight)
      : formatId;

  const args = [
    "-f",
    selector,
    ...(isYouTubeUrl(url) ? YOUTUBE_DOWNLOAD_ARGS : COMMON_ARGS),
    "--merge-output-format",
    "mp4",
  ];

  if (preset?.type === "audio") {
    args.push("-x", "--audio-format", "mp3");
  }

  args.push("-o", "-", url);

  return new Promise((resolve, reject) => {
    const proc = spawn(bin, args, {
      stdio: ["ignore", "pipe", "pipe"],
      env: getEnhancedEnv(),
    });

    let stderr = "";

    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    proc.on("error", (err) => {
      reject(err);
    });

    proc.on("spawn", () => {
      resolve(proc.stdout);
    });

    proc.on("close", (code) => {
      if (code !== 0 && code !== null) {
        console.error("yt-dlp stream stderr:", cleanYtDlpError(stderr));
      }
    });
  });
}

export async function getDirectUrl(
  url: string,
  formatId: string
): Promise<string> {
  const preset = getPresetById(formatId);
  const selector = preset
    ? buildGenericSelector(preset.targetHeight)
    : formatId;

  const { stdout } = await runYtDlp(
    [
      "-f",
      selector,
      "-g",
      ...(isYouTubeUrl(url) ? YOUTUBE_DOWNLOAD_ARGS : COMMON_ARGS),
      url,
    ],
    60000
  );
  const lines = stdout.trim().split("\n").filter(Boolean);
  return lines[lines.length - 1];
}

/** Legacy format parser — still used by Instagram via yt-dlp */
export function parseFormats(formats: YtDlpFormat[] = []): DownloadFormat[] {
  const seen = new Set<string>();
  const result: DownloadFormat[] = [];

  const sorted = [...formats]
    .filter((f) => f.format_id && f.ext)
    .filter((f) => {
      const hasVideo = f.vcodec && f.vcodec !== "none";
      const hasAudio = f.acodec && f.acodec !== "none";
      return hasVideo || hasAudio;
    })
    .sort((a, b) => (b.height || 0) - (a.height || 0));

  for (const format of sorted) {
    let quality = format.ext.toUpperCase();
    if (format.vcodec === "none" && format.acodec !== "none") {
      quality = format.abr ? `Audio (${format.abr}kbps)` : "Audio";
    } else if (format.height) {
      quality = `${format.height}p`;
    } else if (format.resolution && format.resolution !== "audio only") {
      quality = format.resolution;
    }

    const type =
      format.vcodec === "none"
        ? "audio"
        : format.ext === "jpg" || format.ext === "webp"
          ? "image"
          : "video";

    const key = `${quality}-${format.ext}-${type}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const filesize = format.filesize || format.filesize_approx;
    result.push({
      id: format.format_id,
      quality,
      ext: format.ext,
      filesize,
      filesizeApprox: filesize ? formatFileSize(filesize) : undefined,
      type: type as DownloadFormat["type"],
    });
  }

  return result.slice(0, 8);
}