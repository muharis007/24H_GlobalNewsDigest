import { NextResponse } from "next/server";
import { LlmError, runText, TRANSLATION_MODEL } from "@/lib/llm";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const LANGUAGES: Record<string, string> = {
  ur: "Urdu",
  ar: "Arabic",
  fr: "French",
  es: "Spanish",
  zh: "Simplified Chinese",
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { text, targetLang } = (body ?? {}) as { text?: unknown; targetLang?: unknown };
  const language = typeof targetLang === "string" ? LANGUAGES[targetLang] : undefined;
  if (typeof text !== "string" || !text || !language) {
    return NextResponse.json({ error: "Missing text or unsupported language" }, { status: 400 });
  }

  try {
    const translated = await runText({
      system: `Translate the user's text into ${language}. Return only the translation. Do not add, explain or leave out anything. Translate every line and keep the line breaks.`,
      model: TRANSLATION_MODEL,
      user: text.slice(0, 2000),
      maxTokens: 900,
    });
    return NextResponse.json({ translated });
  } catch (err) {
    console.error("[Translate] Error:", err);
    const isQuota = err instanceof LlmError && err.quotaExceeded;
    return NextResponse.json(
      { error: isQuota ? "Today's free AI allowance is used up. Try again tomorrow." : "Translation failed." },
      { status: isQuota ? 429 : 500 }
    );
  }
}
