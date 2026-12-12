import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { aiStatus, handleAi, type AiEnv } from "./server/aiHandler";

/** Serves /api/ai during `npm run dev` using the same handler as the Vercel function. */
function aiDevApi(env: AiEnv): Plugin {
  return {
    name: "ca-companion-ai-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/ai", (req, res) => {
        const send = (status: number, body: unknown) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        if (req.method === "GET") { const r = aiStatus(env); return send(r.status, r.body); }
        if (req.method !== "POST") return send(405, { error: "bad_request", message: "Use GET or POST." });
        let raw = "";
        req.on("data", (c) => { raw += c; if (raw.length > 100_000) req.destroy(); });
        req.on("end", async () => {
          try {
            const r = await handleAi(JSON.parse(raw), env);
            send(r.status, r.body);
          } catch { send(400, { error: "bad_request", message: "Invalid JSON." }); }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const e = loadEnv(mode, process.cwd(), "");
  const aiEnv: AiEnv = { AI_PROVIDER: e.AI_PROVIDER, OLLAMA_BASE_URL: e.OLLAMA_BASE_URL, OLLAMA_MODEL: e.OLLAMA_MODEL, HF_TOKEN: e.HF_TOKEN, HF_MODEL: e.HF_MODEL };
  return {
    plugins: [react(), aiDevApi(aiEnv)],
    resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  };
});
