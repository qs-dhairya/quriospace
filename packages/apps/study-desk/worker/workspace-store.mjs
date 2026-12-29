// Server-only adapter: all writes execute in one database transaction.
export class WorkspaceStorageError extends Error {
  constructor(kind, status = null, code = null) {
    super("Workspace storage unavailable");
    this.name = "WorkspaceStorageError";
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}
export function workspaceStore(env, transport = fetch) {
  const base = env.SUPABASE_URL?.replace(/\/$/, ""), key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new WorkspaceStorageError("configuration");
  async function rpc(name, args) {
    let response;
    try {
      response = await transport(`${base}/rest/v1/rpc/${name}`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json",
          "Content-Profile": "study_desk", "Accept-Profile": "study_desk" },
        body: JSON.stringify(args)
      });
    } catch {
      throw new WorkspaceStorageError("transport");
    }
    if (!response.ok) {
      // Do not log response messages, request bodies, tokens or user identifiers.
      const body = await response.json().catch(() => null);
      const code = typeof body?.code === "string" && /^[A-Z0-9]{5,12}$/.test(body.code) ? body.code : null;
      throw new WorkspaceStorageError("rpc", response.status, code);
    }
    try { return await response.json(); }
    catch { throw new WorkspaceStorageError("response", response.status); }
  }
  return {
    load: userId => rpc("load_workspace_versioned", { p_user_id: userId }),
    save: (userId, workspace, revision) => rpc("save_workspace_versioned", { p_user_id: userId, p_workspace: workspace, p_revision: revision }),
    focus: (userId, action, seconds = 1200) => rpc("focus_session_timed", { p_user_id: userId, p_action: action, p_seconds: seconds })
  };
}
