import { NextResponse } from "next/server";
import { getDigest } from "@/lib/digest";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  // Verify this is a legitimate cron call (Vercel sets this header)
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    // Allow if no CRON_SECRET is set (development) or if called from Vercel cron
    const isVercelCron = request.headers.get("x-vercel-cron") === "true" ||
                         request.headers.get("user-agent")?.includes("vercel-cron");
    if (process.env.CRON_SECRET && !isVercelCron) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const data = await getDigest();
    return NextResponse.json({
      status: "ok",
      countries: data.countries.length,
      stories: data.countries.reduce((sum, c) => sum + c.stories.length, 0),
      updated_at: data.updated_at,
    });
  } catch (error) {
    console.error("[Cron] Error:", error);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
