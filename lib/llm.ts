// Open-weight model hosted by Cloudflare Workers AI. On the Workers Free plan, requests
// beyond the daily allowance fail instead of being billed.
const MODEL = process.env.CLOUDFLARE_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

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
  /** Ask for JSON matching this schema. The result still needs validating. */
  schema?: object;
  timeoutMs?: number;
}

export async function runModel({ system, user, maxTokens, temperature = 0.2, schema, timeoutMs = 25_000 }: RunOptions): Promise<unknown> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !token) throw new LlmError("Cloudflare AI is not configured");

  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODEL}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      max_tokens: maxTokens,
      temperature,
      ...(schema ? { response_format: { type: "json_schema", json_schema: schema } } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.success) {
    const detail = body?.errors?.map((e: { message?: string }) => e.message).join("; ") || `HTTP ${response.status}`;
    throw new LlmError(`Cloudflare AI: ${detail}`, response.status === 429 || /neurons|allocation|quota/i.test(detail));
  }
  return body.result?.response;
}

export async function runText(options: Omit<RunOptions, "schema">): Promise<string> {
  const result = await runModel(options);
  const text = typeof result === "string" ? result.trim() : "";
  if (!text) throw new LlmError("The model returned no text");
  return text;
}

export async function runJson(options: RunOptions & { schema: object }): Promise<unknown> {
  const result = await runModel(options);
  if (typeof result !== "string") return result;
  const match = result.match(/\{[\s\S]*\}/);
  if (!match) throw new LlmError("The model returned no JSON");
  return JSON.parse(match[0]);
}
