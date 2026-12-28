"use client";
import { useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import { useRouteId } from "../../lib/use-route-id";
import FlashcardList from "../../components/shared/FlashcardList";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function FlashcardsPage() {
  const { workspace, openEditor, deleteItem } = useWorkspace();
  const selectedId = useRouteId();
  const [generate, setGenerate] = useState(false), [revealed, setRevealed] = useState(false);
  const card = workspace.flashcards.find(item => item.id === selectedId);
  const collection = workspace.collections.find(item => item.id === card?.collection_id);
  if (selectedId && !card) return <section className="detail-page"><nav className="breadcrumbs"><a href="/flashcards/">Flashcards</a><span>›</span><span>Not found</span></nav><h1>Flashcard not found</h1><p>This card may have been removed.</p><a className="button-link" href="/flashcards/">Back to flashcards</a></section>;
  return <>{!card ? <>
    <div className="heading page-intro-row"><div><p className="eyebrow">PRACTISE ACTIVE RECALL</p><h1>Flashcards</h1><p className="page-lede">Small questions, useful answers. Review a card whenever you have a moment.</p></div>
      <button className="primary" onClick={() => openEditor("flashcards")}>＋ New flashcard</button></div>
    <div className="actions"><button onClick={() => setGenerate(true)}>✧ Generate cards</button></div>
    <FlashcardList cards={workspace.flashcards} />
    {generate && <AIDraftPanel mode="cards" onClose={() => setGenerate(false)} />}
  </> : <section className="detail-page flashcard-detail">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Overview</a><span>›</span><a href="/flashcards/">Flashcards</a>{collection && <><span>›</span><a href={"/collections/?id=" + encodeURIComponent(collection.id)}>{collection.title}</a></>}<span>›</span><span aria-current="page">Card</span></nav>
    <div className="detail-heading"><div><p className="eyebrow">FLASHCARD</p><h1>Remember one thing at a time.</h1><p className="page-lede">{collection?.title || "Unfiled"}</p></div></div>
    <article className="flashcard-study-card"><span className="eyebrow">{revealed ? "ANSWER" : "QUESTION"}</span>
      <div className="flashcard-study-text">{revealed ? card.back : card.front}</div>
      <button className="primary" onClick={() => setRevealed(value => !value)}>{revealed ? "Show question" : "Reveal answer"}</button></article>
    <div className="actions detail-actions"><button onClick={() => openEditor("flashcards", card)}>Edit card</button>
      <button onClick={async () => { if (await deleteItem("flashcards", card.id)) window.location.assign("/flashcards/"); }}>Delete card</button>
      <a className="button-link subtle-link" href="/flashcards/">All flashcards</a></div>
  </section>}</>;
}
