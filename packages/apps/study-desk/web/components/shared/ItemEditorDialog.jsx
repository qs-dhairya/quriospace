"use client";
import { useEffect, useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
export default function ItemEditorDialog() {
  const { editor, closeEditor, saveEditor, workspace } = useWorkspace();
  const [form, setForm] = useState({}), [saving, setSaving] = useState(false), [error, setError] = useState("");
  useEffect(() => { if (editor) { setForm(editor.form); setError(""); setSaving(false); } }, [editor]);
  if (!editor) return null;
  const { kind, id } = editor, card = kind === "flashcards", collection = kind === "collections";
  const field = (key, value) => setForm(current => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault(); if (saving) return;
    setSaving(true); setError("");
    try { await saveEditor(form); }
    catch (cause) { setError(cause.message || "Your changes could not be saved. Please try again."); setSaving(false); }
  }
  const label = collection ? "study space" : card ? "flashcard" : "schoolwork";
  return <div className="overlay" role="presentation" onMouseDown={event => {
    if (event.target === event.currentTarget && !saving) closeEditor();
  }}><form className="panel editor-panel" role="dialog" aria-modal="true" aria-labelledby="editor-title" onSubmit={submit}>
    <div className="dialog-heading"><div><p className="eyebrow">{id ? "MAKE AN UPDATE" : "ADD SOMETHING NEW"}</p>
      <h2 id="editor-title">{id ? "Edit" : "Create"} {label}</h2></div>
      <button type="button" aria-label="Close editor" onClick={closeEditor} disabled={saving}>×</button></div>
    {card ? <><label>Question<input required maxLength={200} value={form.front || ""} onChange={event => field("front", event.target.value)} /></label>
      <label>Answer<textarea required maxLength={1000} value={form.back || ""} onChange={event => field("back", event.target.value)} /></label></>
      : <label>{collection ? "Name" : "Title"}<input required maxLength={120} value={form.title || ""} onChange={event => field("title", event.target.value)} /></label>}
    {!collection && <label>Study space<select value={form.collection_id || ""} onChange={event => field("collection_id", event.target.value)}>
      <option value="">Unfiled</option>{workspace.collections.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
    {kind === "tasks" && <><label>Subject<input maxLength={120} value={form.subject || ""} onChange={event => field("subject", event.target.value)} /></label>
      <label>Due date<input type="date" value={form.due || ""} onChange={event => field("due", event.target.value)} /></label>
      <label>Notes<textarea maxLength={4000} value={form.note || ""} onChange={event => field("note", event.target.value)} /></label></>}
    {error && <p className="inline-error" role="alert">{error}</p>}
    {saving && <div className="processing-state" role="status"><span className="spinner" />Saving your {label}…</div>}
    <div className="actions dialog-actions"><button className="primary" type="submit" disabled={saving}>{saving ? "Saving…" : id ? "Save changes" : "Create " + label}</button>
      <button type="button" onClick={closeEditor} disabled={saving}>Cancel</button></div>
  </form></div>;
}
