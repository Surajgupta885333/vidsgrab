import { NextRequest, NextResponse } from "next/server";
import { isValidInstagramUrl } from "@/lib/instagram";
import { formatUserError } from "@/lib/format-errors";
import {
  buildInstagramInfoFromVidssave,
  findInstagramResource,
  parseInstagramViaVidssave,
  resolveVidssaveFileUrl,
} from "@/lib/vidssave";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get("url")?.trim();
    const formatId = searchParams.get("formatId")?.trim() || "best";
    const itemIndexParam = searchParams.get("itemIndex");
    const itemIndex =
      itemIndexParam != null ? parseInt(itemIndexParam, 10) : 0;

    if (!url) {
      return NextResponse.json({ error: "URL is required." }, { status: 400 });
    }

    if (!isValidInstagramUrl(url)) {
      return NextResponse.json(
        { error: "Invalid Instagram URL." },
        { status: 400 }
      );
    }

    const parsed = await parseInstagramViaVidssave(url, { skipCache: true });
    const resource = findInstagramResource(
      parsed.resources,
      formatId,
      Number.isFinite(itemIndex) ? itemIndex : 0
    );

    if (!resource?.download_url) {
      return NextResponse.json(
        {
          error:
            "This quality is not available. Please try another quality or Audio MP3.",
        },
        { status: 404 }
      );
    }

    console.log(`[instagram/download] ${formatId} redirect → ${url}`);

    const finalUrl = await resolveVidssaveFileUrl(resource.download_url);
    return NextResponse.redirect(finalUrl, 302);
  } catch (error) {
    console.error("Instagram download error:", error);
    const message = formatUserError(
      error instanceof Error ? error.message : "Download failed.",
      "download"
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

    const parsed = await parseInstagramViaVidssave(url);
    const result = buildInstagramInfoFromVidssave(parsed, url);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Instagram API error:", error);
    const message = formatUserError(
      error instanceof Error
        ? error.message
        : "Failed to fetch Instagram media.",
      "fetch",
      "instagram"
    );
    return NextResponse.json({ error: message }, { status: 502 });
  }
}