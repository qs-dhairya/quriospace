"use client";
import { useMemo, useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import TaskList from "../../components/shared/TaskList";
import FlashcardList from "../../components/shared/FlashcardList";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function CollectionsPage() {
  const { workspace, openEditor, deleteItem } = useWorkspace();
  const [selectedId, setSelectedId] = useState(""), [aiMode, setAiMode] = useState("");
  const selected = workspace.collections.find(item => item.id === selectedId);
  const tasks = useMemo(() => workspace.tasks.filter(item => !selectedId || item.collection_id === selectedId), [workspace.tasks, selectedId]);
  const cards = useMemo(() => workspace.flashcards.filter(item => !selectedId || item.collection_id === selectedId), [workspace.flashcards, selectedId]);
  return <><div className="heading"><div><p className="eyebrow">ORGANIZE YOUR LEARNING</p><h1>{selected?.title || "Collections"}</h1></div>
    {selected ? <button onClick={() => setSelectedId("")}>All collections</button> : <button className="primary" onClick={() => openEditor("collections")}>＋ Collection</button>}</div>
    {!selected ? <><p>Subjects and projects, together in one place.</p><div className="tiles">{workspace.collections.map(item =>
      <article className="tile" key={item.id}><button className="tilelink" onClick={() => setSelectedId(item.id)}>▦ {item.title} →</button>
        <small>{workspace.tasks.filter(task => task.collection_id === item.id).length} tasks · {workspace.flashcards.filter(card => card.collection_id === item.id).length} cards</small>
        <div className="actions"><button onClick={() => openEditor("collections", item)}>Rename</button><button onClick={() => deleteItem("collections", item.id)}>Delete</button></div>
      </article>)}</div>{!workspace.collections.length && <p className="empty">Create your first collection.</p>}</> :
      <><div className="actions"><button onClick={() => openEditor("collections", selected)}>Rename</button><button onClick={() => deleteItem("collections", selectedId)}>Delete collection</button></div>
        <h2>Schoolwork</h2><div className="actions"><button className="primary" onClick={() => openEditor("tasks", null, { collection_id: selectedId })}>＋ Schoolwork</button>
          <button onClick={() => setAiMode("plan")}>Draft study plan</button><button onClick={() => setAiMode("breakdown")}>Break down schoolwork</button></div>
        <TaskList tasks={tasks} /><h2>Flashcards</h2><div className="actions"><button onClick={() => openEditor("flashcards", null, { collection_id: selectedId })}>＋ Card</button>
          <button onClick={() => setAiMode("cards")}>Generate cards</button></div><FlashcardList cards={cards} /></>}
    {aiMode && <AIDraftPanel mode={aiMode} collectionId={selectedId} onClose={() => setAiMode("")} />}
  </>;
}
