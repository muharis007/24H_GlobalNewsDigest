import { NextResponse } from "next/server";
import { getDigest } from "@/lib/digest";
import { getCachedDataStale } from "@/lib/cache";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  try {
    return NextResponse.json(await getDigest());
  } catch (error) {
    console.error("[NewsGlobe] Error:", error);
    const stale = await getCachedDataStale();
    if (stale) return NextResponse.json(stale);
    return NextResponse.json({ error: "News is unavailable right now.", countries: [] }, { status: 503 });
  }
}
