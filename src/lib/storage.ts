import type { Platform, RecentDownload } from "./types";

const STORAGE_KEY = "vidsgrab_recent_downloads";
const MAX_RECENT = 5;

export function getRecentDownloads(): RecentDownload[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RecentDownload[];
  } catch {
    return [];
  }
}

export function addRecentDownload(
  url: string,
  platform: Platform,
  title: string
): RecentDownload[] {
  if (typeof window === "undefined") return [];

  const existing = getRecentDownloads().filter((item) => item.url !== url);
  const updated: RecentDownload[] = [
    { url, platform, title, timestamp: Date.now() },
    ...existing,
  ].slice(0, MAX_RECENT);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}