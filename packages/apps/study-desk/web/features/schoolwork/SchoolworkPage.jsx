"use client";
import { useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import TaskList from "../../components/shared/TaskList";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function SchoolworkPage() {
  const { workspace, openEditor, deleteItem, toggleTask } = useWorkspace();
  const [selectedId, setSelectedId] = useState(""), [aiMode, setAiMode] = useState("");
  const task = workspace.tasks.find(item => item.id === selectedId);
  const collection = workspace.collections.find(item => item.id === task?.collection_id);
  return <><div className="heading"><div><p className="eyebrow">YOUR LEARNING TASKS</p><h1>{task?.title || "Schoolwork"}</h1></div>
    {task ? <button onClick={() => setSelectedId("")}>All schoolwork</button> : <button className="primary" onClick={() => openEditor("tasks")}>＋ Schoolwork</button>}</div>
    {!task ? <TaskList tasks={workspace.tasks} onSelect={item => setSelectedId(item.id)} /> : <section className="panel">
      <p>{collection?.title || "Unfiled"}{task.due && " · " + task.due}</p><p>{task.subject}</p><p className="notes">{task.note}</p>
      <div className="actions"><button onClick={() => toggleTask(task)}>{task.done ? "Mark open" : "Mark complete"}</button>
        <button onClick={() => openEditor("tasks", task)}>Edit</button><button onClick={() => setAiMode("breakdown")}>Break down task</button>
        <button onClick={() => { deleteItem("tasks", task.id); setSelectedId(""); }}>Delete</button></div>
    </section>}
    {aiMode && <AIDraftPanel mode={aiMode} task={task} onClose={() => setAiMode("")} />}
  </>;
}
