import { json } from "../lib/http.mjs";
export function handleHealth(request, env) {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  return json({ application: env.APP_ID, status: "ok", sourceCommit: env.SOURCE_COMMIT || null });
}
