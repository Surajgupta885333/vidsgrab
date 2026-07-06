import { execFile } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";
import type { DownloadFormat, InstagramInfo, InstagramMediaItem } from "./types";
import { getYtDlpPath, type YtDlpVideoData } from "./ytdlp";
import { formatUserError } from "./format-errors";

const execFileAsync = promisify(execFile);

const INSTAGRAM_FETCH_ARGS = [
  "--no-playlist",
  "--no-warnings",
  "--no-check-certificates",
  "--retries",
  "3",
];

function getInstagramExtraArgs(): string[] {
  const extra: string[] = [];
  const cookiesBrowser = process.env.YT_DLP_COOKIES_BROWSER?.trim();
  if (cookiesBrowser) {
    extra.push("--cookies-from-browser", cookiesBrowser);
  }
  return extra;
}

async function fetchInstagramJson(url: string): Promise<YtDlpVideoData> {
  const bin = await getYtDlpPath();
  const { stdout } = await execFileAsync(
    bin,
    [
      "--dump-json",
      ...INSTAGRAM_FETCH_ARGS,
      ...getInstagramExtraArgs(),
      url,
    ],
    {
      env: getEnhancedEnv(),
      maxBuffer: 50 * 1024 * 1024,
      timeout: 120000,
    }
  );
  return JSON.parse(stdout) as YtDlpVideoData;
}

function getEnhancedEnv(): NodeJS.ProcessEnv {
  return {
    ...process.env,
    PATH: ["/opt/homebrew/bin", "/usr/local/bin", process.env.PATH || ""].join(
      ":"
    ),
  };
}

function isVideoEntry(data: YtDlpVideoData): boolean {
  if (!data.formats?.length) return true;
  return data.formats.some((f) => f.vcodec && f.vcodec !== "none");
}

function reelFormats(isVideo: boolean): DownloadFormat[] {
  if (isVideo) {
    return [
      {
        id: "best",
        quality: "Video (HD)",
        ext: "mp4",
        type: "video",
      },
      {
        id: "audio",
        quality: "Audio MP3",
        ext: "mp3",
        type: "audio",
      },
    ];
  }
  return [
    {
      id: "best",
      quality: "Photo (Full)",
      ext: "jpg",
      type: "image",
    },
  ];
}

function entryToItem(
  entry: YtDlpVideoData,
  index: number,
  fallbackThumbnail: string
): InstagramMediaItem {
  const isVideo = isVideoEntry(entry);
  return {
    id: entry.id || `item-${index}`,
    type: isVideo ? "video" : "photo",
    thumbnail: entry.thumbnail || fallbackThumbnail,
    title: entry.title || `Item ${index + 1}`,
    formats: reelFormats(isVideo),
  };
}

export async function fetchInstagramViaYtDlp(
  url: string
): Promise<InstagramInfo> {
  const data = await fetchInstagramJson(url);

  if (data.entries && data.entries.length > 0) {
    const items = data.entries.map((entry, i) =>
      entryToItem(entry, i, data.thumbnail || "")
    );
    return {
      id: data.id,
      title: data.title || "Instagram Post",
      thumbnail: data.thumbnail || items[0]?.thumbnail || "",
      uploader: data.uploader || data.channel,
      isCarousel: items.length > 1,
      items,
    };
  }

  const isVideo = isVideoEntry(data);
  const item: InstagramMediaItem = {
    id: data.id,
    type: isVideo ? "video" : "photo",
    thumbnail: data.thumbnail || "",
    title: data.title || "Instagram Media",
    formats: reelFormats(isVideo),
  };

  return {
    id: data.id,
    title: data.title || "Instagram Media",
    thumbnail: data.thumbnail || "",
    uploader: data.uploader || data.channel,
    isCarousel: false,
    items: [item],
  };
}

export async function downloadInstagramToFile(
  url: string,
  formatId: string,
  options?: { isImage?: boolean; itemIndex?: number }
): Promise<{ filePath: string; ext: string; size: number }> {
  const bin = await getYtDlpPath();
  const isAudio = formatId === "audio";
  const isImage = options?.isImage ?? false;
  const fileId = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const outputPath = path.join(os.tmpdir(), `vidsgrab_ig_${fileId}.%(ext)s`);
  const selectors = [isAudio ? "bestaudio/best" : "best", "best"];

  let lastError = "Download failed";

  for (const selector of selectors) {
    const args = [
      "-f",
      selector,
      ...INSTAGRAM_FETCH_ARGS,
      ...getInstagramExtraArgs(),
    ];

    if (options?.itemIndex != null && options.itemIndex >= 0) {
      args.push("--playlist-items", String(options.itemIndex + 1));
    }

    if (isAudio) {
      args.push("-x", "--audio-format", "mp3", "--audio-quality", "0");
    } else if (!isImage) {
      args.push("--remux-video", "mp4");
    }

    args.push("-o", outputPath, url);

    try {
      await execFileAsync(bin, args, {
        env: getEnhancedEnv(),
        timeout: 300000,
        maxBuffer: 10 * 1024 * 1024,
      });

      const basePath = outputPath.replace(".%(ext)s", "");
      const dir = path.dirname(basePath);
      const prefix = path.basename(basePath);
      const downloaded = fs
        .readdirSync(dir)
        .find((f) => f.startsWith(prefix) && !f.endsWith(".part"));

      if (!downloaded) {
        throw new Error("File not found after download.");
      }

      const filePath = path.join(dir, downloaded);
      const stats = fs.statSync(filePath);
      const fileExt =
        path.extname(downloaded).slice(1) ||
        (isAudio ? "mp3" : isImage ? "jpg" : "mp4");
      return { filePath, ext: fileExt, size: stats.size };
    } catch (error: unknown) {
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

export function streamFileAndDelete(filePath: string): ReadableStream {
  const nodeStream = fs.createReadStream(filePath);
  const iterator = nodeStream[Symbol.asyncIterator]();

  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await iterator.next();
      if (done) {
        controller.close();
        fs.unlink(filePath, (err) => {
          if (err) console.error("Instagram cleanup error:", err);
        });
      } else {
        controller.enqueue(new Uint8Array(value));
      }
    },
    cancel() {
      nodeStream.destroy();
      fs.unlink(filePath, (err) => {
        if (err) console.error("Instagram cleanup error:", err);
      });
    },
  });
}