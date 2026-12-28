"use client";
import { useEffect, useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
export default function ItemEditorDialog() {
  const { editor, closeEditor, saveEditor, workspace } = useWorkspace();
  const [form, setForm] = useState({});
  useEffect(() => { if (editor) setForm(editor.form); }, [editor]);
  if (!editor) return null;
  const { kind, id } = editor, card = kind === "flashcards", collection = kind === "collections";
  const field = (key, value) => setForm(current => ({ ...current, [key]: value }));
  function submit(event) { event.preventDefault(); saveEditor(form); }
  return <div className="overlay" role="presentation" onMouseDown={event => {
    if (event.target === event.currentTarget) closeEditor();
  }}><form className="panel" role="dialog" aria-modal="true" aria-labelledby="editor-title" onSubmit={submit}>
    <h2 id="editor-title">{id ? "Edit" : "Add"} {card ? "flashcard" : collection ? "collection" : "schoolwork"}</h2>
    {card ? <><label>Question<input required maxLength={200} value={form.front || ""} onChange={event => field("front", event.target.value)} /></label>
      <label>Answer<textarea required maxLength={1000} value={form.back || ""} onChange={event => field("back", event.target.value)} /></label></>
      : <label>Title<input required maxLength={120} value={form.title || ""} onChange={event => field("title", event.target.value)} /></label>}
    {!collection && <label>Collection<select value={form.collection_id || ""} onChange={event => field("collection_id", event.target.value)}>
      <option value="">Unfiled</option>{workspace.collections.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
    {kind === "tasks" && <><label>Subject<input maxLength={120} value={form.subject || ""} onChange={event => field("subject", event.target.value)} /></label>
      <label>Due date<input type="date" value={form.due || ""} onChange={event => field("due", event.target.value)} /></label>
      <label>Notes<textarea maxLength={4000} value={form.note || ""} onChange={event => field("note", event.target.value)} /></label></>}
    <div className="actions"><button className="primary" type="submit">Save</button><button type="button" onClick={closeEditor}>Cancel</button></div>
  </form></div>;
}
