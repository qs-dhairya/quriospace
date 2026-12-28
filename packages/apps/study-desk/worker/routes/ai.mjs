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

  let input;
  try { input = await readJson(request); }
  catch (error) {
    const tooLarge = error instanceof RangeError;
    return json({ error: tooLarge ? "The request is too large." : "The request body must be valid JSON." }, tooLarge ? 413 : 400);
  }
  const { mode, topic } = input;
  if (!MODES.has(mode) || typeof topic !== "string" || !topic.trim() || topic.length > 2000) {
    return json({ error: "Choose a supported study action and enter a topic of up to 2,000 characters." }, 400);
  }

  // Provider/configuration/output failures are not malformed browser requests.
  try { return json({ result: await generateStudyDraft(env, mode, topic.trim()) }); }
  catch (error) {
    console.warn("study_desk.ai.failed", {
      name: typeof error?.name === "string" ? error.name : "unknown",
      category: typeof error?.category === "string" ? error.category : "generation",
      retryable: error?.retryable === true
    });
    const category = error?.category;
    const message = category === "disabled" ? "AI drafting is not enabled in this environment." :
      category === "configuration" ? "AI is not configured for this workspace." :
      category === "provider_error" ? "The AI response could not be used. Please try again." :
      "AI drafting is temporarily unavailable. Please try again.";
    return json({ error: message }, 503);
  }
}
