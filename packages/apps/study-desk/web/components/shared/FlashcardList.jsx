"use client";
import { useWorkspace } from "../../lib/workspace-context";
export default function FlashcardList({ cards }) {
  const { workspace, openEditor, deleteItem } = useWorkspace();
  if (!cards.length) return <p className="empty">No flashcards yet.</p>;
  return <div className="list">{cards.map(card => <article className="item" key={card.id}>
    <div className="grow"><strong>{card.front}</strong><small>{workspace.collections.find(item => item.id === card.collection_id)?.title || "Unfiled"}</small>
      <details><summary>Reveal answer</summary><p>{card.back}</p></details></div>
    <button onClick={() => openEditor("flashcards", card)}>Edit</button><button onClick={() => deleteItem("flashcards", card.id)}>Delete</button>
  </article>)}</div>;
}
