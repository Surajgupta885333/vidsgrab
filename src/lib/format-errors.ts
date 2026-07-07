const QUALITY_UNAVAILABLE =
  "This quality is not available. Please try another quality or Audio MP3.";
const DOWNLOAD_FAILED =
  "Download failed. Please try again or use a different video.";
const ANALYZE_UNAVAILABLE =
  "This video cannot be processed right now. Please try another video.";
const INSTAGRAM_ANALYZE_UNAVAILABLE =
  "This post cannot be processed right now. Please try another link.";

type ErrorContext = "fetch" | "download";
type ErrorPlatform = "youtube" | "instagram";

function analyzeUnavailable(platform: ErrorPlatform): string {
  return platform === "instagram"
    ? INSTAGRAM_ANALYZE_UNAVAILABLE
    : ANALYZE_UNAVAILABLE;
}

/** Turn raw API errors into user-friendly messages */
export function formatUserError(
  raw: string,
  context: ErrorContext = "fetch",
  platform: ErrorPlatform = "youtube"
): string {
  const lower = raw.toLowerCase();

  if (
    raw === "VIDSSAVE_ANALYZE_FAILED" ||
    lower.includes("analyze failed") ||
    lower.includes("analyze_failed") ||
    lower.includes("analyze_msg")
  ) {
    return analyzeUnavailable(platform);
  }

  if (raw === "VIDSSAVE_AUTH_FAILED" || lower.includes("auth_failed")) {
    return analyzeUnavailable(platform);
  }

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
      : analyzeUnavailable(platform);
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
      : analyzeUnavailable(platform);
  }

  if (lower.includes("video lookup failed") || lower.includes("lookup failed")) {
    return analyzeUnavailable(platform);
  }

  if (lower.includes("lookup timed out") || lower.includes("timed out")) {
    return "The request timed out. Please try again in a moment.";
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
      : analyzeUnavailable(platform);
  }

  if (lower.includes("invalid instagram")) {
    return "Invalid Instagram URL. Please check the link and try again.";
  }

  if (lower.includes("not allow")) {
    return analyzeUnavailable(platform);
  }

  const firstLine = raw.split("\n").find((l) => l.trim().length > 0) || raw;
  if (firstLine.length > 120) {
    return context === "download"
      ? QUALITY_UNAVAILABLE
      : analyzeUnavailable(platform);
  }

  return firstLine;
}

export function formatClientDownloadError(message: string): string {
  return formatUserError(message, "download");
}