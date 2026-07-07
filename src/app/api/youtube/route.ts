import { NextRequest, NextResponse } from "next/server";
import { isValidYouTubeUrl } from "@/lib/format-utils";
import {
  buildFormatsFromVidssave,
  buildOptionsFromFormats,
  findResourceForQuality,
  parseYouTubeViaVidssave,
  resolveVidssaveFileUrl,
} from "@/lib/vidssave";
import { formatUserError } from "@/lib/format-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function normalizeDownloadQuality(raw: string): string {
  const q = raw.trim();
  if (q === "audio" || q.toLowerCase() === "audio mp3") return "Audio MP3";
  if (q === "4K") return "4K";
  return q;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get("url")?.trim();
    const rawQuality =
      searchParams.get("quality")?.trim() ||
      searchParams.get("formatId")?.trim();
    const quality = normalizeDownloadQuality(rawQuality || "");

    if (!url || !quality) {
      return NextResponse.json(
        { error: "URL and quality are required." },
        { status: 400 }
      );
    }

    if (!isValidYouTubeUrl(url)) {
      return NextResponse.json({ error: "Invalid YouTube URL." }, { status: 400 });
    }

    const parsed = await parseYouTubeViaVidssave(url, { skipCache: true });
    const resource = findResourceForQuality(parsed.resources, quality);

    if (!resource?.download_url) {
      return NextResponse.json(
        {
          error:
            "This quality is not available. Please try another quality or Audio MP3.",
        },
        { status: 404 }
      );
    }

    console.log(`[youtube/download] ${quality} redirect → ${url}`);

    const finalUrl = await resolveVidssaveFileUrl(resource.download_url);
    return NextResponse.redirect(finalUrl, 302);
  } catch (error) {
    console.error("YouTube download error:", error);
    const message = formatUserError(
      error instanceof Error ? error.message : "Download failed.",
      "download"
    );
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    if (!isValidYouTubeUrl(url.trim())) {
      return NextResponse.json(
        {
          error:
            "Invalid YouTube URL. Please paste a valid video or Shorts link.",
        },
        { status: 400 }
      );
    }

    const trimmedUrl = url.trim();
    const parsed = await parseYouTubeViaVidssave(trimmedUrl);
    const formats = buildFormatsFromVidssave(parsed.resources, {
      sourceUrl: trimmedUrl,
      title: parsed.title,
    });
    const options = buildOptionsFromFormats(formats);

    if (!formats.length) {
      return NextResponse.json(
        {
          error:
            "No downloadable formats found. The video may be private or restricted.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: parsed.id,
      title: parsed.title,
      thumbnail: parsed.thumbnail,
      channel: parsed.channel,
      duration: parsed.durationString || parsed.duration || "N/A",
      durationString: parsed.durationString,
      options,
      formats,
    });
  } catch (error) {
    console.error("Error fetching YouTube info:", error);
    const message = formatUserError(
      error instanceof Error
        ? error.message
        : "Failed to fetch video details.",
      "fetch"
    );
    return NextResponse.json({ error: message }, { status: 502 });
  }
}