import { json, readJson, isSameOrigin } from "../lib/http.mjs";
import { authenticatedUser } from "../services/identity.mjs";
import { workspaceStore } from "../repositories/workspace-repository.mjs";
export async function handleFocus(request, env, url) {
  if (!["GET", "POST"].includes(request.method)) return json({ error: "Method not allowed" }, 405);
  if (request.method === "POST" && !isSameOrigin(request, url)) return json({ error: "Invalid origin" }, 403);
  const auth = await authenticatedUser(request, env);
  if (auth.response) return auth.response;
  let action = "get";
  if (request.method === "POST") {
    try { action = (await readJson(request)).action; }
    catch { return json({ error: "Invalid request" }, 400); }
    if (!["start", "pause", "reset"].includes(action)) return json({ error: "Invalid action" }, 400);
  }
  try { return json({ session: await workspaceStore(env).focus(auth.user.id, action) }); }
  catch { return json({ error: "Focus session unavailable. Try again." }, 503); }
}
