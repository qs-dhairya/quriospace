import { handleIdentitySession } from "../services/identity.mjs";
import { json } from "../lib/http.mjs";
export function handleIdentity(request, env) {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  return handleIdentitySession(request, env);
}
