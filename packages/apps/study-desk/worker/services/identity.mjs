import { createIdentitySessionHandler } from "@creator-workspace/capability-identity";
import { json } from "../lib/http.mjs";
const sessionHandler = createIdentitySessionHandler();
export const handleIdentitySession = (request, env) => sessionHandler(request, env);
export async function authenticatedUser(request, env) {
  const sessionRequest = new Request(request.url, { headers: { cookie: request.headers.get("cookie") || "" } });
  const response = await sessionHandler(sessionRequest, env);
  if (!response.ok) return { response: json({ error: "Account unavailable" }, 503) };
  const payload = await response.json();
  if (!payload.user?.id) return { response: json({ error: "Sign in to continue" }, 401) };
  return { user: payload.user };
}
