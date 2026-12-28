import { json, readJson, isSameOrigin } from "../lib/http.mjs";
import { isWorkspaceSnapshot } from "../domain/workspace-schema.mjs";
import { authenticatedUser } from "../services/identity.mjs";
import { workspaceStore } from "../repositories/workspace-repository.mjs";
import { WorkspaceStorageError } from "../repositories/workspace-repository.mjs";
export async function handleWorkspace(request, env, url) {
  if (request.method !== "GET" && request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.method === "POST" && !isSameOrigin(request, url)) return json({ error: "Invalid origin" }, 403);
  const auth = await authenticatedUser(request, env);
  if (auth.response) return auth.response;
  try {
    const store = workspaceStore(env);
    if (request.method === "GET") return json({ workspace: await store.load(auth.user.id) });
    const { workspace } = await readJson(request);
    if (!isWorkspaceSnapshot(workspace)) return json({ error: "Invalid workspace" }, 400);
    await store.save(auth.user.id, workspace);
    return json({ ok: true });
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError || error instanceof RangeError) return json({ error: "Invalid request" }, 400);
    if (error instanceof WorkspaceStorageError) {
      console.error("workspace.storage.failed", { method: request.method, kind: error.kind, status: error.status, code: error.code });
    } else {
      console.error("workspace.unexpected_failure", { method: request.method });
    }
    return json({ error: "Workspace service unavailable. Try again." }, 503);
  }
}
