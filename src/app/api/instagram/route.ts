import { NextRequest, NextResponse } from "next/server";
import { sanitizeFilename } from "@/lib/format-utils";
import { isValidInstagramUrl } from "@/lib/instagram";
import {
  downloadInstagramToFile,
  fetchInstagramViaYtDlp,
  streamFileAndDelete,
} from "@/lib/instagram-ytdlp";
import { isYtDlpAvailable } from "@/lib/ytdlp";
import { formatUserError } from "@/lib/format-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get("url")?.trim();
    const formatId = searchParams.get("formatId")?.trim() || "best";
    const title = searchParams.get("title")?.trim();
    const ext = searchParams.get("ext")?.trim() || "mp4";
    const itemIndexParam = searchParams.get("itemIndex");
    const itemIndex =
      itemIndexParam != null ? parseInt(itemIndexParam, 10) : undefined;

    if (!url) {
      return NextResponse.json({ error: "URL is required." }, { status: 400 });
    }

    if (!isValidInstagramUrl(url)) {
      return NextResponse.json(
        { error: "Invalid Instagram URL." },
        { status: 400 }
      );
    }

    const available = await isYtDlpAvailable();
    if (!available) {
      return NextResponse.json(
        { error: "yt-dlp is not installed. Run: brew install yt-dlp ffmpeg" },
        { status: 503 }
      );
    }

    const safeTitle = sanitizeFilename(title || "instagram_media");
    const isAudio = formatId === "audio";
    const filename = `${safeTitle}.${isAudio ? "mp3" : ext}`;

    console.log(`[instagram/download] ${formatId} → ${url}`);

    const isImage = ext === "jpg" || ext === "jpeg" || ext === "webp";
    const { filePath, ext: fileExt, size } = await downloadInstagramToFile(
      url,
      formatId,
      {
        isImage,
        itemIndex: Number.isFinite(itemIndex) ? itemIndex : undefined,
      }
    );
    const stream = streamFileAndDelete(filePath);

    const contentType =
      fileExt === "mp3"
        ? "audio/mpeg"
        : fileExt === "jpg" || fileExt === "jpeg"
          ? "image/jpeg"
          : "video/mp4";

    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(size),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Instagram download error:", error);
    const message = formatUserError(
      error instanceof Error ? error.message : "Download failed."
    );
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url = body?.url?.trim();

    if (!url) {
      return NextResponse.json({ error: "URL is required." }, { status: 400 });
    }

    if (!isValidInstagramUrl(url)) {
      return NextResponse.json(
        {
          error:
            "Invalid Instagram URL. Please paste a valid post, reel, or story link.",
        },
        { status: 400 }
      );
    }

    const available = await isYtDlpAvailable();
    if (!available) {
      return NextResponse.json(
        {
          error:
            "yt-dlp is not installed. Run: brew install yt-dlp ffmpeg",
        },
        { status: 503 }
      );
    }

    const result = await fetchInstagramViaYtDlp(url);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Instagram API error:", error);
    const message = formatUserError(
      error instanceof Error
        ? error.message
        : "Failed to fetch Instagram media."
    );
    return NextResponse.json({ error: message }, { status: 500 });
  }
}