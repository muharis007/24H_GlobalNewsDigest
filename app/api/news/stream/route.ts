import { getDigest } from "@/lib/digest";
import { getCachedDataStale } from "@/lib/cache";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) =>
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      try {
        send("status", { step: "digest", message: "Preparing the latest news..." });
        send("done", await getDigest());
      } catch (error) {
        console.error("[Stream] Error:", error);
        const stale = await getCachedDataStale();
        if (stale) send("done", stale);
        else send("error", { error: "News is unavailable right now." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
  });
}
