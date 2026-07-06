/** Turn raw API errors into user-friendly messages */
export function formatUserError(raw: string): string {
  const lower = raw.toLowerCase();

  if (
    lower.includes("requested format is not available") ||
    lower.includes("format is not available") ||
    lower.includes("no video formats") ||
    lower.includes("no downloadable formats")
  ) {
    return "This quality isn't available for this video. Try a lower quality or Audio MP3.";
  }

  if (lower.includes("video lookup failed") || lower.includes("lookup failed")) {
    return "Could not fetch video info. Check the URL and try again.";
  }

  if (lower.includes("download redirect failed") || lower.includes("could not fetch the video file")) {
    return "Download failed to start. Please try again or pick another quality.";
  }

  if (lower.includes("private video") || lower.includes("private")) {
    return "This video is private and cannot be downloaded.";
  }

  if (lower.includes("age-restricted") || lower.includes("sign in")) {
    return "This video is age-restricted. It cannot be downloaded without signing in.";
  }

  if (lower.includes("video unavailable") || lower.includes("not available")) {
    return "This video is unavailable. Check the URL and try again.";
  }

  if (lower.includes("yt-dlp not found")) {
    return "Server setup issue: yt-dlp is not installed. Run: brew install yt-dlp ffmpeg";
  }

  if (lower.includes("timed out") || lower.includes("timeout")) {
    return "Download timed out. Please try again or pick a lower quality.";
  }

  if (lower.includes("ffmpeg")) {
    return "ffmpeg is required for this download. Run: brew install ffmpeg";
  }

  // Trim overly long technical messages
  const firstLine = raw.split("\n").find((l) => l.trim().length > 0) || raw;
  if (firstLine.length > 200) {
    return "Download failed. Please try a different quality option.";
  }

  return firstLine;
}