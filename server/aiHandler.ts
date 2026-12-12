/**
 * Server-side AI proxy logic (runs in the Vercel function and the Vite dev server).
 * The browser never sees provider URLs, model names or tokens.
 */
export interface AiEnv {
  AI_PROVIDER?: string;      // "ollama" | "huggingface"; anything else disables AI
  OLLAMA_BASE_URL?: string;  // default http://localhost:11434
  OLLAMA_MODEL?: string;     // default llama3.2
  HF_TOKEN?: string;         // Hugging Face access token (server only)
  HF_MODEL?: string;         // e.g. an instruct model available to your account
}
export interface ChatMessage { role: "user" | "assistant"; content: string }
export interface AiRequest { messages: ChatMessage[]; language: "en" | "en_te"; chapterTitle?: string }
export interface AiResponse { status: number; body: { text?: string; available?: boolean; error?: string; message?: string } }

const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;
const TIMEOUT_MS = 45_000;

export function aiStatus(env: AiEnv): AiResponse {
  const p = env.AI_PROVIDER;
  const ok = p === "ollama" || (p === "huggingface" && !!env.HF_TOKEN && !!env.HF_MODEL);
  return { status: 200, body: { available: ok } };
}

export function systemPrompt(language: AiRequest["language"], chapterTitle?: string): string {
  const lines = [
    "You are a patient study tutor for a student preparing for the ICAI CA Foundation examination (May 2027).",
    "Explain clearly in simple language, use small worked examples, and keep answers focused.",
    "You are not ICAI. Never present your answers as official ICAI study material, questions or answer keys.",
    "If you are not sure of a section number, rate, limit or definition, say so and tell the student to verify it in the ICAI study material.",
    "When asked for practice questions, label each one 'Practice question (AI-generated)' and give the answer separately.",
  ];
  if (chapterTitle) lines.push(`The student is currently studying: ${chapterTitle}.`);
  if (language === "en_te") lines.push("Answer in English first, then give a short Telugu (తెలుగు) explanation of the key points. Keep accounting and legal terms in English as well.");
  else lines.push("Answer in English.");
  return lines.join("\n");
}

function parseRequest(body: unknown): AiRequest | string {
  if (typeof body !== "object" || body === null) return "Request body must be a JSON object.";
  const b = body as Record<string, unknown>;
  if (!Array.isArray(b.messages) || b.messages.length === 0 || b.messages.length > MAX_MESSAGES) return `Send between 1 and ${MAX_MESSAGES} messages.`;
  const messages: ChatMessage[] = [];
  for (const m of b.messages) {
    const r = m as Record<string, unknown>;
    if ((r?.role !== "user" && r?.role !== "assistant") || typeof r.content !== "string" || !r.content.trim() || r.content.length > MAX_CHARS)
      return `Each message needs a role and text of at most ${MAX_CHARS} characters.`;
    messages.push({ role: r.role, content: r.content });
  }
  if (messages[messages.length - 1].role !== "user") return "The last message must come from the user.";
  const language = b.language === "en_te" ? "en_te" : "en";
  const chapterTitle = typeof b.chapterTitle === "string" ? b.chapterTitle.slice(0, 200) : undefined;
  return { messages, language, chapterTitle };
}

export async function handleAi(body: unknown, env: AiEnv, fetchImpl: typeof fetch = fetch): Promise<AiResponse> {
  const parsed = parseRequest(body);
  if (typeof parsed === "string") return { status: 400, body: { error: "bad_request", message: parsed } };
  if (!aiStatus(env).body.available) return { status: 503, body: { error: "ai_unavailable", message: "The AI tutor is not configured." } };

  const messages = [{ role: "system", content: systemPrompt(parsed.language, parsed.chapterTitle) }, ...parsed.messages];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    let res: Response;
    if (env.AI_PROVIDER === "ollama") {
      const base = (env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");
      res = await fetchImpl(`${base}/api/chat`, {
        method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: env.OLLAMA_MODEL || "llama3.2", messages, stream: false }),
      });
    } else {
      res = await fetchImpl("https://router.huggingface.co/v1/chat/completions", {
        method: "POST", signal: ctrl.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.HF_TOKEN}` },
        body: JSON.stringify({ model: env.HF_MODEL, messages, max_tokens: 900, stream: false }),
      });
    }
    if (!res.ok) return { status: 502, body: { error: "ai_failed", message: `The AI service returned an error (${res.status}). It may be busy or out of free quota.` } };
    const data = (await res.json()) as { message?: { content?: string }; choices?: { message?: { content?: string } }[] };
    const text = (data.message?.content ?? data.choices?.[0]?.message?.content ?? "").trim();
    if (!text) return { status: 502, body: { error: "ai_failed", message: "The AI service sent an empty reply." } };
    return { status: 200, body: { text } };
  } catch {
    return { status: 502, body: { error: "ai_failed", message: "Could not reach the AI service." } };
  } finally {
    clearTimeout(timer);
  }
}
