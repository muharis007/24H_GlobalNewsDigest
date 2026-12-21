// Open-weight models hosted by Cloudflare Workers AI. On the Workers Free plan, requests
// beyond the daily allowance fail instead of being billed.
const MAIN_MODEL = process.env.CLOUDFLARE_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
// Llama 3.3 does not officially support Arabic, Urdu or Chinese, and reversed the meaning
// of an Arabic test sentence. Gemma 4 got it right at about a tenth of the cost.
export const TRANSLATION_MODEL = "@cf/google/gemma-4-26b-a4b-it";

export class LlmError extends Error {
  constructor(message: string, readonly quotaExceeded = false) {
    super(message);
    this.name = "LlmError";
  }
}

interface RunOptions {
  system: string;
  user: string;
  maxTokens: number;
  temperature?: number;
  timeoutMs?: number;
  model?: string;
}

async function runModel({ system, user, maxTokens, temperature = 0.2, timeoutMs = 25_000, model = MAIN_MODEL }: RunOptions): Promise<unknown> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !token) throw new LlmError("Cloudflare AI is not configured");

  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      max_tokens: maxTokens,
      temperature,
      // Gemma would otherwise spend the token limit on hidden reasoning
      ...(model === TRANSLATION_MODEL ? { chat_template_kwargs: { enable_thinking: false } } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.success) {
    const detail = body?.errors?.map((e: { message?: string }) => e.message).join("; ") || `HTTP ${response.status}`;
    throw new LlmError(`Cloudflare AI: ${detail}`, response.status === 429 || /neurons|allocation|quota/i.test(detail));
  }
  // The free plan allows 10,000 neurons a day
  console.log(`[LLM] ${Math.round(body.result?.usage?.neurons ?? 0)} neurons, finish: ${body.result?.choices?.[0]?.finish_reason ?? "unknown"}`);
  return body.result?.response ?? body.result?.choices?.[0]?.message?.content;
}

export async function runText(options: RunOptions): Promise<string> {
  const result = await runModel(options);
  const text = typeof result === "string" ? result.trim() : "";
  if (!text) throw new LlmError("The model returned no text");
  return text;
}

/**
 * Runs a prompt that asks for JSON. Cloudflare's JSON mode is not used because, in testing,
 * it made this model return empty lists. The result still needs validating.
 */
export async function runJson(options: RunOptions): Promise<unknown> {
  const result = await runModel(options);
  if (typeof result !== "string") return result;
  const match = result.match(/\{[\s\S]*\}/);
  if (!match) throw new LlmError("The model returned no JSON");
  return JSON.parse(match[0]);
}
