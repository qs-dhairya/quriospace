import { json, readJson, isSameOrigin } from "../lib/http.mjs";
import { authenticatedUser } from "../services/identity.mjs";
import { workspaceStore } from "../workspace-store.mjs";
export async function handleFocus(request, env, url) {
  if (!["GET", "POST"].includes(request.method)) return json({ error: "Method not allowed" }, 405);
  if (request.method === "POST" && !isSameOrigin(request, url)) return json({ error: "Invalid origin" }, 403);
  const auth = await authenticatedUser(request, env);
  if (auth.response) return auth.response;
  let action = "get", seconds = 1200;
  if (request.method === "POST") {
    try { const input = await readJson(request); action = input.action; seconds = input.seconds ?? 1200; }
    catch { return json({ error: "Invalid request" }, 400); }
    if (![300, 600, 1200, 1500, 1800, 2700, 3600].includes(seconds)) return json({ error: "Invalid duration" }, 400);
    if (!["start", "pause", "reset"].includes(action)) return json({ error: "Invalid action" }, 400);
  }
  try { return json({ session: await workspaceStore(env).focus(auth.user.id, action, seconds) }); }
  catch { return json({ error: "Focus session unavailable. Try again." }, 503); }
}
