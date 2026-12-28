import { json } from "./lib/http.mjs";
import { handleHealth } from "./routes/health.mjs";
import { handleIdentity } from "./routes/identity.mjs";
import { handleWorkspace } from "./routes/workspace.mjs";
import { handleFocus } from "./routes/focus.mjs";
import { handleAiDraft } from "./routes/ai.mjs";
const routes = new Map([
  ["/api/focus", handleFocus], ["/api/identity/session", handleIdentity], ["/api/workspace", handleWorkspace], ["/api/ai/generate", handleAiDraft]
]);
export function createWorker() {
  return { async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return handleHealth(request, env);
    const route = routes.get(url.pathname);
    if (route) {
      try { return await route(request, env, url); }
      catch { return json({ error: "Service temporarily unavailable." }, 503); }
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "Not found" }, 404);
    if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "Method not allowed" }, 405);
    if (url.pathname === "/") return env.ASSETS.fetch(new Request(new URL("/index.html", url), { method: request.method, headers: request.headers }));
    return env.ASSETS.fetch(request);
  } };
}
