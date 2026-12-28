"use client";
import { useWorkspace } from "../../lib/workspace-context";
export default function FlashcardList({ cards }) {
  const { workspace, openEditor, deleteItem } = useWorkspace();
  if (!cards.length) return <div className="empty-state"><strong>No flashcards here yet.</strong><p>Capture one useful question and its answer.</p></div>;
  return <div className="list resource-list">{cards.map(card => <article className="item resource-row flashcard-row" key={card.id}>
    <div className="grow"><span className="eyebrow">QUESTION</span><a className="link resource-link" href={"/flashcards/?id=" + encodeURIComponent(card.id)}>{card.front}</a>
      <small>{workspace.collections.find(item => item.id === card.collection_id)?.title || "Unfiled"}</small></div>
    <div className="resource-row-actions"><a className="button-link subtle-link" href={"/flashcards/?id=" + encodeURIComponent(card.id)}>Open</a>
      <a className="button-link" href={"/flashcards/?id=" + encodeURIComponent(card.id)}>Edit</a><button onClick={() => deleteItem("flashcards", card.id).catch(() => undefined)}>Delete</button></div>
  </article>)}</div>;
}
