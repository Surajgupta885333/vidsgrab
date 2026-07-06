import { NextRequest } from "next/server";
import { GET as youtubeGet } from "../route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Backward-compatible alias for GET /api/youtube?url=&quality= */
export async function GET(request: NextRequest) {
  return youtubeGet(request);
}