import { execFile } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";
import type { DownloadFormat } from "./types";
import { getYtDlpPath, fetchVideoData, type YtDlpVideoData } from "./ytdlp";
import { formatUserError } from "./format-errors";

const execFileAsync = promisify(execFile);

export interface VideoOption {
  quality: string;
  type: "video" | "audio";
  ext: string;
  size: string;
}

interface RawFormat {
  format_id?: string;
  height?: number;
  width?: number;
  vcodec?: string;
  acodec?: string;
  ext?: string;
  filesize?: number;
  filesize_approx?: number;
  abr?: number;
}

const TARGET_HEIGHTS = [2160, 1440, 1080, 720, 480, 360, 240, 144] as const;

function formatSizeMB(bytes: number): string {
  if (!bytes || bytes <= 0) return "Unknown";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function heightToLabel(height: number): string {
  if (height === 2160) return "4K";
  return `${height}p`;
}

function heightToId(label: string): string {
  if (label === "4K") return "4K";
  if (label === "Audio MP3") return "audio";
  return label;
}

/** Smart format parser — scans yt-dlp format list for real available qualities */
export function parseAvailableOptions(formats: RawFormat[]): VideoOption[] {
  const options: VideoOption[] = [];
  const addedHeights = new Set<number>();

  const bestAudio = [...formats]
    .filter((f) => f.acodec !== "none" && f.vcodec === "none")
    .pop();

  const audioSize = bestAudio
    ? bestAudio.filesize || bestAudio.filesize_approx || 0
    : 0;

  [...formats].reverse().forEach((f) => {
    if (f.vcodec !== "none" && f.height) {
      if (
        (TARGET_HEIGHTS as readonly number[]).includes(f.height) &&
        !addedHeights.has(f.height)
      ) {
        addedHeights.add(f.height);
        const label = heightToLabel(f.height);
        const vidSize = f.filesize || f.filesize_approx || 0;
        const totalSize = f.acodec === "none" ? vidSize + audioSize : vidSize;

        options.push({
          quality: label,
          type: "video",
          ext: "mp4",
          size: totalSize > 0 ? formatSizeMB(totalSize) : "Unknown",
        });
      }
    }
  });

  if (bestAudio) {
    const aSize = bestAudio.filesize || bestAudio.filesize_approx || 0;
    options.push({
      quality: "Audio MP3",
      type: "audio",
      ext: "mp3",
      size: aSize > 0 ? formatSizeMB(aSize) : "Unknown",
    });
  }

  return options;
}

/** Normalize quality label from UI format id/quality */
export function normalizeQuality(qualityOrId: string, type?: string): string {
  if (type === "audio" || qualityOrId === "audio") return "Audio MP3";
  if (qualityOrId === "4K") return "4K";
  return qualityOrId;
}

/** Quality → flexible yt-dlp format string (no strict ext=mp4 — allows webm merge) */
export function getQualityFormatString(quality: string): {
  formatString: string;
  isAudioOnly: boolean;
  ext: string;
} {
  const q = normalizeQuality(quality);
  let formatString = "";
  let isAudioOnly = false;
  let ext = "mp4";

  switch (q) {
    case "4K":
      formatString = "bestvideo[height<=2160]+bestaudio/best[height<=2160]/best";
      break;
    case "1440p":
      formatString = "bestvideo[height<=1440]+bestaudio/best[height<=1440]/best";
      break;
    case "1080p":
      formatString = "bestvideo[height<=1080]+bestaudio/best[height<=1080]/best";
      break;
    case "720p":
      formatString = "bestvideo[height<=720]+bestaudio/best[height<=720]/best";
      break;
    case "480p":
      formatString = "bestvideo[height<=480]+bestaudio/best[height<=480]/best";
      break;
    case "360p":
      formatString = "bestvideo[height<=360]+bestaudio/best[height<=360]/best";
      break;
    case "240p":
      formatString = "bestvideo[height<=240]+bestaudio/best[height<=240]/best";
      break;
    case "144p":
      formatString = "bestvideo[height<=144]+bestaudio/best[height<=144]/best";
      break;
    case "Audio MP3":
      formatString = "bestaudio/best";
      isAudioOnly = true;
      ext = "mp3";
      break;
    default:
      formatString = "best";
  }

  return { formatString, isAudioOnly, ext };
}

/** Convert smart options to DownloadFormat[] for the UI */
export function optionsToFormats(options: VideoOption[]): DownloadFormat[] {
  return options.map((opt) => {
    const { formatString } = getQualityFormatString(opt.quality);
    return {
      id: heightToId(opt.quality),
      quality: opt.quality,
      ext: opt.ext,
      type: opt.type,
      filesizeApprox: opt.size,
      selector: formatString,
    };
  });
}

export async function fetchYouTubeInfo(url: string): Promise<{
  data: YtDlpVideoData;
  options: VideoOption[];
  formats: DownloadFormat[];
}> {
  const data = await fetchVideoData(url);
  const options = parseAvailableOptions(data.formats || []);

  if (options.length === 0) {
    throw new Error("No downloadable formats found for this video.");
  }

  return {
    data,
    options,
    formats: optionsToFormats(options),
  };
}

function getEnhancedEnv(): NodeJS.ProcessEnv {
  return {
    ...process.env,
    PATH: ["/opt/homebrew/bin", "/usr/local/bin", process.env.PATH || ""].join(
      ":"
    ),
  };
}

export interface DownloadFormatOptions {
  formatString: string;
  isAudioOnly: boolean;
  ext: string;
}

/** Download with 4 concurrent threads (-N 4) to a temp file */
export async function downloadToFile(
  url: string,
  quality: string,
  formatOptions?: DownloadFormatOptions
): Promise<{ filePath: string; ext: string; size: number }> {
  const bin = await getYtDlpPath();
  const { formatString, isAudioOnly, ext } =
    formatOptions ?? getQualityFormatString(quality);
  const fileId = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const outputPath = path.join(os.tmpdir(), `vidsgrab_${fileId}.${ext}`);

  const baseArgs = [
    "-N",
    "4",
    "--no-playlist",
    "--no-warnings",
    "--no-check-certificates",
    "--retries",
    "3",
    "--extractor-args",
    "youtube:player_client=tv,web",
  ];

  const selectors = [
    formatString,
    "bestvideo+bestaudio/best",
    "best",
  ];

  let lastError = "Download failed";

  for (const selector of selectors) {
    try {
      const args = ["-f", selector, ...baseArgs];

      if (isAudioOnly) {
        args.push("-x", "--audio-format", "mp3", "--audio-quality", "0");
      } else {
        args.push("--merge-output-format", "mp4");
      }

      args.push("-o", outputPath, url);

      await execFileAsync(bin, args, {
        env: getEnhancedEnv(),
        timeout: 300000,
        maxBuffer: 10 * 1024 * 1024,
      });

      if (!fs.existsSync(outputPath)) {
        throw new Error("File not found after download.");
      }

      const stats = fs.statSync(outputPath);
      return { filePath: outputPath, ext, size: stats.size };
    } catch (error: unknown) {
      if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
      }
      const execError = error as { stderr?: string; message?: string };
      lastError = execError.stderr || execError.message || "Download failed";
      const lower = lastError.toLowerCase();
      if (
        !lower.includes("format is not available") &&
        !lower.includes("requested format")
      ) {
        throw new Error(formatUserError(lastError));
      }
    }
  }

  throw new Error(formatUserError(lastError));
}

/** Stream file to browser and delete temp file when done */
export function streamFileAndDelete(filePath: string): ReadableStream {
  const nodeStream = fs.createReadStream(filePath);
  const iterator = nodeStream[Symbol.asyncIterator]();

  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await iterator.next();
      if (done) {
        controller.close();
        fs.unlink(filePath, (err) => {
          if (err) console.error("Cleanup error:", err);
        });
      } else {
        controller.enqueue(new Uint8Array(value));
      }
    },
    cancel() {
      nodeStream.destroy();
      fs.unlink(filePath, (err) => {
        if (err) console.error("Cleanup error:", err);
      });
    },
  });
}