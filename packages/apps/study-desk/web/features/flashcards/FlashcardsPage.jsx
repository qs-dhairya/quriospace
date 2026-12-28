"use client";
import { useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import FlashcardList from "../../components/shared/FlashcardList";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function FlashcardsPage() {
  const { workspace, openEditor } = useWorkspace();
  const [generate, setGenerate] = useState(false);
  return <><div className="heading"><div><p className="eyebrow">PRACTISE ACTIVE RECALL</p><h1>Flashcards</h1></div>
    <button className="primary" onClick={() => openEditor("flashcards")}>＋ Flashcard</button></div>
    <div className="actions"><button onClick={() => setGenerate(true)}>Generate cards</button></div>
    <FlashcardList cards={workspace.flashcards} />{generate && <AIDraftPanel mode="cards" onClose={() => setGenerate(false)} />}
  </>;
}
