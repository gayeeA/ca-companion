/** Browser side of the optional AI tutor. All provider/model settings live on the server. */
export type Language = "en" | "en_te";
export interface ChatMessage { role: "user" | "assistant"; content: string }

export class AiError extends Error {
  constructor(public kind: "unavailable" | "failed" | "network", message: string) { super(message); }
}

export async function fetchAiAvailable(): Promise<boolean> {
  try {
    const res = await fetch("/api/ai", { headers: { Accept: "application/json" } });
    if (!res.ok) return false;
    const data = (await res.json()) as { available?: boolean };
    return data.available === true;
  } catch {
    return false;
  }
}

export async function askTutor(messages: ChatMessage[], language: Language, chapterTitle?: string): Promise<string> {
  let res: Response;
  try {
    res = await fetch("/api/ai", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.slice(-10), language, chapterTitle }),
    });
  } catch {
    throw new AiError("network", "You appear to be offline.");
  }
  const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string; message?: string };
  if (res.ok && data.text) return data.text;
  if (res.status === 503 || res.status === 404) throw new AiError("unavailable", data.message ?? "The AI tutor is not available.");
  throw new AiError("failed", data.message ?? "The AI tutor could not answer. Try again in a moment.");
}
