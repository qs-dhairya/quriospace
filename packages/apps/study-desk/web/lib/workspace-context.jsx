"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { apiGet, apiPost } from "./api";
import { empty, normalize, uid } from "./model";
const Context = createContext(null);
import { readAppearance, rememberAppearance } from "./appearance";

export function WorkspaceProvider({ children }) {
  const [workspace, setWorkspace] = useState(empty), [ready, setReady] = useState(false);
  const [user, setUser] = useState(null), [identityHubUrl, setIdentityHubUrl] = useState("");
  const [status, setStatus] = useState("Connecting"), [notice, setNoticeText] = useState(""), [noticeKind, setNoticeKind] = useState("status");
  const [editor, setEditor] = useState(null);
  const serverRevision = useRef(0), conflict = useRef(false);
  const latest = useRef(empty()), queue = useRef(Promise.resolve()), revision = useRef(0), editorId = useRef("");

  const setNotice = useCallback((message, kind = "status") => {
    setNoticeText(message || ""); setNoticeKind(kind);
  }, []);

  useEffect(() => {
    let active = true;
    setWorkspace(current => ({ ...current, ...readAppearance() }));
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
        if (!Number.isSafeInteger(result.revision)) throw new Error("Workspace revision unavailable.");
        serverRevision.current = result.revision;
        rememberAppearance(initial); latest.current = initial; setWorkspace(initial); setReady(true); setStatus("Saved");
      } catch (error) {
        if (active) { setStatus("Unavailable"); setNotice(error.message || "Workspace unavailable. Try again.", "error"); }
      }
    })();
    return () => { active = false; };
  }, [setNotice]);

  const updateWorkspace = useCallback(updater => {
    if (!ready) return Promise.reject(new Error("Your workspace is still loading. Please try again."));
    const next = typeof updater === "function" ? updater(latest.current) : updater;
    latest.current = next; rememberAppearance(next); setWorkspace(next);
    const currentRevision = ++revision.current; setStatus("Saving changes…");
    const pending = queue.current.catch(() => undefined).then(() => {
        if (conflict.current) { const error = new Error("Workspace changed in another session. Export your unsaved changes before reloading."); error.status = 409; throw error; }
        return apiPost("/api/workspace", { workspace: next, revision: serverRevision.current });
      })
      .then(result => {
        serverRevision.current = result.revision;
        if (currentRevision === revision.current) { setStatus("Saved"); setNotice("", "status"); }
      }).catch(error => {
        if (error.status === 409) conflict.current = true;
        if (currentRevision === revision.current) {
          setStatus(conflict.current ? "Conflict" : "Save failed");
          setNotice(error.message || "Your latest changes could not be saved. Retry before leaving this page.", "error");
        }
        throw error;
      });
    queue.current = pending;
    return pending;
  }, [ready, setNotice]);

  const exportUnsaved = useCallback(() => {
    const blob = new Blob([JSON.stringify(latest.current, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = "study-desk-unsaved.json"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);
  const retrySave = useCallback(() => updateWorkspace(current => ({ ...current })).catch(() => undefined), [updateWorkspace]);
  const openEditor = useCallback((kind, item = null, defaults = {}) => { if (!item && (kind === "tasks" || kind === "flashcards")) {
    const route = kind === "tasks" ? "/tasks/" : "/flashcards/";
    window.location.assign(route + "?id=new" + (defaults.collection_id ? "&space=" + encodeURIComponent(defaults.collection_id) : "")); return;
  }
  editorId.current = item?.id || uid(); setEditor({
    kind, id: item?.id || "", form: item ? { ...item } :
      { title: "", front: "", back: "", note: "", subject: "", due: "", collection_id: "", ...defaults }
  }); }, []);
  const closeEditor = useCallback(() => setEditor(null), []);
  const saveEditor = useCallback(async form => {
    if (!editor) return;
    const { kind, id } = editor, item = { ...form, id: editorId.current || id || uid() };
    const next = current => ({ ...current, [kind]: current[kind].some(existing => existing.id === item.id)
      ? current[kind].map(existing => existing.id === item.id ? item : existing) : [item, ...current[kind]] });
    await updateWorkspace(next);
    setEditor(null);
    const route = kind === "collections" ? "/collections/" : kind === "flashcards" ? "/flashcards/" : "/tasks/";
    window.location.assign(route + "?id=" + encodeURIComponent(item.id));
  }, [editor, updateWorkspace]);
  const deleteItem = useCallback(async (kind, id) => {
    if (!window.confirm("Delete this " + (kind === "collections" ? "study space" : "item") + "?")) return false;
    try {
      await updateWorkspace(current => ({ ...current, [kind]: current[kind].filter(item => item.id !== id),
        ...(kind === "collections" ? {
          tasks: current.tasks.map(item => item.collection_id === id ? { ...item, collection_id: "" } : item),
          flashcards: current.flashcards.map(item => item.collection_id === id ? { ...item, collection_id: "" } : item)
        } : {}) }));
      return true;
    } catch { return false; }
  }, [updateWorkspace]);
  const toggleTask = useCallback(task => updateWorkspace(current => ({
    ...current, tasks: current.tasks.map(item => item.id === task.id ? { ...item, done: !item.done } : item)
  })).catch(() => undefined), [updateWorkspace]);
  const signIn = useCallback(() => {
    if (!identityHubUrl) { setNotice("Account configuration unavailable.", "error"); return; }
    const target = new URL("/", identityHubUrl);
    target.searchParams.set("mode", user ? "account" : "login");
    target.searchParams.set("returnTo", window.location.href);
    window.location.assign(target.href);
  }, [identityHubUrl, user, setNotice]);

  const value = useMemo(() => ({ workspace, ready, user, status, notice, noticeKind, editor, setNotice,
    updateWorkspace, retrySave, exportUnsaved, openEditor, closeEditor, saveEditor, deleteItem, toggleTask, signIn }),
    [workspace, ready, user, status, notice, noticeKind, editor, setNotice, updateWorkspace, retrySave,
      openEditor, closeEditor, saveEditor, deleteItem, toggleTask, signIn]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return value;
}
