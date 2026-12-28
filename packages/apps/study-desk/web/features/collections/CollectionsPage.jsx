"use client";
import { useMemo, useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import { useRouteId } from "../../lib/use-route-id";
import TaskList from "../../components/shared/TaskList";
import FlashcardList from "../../components/shared/FlashcardList";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function CollectionsPage() {
  const { workspace, openEditor, deleteItem } = useWorkspace();
  const selectedId = useRouteId();
  const [aiMode, setAiMode] = useState("");
  const selected = workspace.collections.find(item => item.id === selectedId);
  const tasks = useMemo(() => workspace.tasks.filter(item => item.collection_id === selectedId), [workspace.tasks, selectedId]);
  const cards = useMemo(() => workspace.flashcards.filter(item => item.collection_id === selectedId), [workspace.flashcards, selectedId]);
  if (selectedId && !selected) return <section className="detail-page"><nav className="breadcrumbs"><a href="/collections/">Study spaces</a><span>›</span><span>Not found</span></nav><h1>Study space not found</h1><p>This space may have been removed.</p><a className="button-link" href="/collections/">Back to study spaces</a></section>;
  return <>{!selected ? <>
    <div className="heading page-intro-row"><div><p className="eyebrow">A PLACE FOR EACH SUBJECT</p><h1>Study spaces</h1><p className="page-lede">Keep related schoolwork and flashcards together, one subject or project at a time.</p></div>
      <button className="primary" onClick={() => openEditor("collections")}>＋ New study space</button></div>
    <div className="tiles">{workspace.collections.map(item => <article className="tile resource-tile" key={item.id}>
      <div className="resource-tile-icon">▦</div><h2><a href={"/collections/?id=" + encodeURIComponent(item.id)}>{item.title}</a></h2>
      <small>{workspace.tasks.filter(task => task.collection_id === item.id).length} pieces of work · {workspace.flashcards.filter(card => card.collection_id === item.id).length} flashcards</small>
      <div className="actions"><a className="button-link subtle-link" href={"/collections/?id=" + encodeURIComponent(item.id)}>Open space →</a>
        <button onClick={() => openEditor("collections", item)}>Rename</button><button onClick={() => deleteItem("collections", item.id).catch(() => undefined)}>Delete</button></div>
    </article>)}</div>
    {!workspace.collections.length && <div className="empty-state"><strong>Make room for a subject.</strong><p>Create a study space to keep related work and revision together.</p></div>}
  </> : <section className="detail-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Overview</a><span>›</span><a href="/collections/">Study spaces</a><span>›</span><span aria-current="page">{selected.title}</span></nav>
    <div className="detail-heading"><div><p className="eyebrow">STUDY SPACE</p><h1>{selected.title}</h1><p className="page-lede">A calm place to keep this subject’s work and revision together.</p></div>
      <div className="actions"><button onClick={() => openEditor("collections", selected)}>Rename</button><button className="danger-action" onClick={async () => { if (await deleteItem("collections", selectedId)) window.location.assign("/collections/"); }}>Delete</button></div></div>
    <section className="detail-section"><div className="section-heading"><div><p className="eyebrow">ASSIGNMENTS & TASKS</p><h2>My work</h2></div>
      <button className="primary" onClick={() => openEditor("tasks", null, { collection_id: selectedId })}>＋ Add schoolwork</button></div>
      <TaskList tasks={tasks} /></section>
    <section className="detail-section"><div className="section-heading"><div><p className="eyebrow">ACTIVE RECALL</p><h2>Flashcards</h2></div>
      <div className="actions"><button onClick={() => openEditor("flashcards", null, { collection_id: selectedId })}>＋ Add card</button><button onClick={() => setAiMode("cards")}>Generate cards</button></div></div>
      <FlashcardList cards={cards} /></section>
    {aiMode && <AIDraftPanel mode={aiMode} collectionId={selectedId} onClose={() => setAiMode("")} />}
  </section>}</>;
}
