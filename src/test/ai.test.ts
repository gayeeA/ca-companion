import { describe, expect, it, vi } from "vitest";
import { aiStatus, handleAi, systemPrompt } from "../../server/aiHandler";

const body = { messages: [{ role: "user", content: "Explain depreciation" }], language: "en" };
const json = (data: unknown, ok = true, status = 200) => vi.fn().mockResolvedValue({ ok, status, json: async () => data } as Response);

describe("AI proxy handler", () => {
  it("reports availability by provider configuration", () => {
    expect(aiStatus({}).body.available).toBe(false);
    expect(aiStatus({ AI_PROVIDER: "ollama" }).body.available).toBe(true);
    expect(aiStatus({ AI_PROVIDER: "huggingface", HF_TOKEN: "x" }).body.available).toBe(false); // model missing
    expect(aiStatus({ AI_PROVIDER: "huggingface", HF_TOKEN: "x", HF_MODEL: "m" }).body.available).toBe(true);
  });

  it("returns 503 when no provider is configured", async () => {
    expect((await handleAi(body, {})).status).toBe(503);
  });

  it("validates input", async () => {
    const env = { AI_PROVIDER: "ollama" };
    expect((await handleAi(null, env)).status).toBe(400);
    expect((await handleAi({ messages: [] }, env)).status).toBe(400);
    expect((await handleAi({ messages: [{ role: "system", content: "x" }] }, env)).status).toBe(400);
    expect((await handleAi({ messages: [{ role: "assistant", content: "x" }] }, env)).status).toBe(400);
    expect((await handleAi({ messages: [{ role: "user", content: "a".repeat(4001) }] }, env)).status).toBe(400);
  });

  it("calls Ollama and returns the text, with a tutor system prompt", async () => {
    const f = json({ message: { content: " Hello " } });
    const r = await handleAi(body, { AI_PROVIDER: "ollama", OLLAMA_MODEL: "tiny" }, f as unknown as typeof fetch);
    expect(r).toEqual({ status: 200, body: { text: "Hello" } });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe("http://localhost:11434/api/chat");
    const sent = JSON.parse((init as RequestInit).body as string);
    expect(sent.model).toBe("tiny");
    expect(sent.messages[0].role).toBe("system");
    expect(sent.messages[0].content).toMatch(/not ICAI/);
  });

  it("calls Hugging Face with a bearer token that is never returned", async () => {
    const f = json({ choices: [{ message: { content: "Answer" } }] });
    const r = await handleAi(body, { AI_PROVIDER: "huggingface", HF_TOKEN: "secret-token", HF_MODEL: "m" }, f as unknown as typeof fetch);
    expect(r.body.text).toBe("Answer");
    expect((f.mock.calls[0][1] as RequestInit).headers).toMatchObject({ Authorization: "Bearer secret-token" });
    expect(JSON.stringify(r)).not.toContain("secret-token");
  });

  it("maps upstream failures and network errors to 502 without leaking details", async () => {
    expect((await handleAi(body, { AI_PROVIDER: "ollama" }, json({}, false, 429) as unknown as typeof fetch)).status).toBe(502);
    const boom = vi.fn().mockRejectedValue(new Error("ECONNREFUSED 10.0.0.5"));
    const r = await handleAi(body, { AI_PROVIDER: "ollama" }, boom as unknown as typeof fetch);
    expect(r.status).toBe(502);
    expect(JSON.stringify(r)).not.toContain("10.0.0.5");
  });

  it("asks for Telugu only when requested", () => {
    expect(systemPrompt("en_te")).toMatch(/Telugu/);
    expect(systemPrompt("en")).not.toMatch(/Telugu/);
    expect(systemPrompt("en", "Depreciation")).toMatch(/Depreciation/);
  });
});
