import type { Plugin } from "vite";
import {
  assistantPrompt,
  parseQuestion,
} from "../supabase/functions/_shared/portfolio";

// The optional local model is available only to same-origin loopback visitors in development.
export function localChat(model: string | undefined): Plugin {
  return {
    name: "portfolio-local-chat",
    configureServer(server) {
      server.middlewares.use("/api/local-chat", async (request, response) => {
        response.setHeader("Content-Type", "application/json");
        response.setHeader("Cache-Control", "no-store");
        const fail = (code: number) => {
          response.statusCode = code;
          response.end(JSON.stringify({ error: "Local chat unavailable" }));
        };
        const host = request.headers.host;
        if (
          !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(request.socket.remoteAddress || "") ||
          !host ||
          !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
          request.headers.origin !== "http://" + host
        )
          return fail(403);
        if (request.method !== "POST") return fail(405);
        if (!model) return fail(503);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 45000);
        response.on("close", () => controller.abort());
        try {
          let input = "";
          for await (const chunk of request) {
            input += chunk;
            if (Buffer.byteLength(input) > 16384) return fail(413);
          }
          let body: unknown;
          try {
            body = JSON.parse(input);
          } catch {
            return fail(400);
          }
          const question = parseQuestion(body);
          if (!question) return fail(400);
          const result = await fetch("http://127.0.0.1:11434/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model,
              stream: false,
              keep_alive: "15m",
              options: { temperature: 0.2, num_ctx: 4096, num_predict: 100 },
              messages: [
                { role: "system", content: assistantPrompt },
                ...question.conversationHistory,
                { role: "user", content: question.message },
              ],
            }),
            signal: controller.signal,
          });
          if (!result.ok) return fail(503);
          const data = (await result.json()) as {
            message?: { content?: string };
          };
          const reply = data.message?.content?.trim();
          if (!reply) return fail(503);
          response.end(JSON.stringify({ reply }));
        } catch {
          if (!response.destroyed) fail(503);
        } finally {
          clearTimeout(timer);
        }
      });
    },
  };
}
