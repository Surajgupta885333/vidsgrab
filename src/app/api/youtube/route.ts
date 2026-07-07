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
export const maxDuration = 60;

function normalizeDownloadQuality(raw: string): string {
  const q = raw.trim();
  if (q === "audio" || q.toLowerCase() === "audio mp3") return "Audio MP3";
  if (q === "4K") return "4K";
  return q;
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url")?.trim();
  const rawQuality =
    searchParams.get("quality")?.trim() ||
    searchParams.get("formatId")?.trim();
  const quality = normalizeDownloadQuality(rawQuality || "");

  try {
    if (!url || !quality) {
      return jsonError("URL and quality are required.", 400);
    }

    if (!isValidYouTubeUrl(url)) {
      return jsonError("Invalid YouTube URL.", 400);
    }

    console.log(`[youtube/download] start quality=${quality} url=${url}`);

    const parsed = await parseYouTubeViaVidssave(url, { skipCache: true });
    const resource = findResourceForQuality(parsed.resources, quality);

    if (!resource?.download_url) {
      return jsonError(
        "This quality is not available. Please try another quality or Audio MP3.",
        404
      );
    }

    const finalUrl = await resolveVidssaveFileUrl(resource.download_url);
    console.log(`[youtube/download] redirect ok quality=${quality}`);
    return NextResponse.redirect(finalUrl, 302);
  } catch (error) {
    console.error("[youtube/download] error:", {
      url,
      quality,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    const message = formatUserError(
      error instanceof Error ? error.message : "Download failed.",
      "download"
    );
    return jsonError(message, 502);
  }
}

export async function POST(req: NextRequest) {
  let trimmedUrl = "";

  try {
    const body = await req.json();
    const { url } = body ?? {};

    if (!url) {
      return jsonError("URL is required", 400);
    }

    trimmedUrl = url.trim();

    if (!isValidYouTubeUrl(trimmedUrl)) {
      return jsonError(
        "Invalid YouTube URL. Please paste a valid video or Shorts link.",
        400
      );
    }

    console.log("[youtube/analyze] start", {
      url: trimmedUrl,
      vercel: !!process.env.VERCEL,
      region: process.env.VERCEL_REGION || "local",
      hasAuthEnv: !!process.env.VIDSSAVE_AUTH,
      domainEnv: process.env.VIDSSAVE_DOMAIN || "(default)",
    });

    const parsed = await parseYouTubeViaVidssave(trimmedUrl);
    const formats = buildFormatsFromVidssave(parsed.resources, {
      sourceUrl: trimmedUrl,
      title: parsed.title,
    });
    const options = buildOptionsFromFormats(formats);

    if (!formats.length) {
      console.error("[youtube/analyze] no formats", { url: trimmedUrl });
      return jsonError(
        "No downloadable formats found. The video may be private or restricted.",
        404
      );
    }

    console.log("[youtube/analyze] success", {
      url: trimmedUrl,
      title: parsed.title,
      formats: formats.length,
    });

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
    console.error("[youtube/analyze] error:", {
      url: trimmedUrl,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      vercel: !!process.env.VERCEL,
      region: process.env.VERCEL_REGION || "local",
    });

    const message = formatUserError(
      error instanceof Error
        ? error.message
        : "Failed to fetch video details.",
      "fetch"
    );

    return jsonError(message, 502);
  }
}