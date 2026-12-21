import { NextResponse } from "next/server";
import { getCachedDataStale } from "@/lib/cache";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getCachedDataStale();
  if (data) {
    return NextResponse.json({ ...data, cached: true });
  }
  // An empty cache is a normal state, not an error
  return NextResponse.json({ countries: [], cached: false });
}
