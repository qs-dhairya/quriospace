import { json, readJson, isSameOrigin } from "../lib/http.mjs";
import { authenticatedUser } from "../services/identity.mjs";
import { generateStudyDraft } from "../services/ai-drafts.mjs";
const MODES = new Set(["plan", "cards", "breakdown"]);
export async function handleAiDraft(request, env, url) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!isSameOrigin(request, url)) return json({ error: "Invalid origin" }, 403);
  const auth = await authenticatedUser(request, env);
  if (auth.response) return auth.response;
  if (auth.user.isAnonymous !== false) return json({ error: "AI requires a registered account" }, 403);
  try {
    const { mode, topic } = await readJson(request);
    if (!MODES.has(mode) || typeof topic !== "string" || !topic.trim() || topic.length > 2000) return json({ error: "Invalid topic or tool" }, 400);
    return json({ result: await generateStudyDraft(env, mode, topic) });
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError || error instanceof RangeError) return json({ error: "Invalid request" }, 400);
    return json({ error: "AI draft unavailable or unusable. Try again." }, 503);
  }
}
