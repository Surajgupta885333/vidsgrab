import type { DownloadFormat, InstagramInfo, InstagramMediaItem } from "./types";
import {
  fetchVideoData,
  isYtDlpAvailable,
  parseFormats,
  type YtDlpVideoData,
} from "./ytdlp";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export function extractInstagramShortcode(url: string): string | null {
  const patterns = [
    /instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/,
    /instagram\.com\/stories\/[^/]+\/(\d+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function isValidInstagramUrl(url: string): boolean {
  return !!extractInstagramShortcode(url);
}

interface ScrapedMedia {
  url: string;
  type: "video" | "photo";
  thumbnail?: string;
}

async function scrapeInstagramPage(url: string): Promise<{
  title: string;
  thumbnail: string;
  uploader?: string;
  media: ScrapedMedia[];
}> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    redirect: "follow",
  });

  if (!response.ok) {
    throw new Error("Could not fetch Instagram page. The post may be private.");
  }

  const html = await response.text();
  const title = extractMeta(html, "og:title") || "Instagram Media";
  const thumbnail = extractMeta(html, "og:image") || "";
  const uploader = extractUsername(html) || undefined;
  const media = extractMediaFromHtml(html);

  if (media.length === 0) {
    throw new Error(
      "No downloadable media found. The post may be private or restricted."
    );
  }

  return { title, thumbnail, uploader, media };
}

function extractMeta(html: string, property: string): string {
  const patterns = [
    new RegExp(
      `<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`,
      "i"
    ),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeHtmlEntities(match[1]);
  }
  return "";
}

function extractUsername(html: string): string {
  const match = html.match(/"username":"([^"]+)"/);
  return match?.[1] || "";
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractMediaFromHtml(html: string): ScrapedMedia[] {
  const media: ScrapedMedia[] = [];
  const seen = new Set<string>();

  const videoPatterns = [
    /"video_url":"([^"\\]+)"/g,
    /"contentUrl":"(https:\/\/[^"]+\.mp4[^"]*)"/g,
  ];

  for (const pattern of videoPatterns) {
    let match;
    while ((match = pattern.exec(html)) !== null) {
      const url = decodeJsonEscapes(match[1]);
      if (!seen.has(url)) {
        seen.add(url);
        media.push({ url, type: "video" });
      }
    }
  }

  const imagePatterns = [
    /"display_url":"([^"\\]+)"/g,
    /"src":"(https:\/\/[^"]+cdninstagram\.com[^"]+)"/g,
  ];

  for (const pattern of imagePatterns) {
    let match;
    while ((match = pattern.exec(html)) !== null) {
      const url = decodeJsonEscapes(match[1]);
      if (!seen.has(url) && !url.includes(".mp4")) {
        seen.add(url);
        media.push({ url, type: "photo", thumbnail: url });
      }
    }
  }

  return media;
}

function decodeJsonEscapes(str: string): string {
  return str
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\"/g, '"');
}

function buildFormatsFromScraped(
  media: ScrapedMedia,
  index: number
): DownloadFormat[] {
  const ext = media.type === "video" ? "mp4" : "jpg";
  return [
    {
      id: `direct-${index}`,
      quality: media.type === "video" ? "Video (HD)" : "Photo (Full)",
      ext,
      type: media.type === "video" ? "video" : "image",
      note: "Direct download",
    },
  ];
}

function buildFromYtDlp(data: YtDlpVideoData): InstagramInfo {
  if (data.entries && data.entries.length > 0) {
    const items: InstagramMediaItem[] = data.entries.map((entry, i) => ({
      id: entry.id || `item-${i}`,
      type: entry.formats?.some((f) => f.vcodec && f.vcodec !== "none")
        ? "video"
        : "photo",
      thumbnail: entry.thumbnail || data.thumbnail || "",
      title: entry.title || `Item ${i + 1}`,
      formats: parseFormats(entry.formats),
    }));

    return {
      id: data.id,
      title: data.title || "Instagram Post",
      thumbnail: data.thumbnail || items[0]?.thumbnail || "",
      uploader: data.uploader,
      isCarousel: true,
      items,
    };
  }

  const formats = parseFormats(data.formats);
  const isVideo = formats.some((f) => f.type === "video");

  return {
    id: data.id,
    title: data.title || "Instagram Media",
    thumbnail: data.thumbnail || "",
    uploader: data.uploader,
    isCarousel: false,
    items: [
      {
        id: data.id,
        type: isVideo ? "video" : "photo",
        thumbnail: data.thumbnail || "",
        title: data.title || "Instagram Media",
        formats:
          formats.length > 0
            ? formats
            : [
                {
                  id: "best",
                  quality: "Best Quality",
                  ext: "mp4",
                  type: "video",
                },
              ],
      },
    ],
  };
}

function buildFromScrape(
  shortcode: string,
  scraped: Awaited<ReturnType<typeof scrapeInstagramPage>>
): InstagramInfo {
  const items: InstagramMediaItem[] = scraped.media.map((m, i) => ({
    id: `${shortcode}-${i}`,
    type: m.type,
    thumbnail: m.thumbnail || scraped.thumbnail,
    title:
      scraped.media.length > 1
        ? `${scraped.title} - ${i + 1}`
        : scraped.title,
    formats: buildFormatsFromScraped(m, i),
  }));

  return {
    id: shortcode,
    title: scraped.title,
    thumbnail: scraped.thumbnail || items[0]?.thumbnail || "",
    uploader: scraped.uploader,
    isCarousel: items.length > 1,
    items,
  };
}

export async function fetchInstagramInfo(url: string): Promise<InstagramInfo> {
  const shortcode = extractInstagramShortcode(url);
  if (!shortcode) {
    throw new Error("Invalid Instagram URL. Please paste a valid post or reel link.");
  }

  if (await isYtDlpAvailable()) {
    try {
      const data = await fetchVideoData(url);
      return buildFromYtDlp(data);
    } catch (err) {
      console.error("Instagram yt-dlp fetch failed, trying scraper:", err);
    }
  }

  const scraped = await scrapeInstagramPage(url);
  return buildFromScrape(shortcode, scraped);
}

// Store direct URLs for scraped media (in-memory, keyed by item id)
const directUrlCache = new Map<string, string>();

export function cacheDirectUrls(info: InstagramInfo, rawUrl: string): void {
  // Re-scrape is expensive; cache happens during fetch
  void rawUrl;
  void info;
}

export async function getInstagramDirectUrl(
  url: string,
  itemId: string,
  formatId: string
): Promise<string> {
  if (formatId.startsWith("direct-") || !formatId.includes("+")) {
    if (await isYtDlpAvailable()) {
      try {
        const { getDirectUrl } = await import("./ytdlp");
        const fmt = formatId.startsWith("direct-") ? "best" : formatId;
        return await getDirectUrl(url, fmt);
      } catch {
        // Fall through
      }
    }

    const scraped = await scrapeInstagramPage(url);
    const index = parseInt(formatId.replace("direct-", ""), 10) || 0;
    const media = scraped.media[index];
    if (!media) {
      throw new Error("Media item not found.");
    }
    return media.url;
  }

  const cached = directUrlCache.get(`${itemId}-${formatId}`);
  if (cached) return cached;

  const { getDirectUrl } = await import("./ytdlp");
  const direct = await getDirectUrl(url, formatId);
  directUrlCache.set(`${itemId}-${formatId}`, direct);
  return direct;
}

export async function proxyMediaStream(
  mediaUrl: string
): Promise<Response> {
  const response = await fetch(mediaUrl, {
    headers: { "User-Agent": USER_AGENT },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch media from Instagram CDN.");
  }

  return response;
}