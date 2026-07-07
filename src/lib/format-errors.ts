const QUALITY_UNAVAILABLE =
  "This quality is not available. Please try another quality or Audio MP3.";
const DOWNLOAD_FAILED =
  "Download failed. Please try again or use a different video.";

type ErrorContext = "fetch" | "download";

/** Turn raw API errors into user-friendly messages */
export function formatUserError(
  raw: string,
  context: ErrorContext = "fetch"
): string {
  const lower = raw.toLowerCase();

  if (
    lower.includes("yt-dlp") ||
    lower.includes("brew install") ||
    lower.includes("ffmpeg is required")
  ) {
    return DOWNLOAD_FAILED;
  }

  if (
    lower.includes("content_not_found") ||
    lower.includes("download link not found") ||
    lower.includes("not_result") ||
    lower.includes("parse error")
  ) {
    return context === "download"
      ? QUALITY_UNAVAILABLE
      : "Could not fetch media info. Check the URL and try again.";
  }

  if (
    lower.includes("requested format is not available") ||
    lower.includes("format is not available") ||
    lower.includes("quality isn't available") ||
    lower.includes("quality is not available") ||
    lower.includes("no video formats") ||
    lower.includes("no downloadable formats")
  ) {
    return context === "download"
      ? QUALITY_UNAVAILABLE
      : "Could not fetch media info. Check the URL and try again.";
  }

  if (lower.includes("video lookup failed") || lower.includes("lookup failed")) {
    return "Could not fetch media info. Check the URL and try again.";
  }

  if (
    lower.includes("download redirect failed") ||
    lower.includes("could not fetch the video file") ||
    lower.includes("download link expired")
  ) {
    return DOWNLOAD_FAILED;
  }

  if (lower.includes("private video") || lower.includes("private")) {
    return "This content is private and cannot be downloaded.";
  }

  if (lower.includes("age-restricted") || lower.includes("sign in")) {
    return "This content is restricted and cannot be downloaded.";
  }

  if (lower.includes("video unavailable") || lower.includes("not available")) {
    return context === "download"
      ? QUALITY_UNAVAILABLE
      : "Could not fetch media info. Check the URL and try again.";
  }

  if (lower.includes("timed out") || lower.includes("timeout")) {
    return "Download timed out. Please try again or pick a lower quality.";
  }

  if (lower.includes("invalid instagram")) {
    return "Invalid Instagram URL. Please check the link and try again.";
  }

  const firstLine = raw.split("\n").find((l) => l.trim().length > 0) || raw;
  if (firstLine.length > 120) {
    return context === "download" ? QUALITY_UNAVAILABLE : DOWNLOAD_FAILED;
  }

  return firstLine;
}

export function formatClientDownloadError(message: string): string {
  return formatUserError(message, "download");
}