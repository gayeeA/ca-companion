// Vercel Function: /api/ai. Configure AI_* / OLLAMA_* / HF_* in Vercel Environment Variables (never VITE_*).
import { aiStatus, handleAi, type AiEnv } from "../server/aiHandler";

const env = (): AiEnv => ({
  AI_PROVIDER: process.env.AI_PROVIDER, OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL, OLLAMA_MODEL: process.env.OLLAMA_MODEL,
  HF_TOKEN: process.env.HF_TOKEN, HF_MODEL: process.env.HF_MODEL,
});
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export function GET(): Response {
  const r = aiStatus(env());
  return json(r.status, r.body);
}

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  if (raw.length > 100_000) return json(413, { error: "bad_request", message: "Request too large." });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return json(400, { error: "bad_request", message: "Invalid JSON." }); }
  const r = await handleAi(body, env());
  return json(r.status, r.body);
}
