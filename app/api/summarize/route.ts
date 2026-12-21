import { NextResponse } from "next/server";
import { getDigest, RefreshInProgressError } from "@/lib/digest";
import { getCachedDataStale } from "@/lib/cache";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Takes no input: the server reads the feeds itself, so visitors cannot inject stories
export async function POST() {
  try {
    return NextResponse.json(await getDigest());
  } catch (error) {
    const busy = error instanceof RefreshInProgressError;
    if (!busy) console.error("[Summarize] Error:", error);

    const stale = await getCachedDataStale();
    if (stale) return NextResponse.json({ ...stale, error: "refresh_failed" });
    return NextResponse.json(
      { error: busy ? "refresh_in_progress" : "summaries_unavailable", countries: [] },
      { status: 503 }
    );
  }
}
