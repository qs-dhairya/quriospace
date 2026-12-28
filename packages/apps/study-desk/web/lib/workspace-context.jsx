"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { apiGet, apiPost } from "./api";
import { empty, normalize, uid } from "./model";
const Context = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspace, setWorkspace] = useState(empty), [ready, setReady] = useState(false);
  const [user, setUser] = useState(null), [identityHubUrl, setIdentityHubUrl] = useState("");
  const [status, setStatus] = useState("Connecting"), [notice, setNotice] = useState(""), [editor, setEditor] = useState(null);
  const latest = useRef(empty()), queue = useRef(Promise.resolve()), revision = useRef(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [session, configText] = await Promise.all([
          apiGet("/api/identity/session"), fetch("/config.js", { cache: "no-store" }).then(response => response.text())
        ]);
        if (!active) return;
        setUser(session.user || null);
        try { setIdentityHubUrl(JSON.parse(configText.replace(/^export default /, "").replace(/;?\s*$/, "")).identityHubUrl || ""); }
        catch { setIdentityHubUrl(""); }
        if (!session.user) { setStatus("Sign in required"); return; }
        const result = await apiGet("/api/workspace");
        if (!active) return;
        const initial = normalize(result.workspace);
        latest.current = initial; setWorkspace(initial); setReady(true); setStatus("Saved");
      } catch (error) {
        if (active) { setStatus("Unavailable"); setNotice(error.message || "Workspace unavailable. Try again."); }
      }
    })();
    return () => { active = false; };
  }, []);

  const updateWorkspace = useCallback(updater => {
    if (!ready) return;
    const next = typeof updater === "function" ? updater(latest.current) : updater;
    latest.current = next; setWorkspace(next);
    const currentRevision = ++revision.current; setStatus("Saving…");
    queue.current = queue.current.catch(() => {}).then(async () => {
      try {
        await apiPost("/api/workspace", { workspace: next });
        if (currentRevision === revision.current) { setStatus("Saved"); setNotice(""); }
      } catch {
        if (currentRevision === revision.current) { setStatus("Save failed"); setNotice("Your latest changes could not be saved. Retry before leaving this page."); }
      }
    });
  }, [ready]);

  const retrySave = useCallback(() => updateWorkspace(current => ({ ...current })), [updateWorkspace]);
  const openEditor = useCallback((kind, item = null, defaults = {}) => setEditor({
    kind, id: item?.id || "", form: item ? { ...item } :
      { title: "", front: "", back: "", note: "", subject: "", due: "", collection_id: "", ...defaults }
  }), []);
  const closeEditor = useCallback(() => setEditor(null), []);
  const saveEditor = useCallback(form => {
    if (!editor) return;
    const { kind, id } = editor, item = { ...form, id: id || uid() };
    updateWorkspace(current => ({ ...current, [kind]: id
      ? current[kind].map(existing => existing.id === id ? item : existing) : [item, ...current[kind]] }));
    setEditor(null);
  }, [editor, updateWorkspace]);
  const deleteItem = useCallback((kind, id) => {
    if (!window.confirm("Delete this item?")) return;
    updateWorkspace(current => ({ ...current, [kind]: current[kind].filter(item => item.id !== id),
      ...(kind === "collections" ? {
        tasks: current.tasks.map(item => item.collection_id === id ? { ...item, collection_id: "" } : item),
        flashcards: current.flashcards.map(item => item.collection_id === id ? { ...item, collection_id: "" } : item)
      } : {}) }));
  }, [updateWorkspace]);
  const toggleTask = useCallback(task => updateWorkspace(current => ({
    ...current, tasks: current.tasks.map(item => item.id === task.id ? { ...item, done: !item.done } : item)
  })), [updateWorkspace]);
  const signIn = useCallback(() => {
    if (!identityHubUrl) { setNotice("Account configuration unavailable."); return; }
    const target = new URL("/", identityHubUrl);
    target.searchParams.set("mode", user ? "account" : "login");
    target.searchParams.set("returnTo", window.location.href);
    window.location.assign(target.href);
  }, [identityHubUrl, user]);

  const value = useMemo(() => ({ workspace, ready, user, status, notice, editor, setNotice,
    updateWorkspace, retrySave, openEditor, closeEditor, saveEditor, deleteItem, toggleTask, signIn }),
    [workspace, ready, user, status, notice, editor, updateWorkspace, retrySave, openEditor,
      closeEditor, saveEditor, deleteItem, toggleTask, signIn]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return value;
}
