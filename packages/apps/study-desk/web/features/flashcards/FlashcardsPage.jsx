"use client";
import { useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import { useRouteId } from "../../lib/use-route-id";
import FlashcardList from "../../components/shared/FlashcardList";
import InlineItemEditor from "../../components/shared/InlineItemEditor";
import FlashcardRunner from "../../components/shared/FlashcardRunner";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function FlashcardsPage() {
  const { workspace, openEditor, deleteItem } = useWorkspace();
  const selectedId = useRouteId();
  const [generate, setGenerate] = useState(false), [runner, setRunner] = useState(false);
  const creating = selectedId === "new";
  const card = creating ? { front: "", back: "", collection_id: typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("space") || "" } : workspace.flashcards.find(item => item.id === selectedId);
  const collection = workspace.collections.find(item => item.id === card?.collection_id);
  if (selectedId && !card) return <section className="detail-page"><h1>Flashcard not found</h1><p>This card may have been removed.</p><a className="button-link" href="/flashcards/">Back to flashcards</a></section>;
  return <>{!card ? <>
    <div className="heading page-intro-row"><div><p className="eyebrow">PRACTISE ACTIVE RECALL</p><h1>Flashcards</h1><p className="page-lede">Small questions, useful answers. Review a card whenever you have a moment.</p></div>
      <button className="primary" onClick={() => openEditor("flashcards")}>＋ New flashcard</button></div>
    <div className="actions"><button onClick={() => setGenerate(true)}>✧ Generate cards</button><button disabled={!workspace.flashcards.length} onClick={() => setRunner(true)}>Start practice session</button></div>
    {runner && <FlashcardRunner cards={workspace.flashcards} onClose={() => setRunner(false)} />}
    <FlashcardList cards={workspace.flashcards} />
    {generate && <AIDraftPanel mode="cards" onClose={() => setGenerate(false)} />}
  </> : <section className="detail-page flashcard-detail">
    
    <div className="detail-heading"><div><p className="eyebrow">FLASHCARD</p><h1 className="resource-title">{creating ? "New flashcard" : card.front}</h1><p className="page-lede">{collection?.title || "Unfiled"}</p></div>{!creating && <div className="actions"><button className="danger-action" onClick={async () => { if (await deleteItem("flashcards", card.id)) window.location.assign("/flashcards/"); }}>Delete</button></div>}</div>
    <InlineItemEditor key={card.id || "new"} kind="flashcards" item={card} />
    <div className="actions detail-actions">

      <a className="button-link subtle-link" href="/flashcards/">All flashcards</a></div>
  </section>}</>;
}
