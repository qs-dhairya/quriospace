"use client";
import { useAiDraft } from "../../lib/use-ai-draft";
import { useWorkspace } from "../../lib/workspace-context";
export default function AIDraftPanel({ mode, task, collectionId, onClose }) {
  const { user, updateWorkspace, setNotice } = useWorkspace();
  const { topic, setTopic, draft, busy, error, generate } = useAiDraft(mode);
  const cards = mode === "cards";
  function accept() {
    const key = cards ? "flashcards" : "tasks";
    const items = draft.items.map(item => ({ ...item, id: crypto.randomUUID(),
      collection_id: collectionId || task?.collection_id || "", ...(cards ? {} : { done: false }) }));
    updateWorkspace(current => ({ ...current, [key]: [...items, ...current[key]] }));
    setNotice("Draft added to your workspace."); onClose();
  }
  return <section className="panel ai"><h2>{cards ? "Generate flashcards" : mode === "breakdown" ? "Break down task" : "Draft study plan"}</h2>
    <p>Review the draft before adding it. Registered accounts are required.</p>
    {!user || user.isAnonymous !== false ? <p className="empty">Sign in with a registered account to use AI drafting.</p> : <>
      <form onSubmit={generate}><label>Topic or task<textarea required maxLength={2000}
        value={topic || (mode === "breakdown" && task ? task.title + "\n" + (task.note || "") : "")}
        onChange={event => setTopic(event.target.value)} /></label>
        <button className="primary" disabled={busy}>{busy ? "Generating…" : "Generate draft"}</button></form>
      {error && <p role="alert">{error}</p>}
      {draft && <div className="draft"><h3>{draft.title}</h3>{draft.items.map((item, index) =>
        <p key={index}><strong>{item.title || item.front}</strong><br />{item.note || item.back}</p>)}
        <button className="primary" onClick={accept}>Add to workspace</button></div>}
    </>}
    <button onClick={onClose}>Close</button>
  </section>;
}
