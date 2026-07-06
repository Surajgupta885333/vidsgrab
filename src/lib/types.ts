export type Platform = "youtube" | "instagram";

export interface DownloadFormat {
  id: string;
  quality: string;
  ext: string;
  filesize?: number;
  filesizeApprox?: string;
  type: "video" | "audio" | "image";
  note?: string;
  /** Direct download URL (vidssave or API) — ready when formats load */
  downloadUrl?: string;
  /** yt-dlp format selector built from available formats */
  selector?: string;
}

export interface VideoOption {
  quality: string;
  type: "video" | "audio";
  ext: string;
  size: string;
}

export interface VideoInfo {
  id: string;
  title: string;
  thumbnail: string;
  duration?: number | string;
  durationString?: string;
  uploader?: string;
  channel?: string;
  formats: DownloadFormat[];
  /** Smart-parsed quality options with real sizes */
  options?: VideoOption[];
}

export interface InstagramMediaItem {
  id: string;
  type: "video" | "photo";
  thumbnail: string;
  title: string;
  formats: DownloadFormat[];
}

export interface InstagramInfo {
  id: string;
  title: string;
  thumbnail: string;
  uploader?: string;
  isCarousel: boolean;
  items: InstagramMediaItem[];
}

export interface RecentDownload {
  url: string;
  platform: Platform;
  title: string;
  timestamp: number;
}

export interface ApiError {
  error: string;
}