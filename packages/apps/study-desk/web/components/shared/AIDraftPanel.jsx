"use client";
import { useState, useEffect, useRef } from "react";
import { useAiDraft } from "../../lib/use-ai-draft";
import { useWorkspace } from "../../lib/workspace-context";
export default function AIDraftPanel({ mode, task, collectionId, onClose }) {
  const { user, updateWorkspace, setNotice } = useWorkspace();
  const panel = useRef(null), acceptedDraft = useRef(null);
  useEffect(() => { panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, []);
  const initialTopic = mode === "breakdown" && task ? task.title + "\n" + (task.note || "") : "";
  const { topic, setTopic, draft, busy, error, generate } = useAiDraft(mode, initialTopic);
  const [accepting, setAccepting] = useState(false), [acceptError, setAcceptError] = useState("");
  const cards = mode === "cards";
  async function accept() {
    if (!draft || accepting) return;
    setAccepting(true); setAcceptError("");
    const key = cards ? "flashcards" : "tasks";
    if (acceptedDraft.current?.draft !== draft) acceptedDraft.current = { draft, items: draft.items.map(item => ({ ...item, id: crypto.randomUUID(),
      collection_id: collectionId || task?.collection_id || "", ...(cards ? {} : { done: false }) })) };
    const items = acceptedDraft.current.items;
    try {
      await updateWorkspace(current => ({ ...current, [key]: [...items, ...current[key].filter(existing => !items.some(item => item.id === existing.id))] }));
      setNotice(cards ? "Flashcards added to your workspace." : "Study steps added to your work.");
      onClose();
    } catch (cause) { setAcceptError(cause.message || "The draft could not be saved. Please retry."); }
    finally { setAccepting(false); }
  }
  return <section ref={panel} className="panel ai ai-draft-panel" tabIndex={-1}>
    <div className="section-heading"><div><p className="eyebrow">A LITTLE HELP FROM AI</p>
      <h2>{cards ? "Make a set of flashcards" : mode === "breakdown" ? "Break the work into steps" : "Draft a study plan"}</h2></div>
      <button type="button" aria-label="Close AI panel" onClick={onClose} disabled={busy || accepting}>×</button></div>
    <p>Start with your own topic. Review every suggestion before adding it to your workspace.</p>
    {!user || user.isAnonymous !== false ? <p className="empty">Sign in with a registered account to use AI drafting.</p> : <>
      <form className="ai-draft-form" onSubmit={generate}><label>Topic or task<textarea required maxLength={2000} value={topic}
        onChange={event => setTopic(event.target.value)} placeholder="What would you like help studying?" /></label>
        <div className="actions ai-draft-actions"><button className="primary" type="submit" disabled={busy || accepting}>{busy ? "Generating your draft…" : "Generate draft"}</button><button type="button" onClick={onClose} disabled={busy || accepting}>Close</button></div></form>
      {busy && <div className="processing-state" role="status"><span className="spinner" />Putting together a useful starting point…</div>}
      {error && <p className="inline-error" role="alert">{error}</p>}
      {draft && <div className="draft-review"><div><p className="eyebrow">YOUR DRAFT</p><h3>{draft.title}</h3><p className="page-lede">Take a look and make changes before adding it.</p></div>
        <div className={cards ? "draft-items draft-cards" : "draft-items"}>{draft.items.map((item, index) => <article className="draft-card" key={index}>
          <span className="draft-number">{String(index + 1).padStart(2, "0")}</span>
          <div>{cards ? <><span className="eyebrow">QUESTION</span><h4>{item.front}</h4><span className="eyebrow">ANSWER</span><p>{item.back}</p></> :
            <><h4>{item.title}</h4><p>{item.note}</p></>}</div>
        </article>)}</div>
        {acceptError && <p className="inline-error" role="alert">{acceptError}</p>}
        <button className="primary" onClick={accept} disabled={accepting || busy}>{accepting ? "Saving draft…" : "Add reviewed draft"}</button>
      </div>}
    </>}
    {(!user || user.isAnonymous !== false) && <div className="actions"><button type="button" onClick={onClose} disabled={busy || accepting}>Close</button></div>}
  </section>;
}
