import { json, readJson, isSameOrigin } from "../lib/http.mjs";
import { isWorkspaceSnapshot } from "../domain/workspace-schema.mjs";
import { authenticatedUser } from "../services/identity.mjs";
import { workspaceStore } from "../workspace-store.mjs";
import { WorkspaceStorageError } from "../workspace-store.mjs";
export async function handleWorkspace(request, env, url) {
  if (request.method !== "GET" && request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.method === "POST" && !isSameOrigin(request, url)) return json({ error: "Invalid origin" }, 403);
  const auth = await authenticatedUser(request, env);
  if (auth.response) return auth.response;
  try {
    const store = workspaceStore(env);
    if (request.method === "GET") return json(await store.load(auth.user.id));
    const { workspace, revision } = await readJson(request);
    if (!Number.isSafeInteger(revision) || revision < 0) return json({ error: "Invalid workspace revision" }, 400);
    if (!isWorkspaceSnapshot(workspace)) return json({ error: "Invalid workspace" }, 400);
    const nextRevision = await store.save(auth.user.id, workspace, revision);
    return json({ ok: true, revision: nextRevision });
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError || error instanceof RangeError) return json({ error: "Invalid request" }, 400);
    if (error instanceof WorkspaceStorageError && error.code === "PT409") return json({ error: "Workspace changed in another session. Your unsaved changes are still here; export them before reloading." }, 409);
    if (error instanceof WorkspaceStorageError) {
      console.error("workspace.storage.failed", { method: request.method, kind: error.kind, status: error.status, code: error.code });
    } else {
      console.error("workspace.unexpected_failure", { method: request.method });
    }
    return json({ error: "Workspace service unavailable. Try again." }, 503);
  }
}
