import { NextRequest } from "next/server";
import { GET as instagramGet } from "../route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Backward-compatible alias for GET /api/instagram?url=&formatId= */
export async function GET(request: NextRequest) {
  return instagramGet(request);
}