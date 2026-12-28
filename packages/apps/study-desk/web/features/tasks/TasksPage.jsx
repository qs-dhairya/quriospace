"use client";
import { useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import { useRouteId } from "../../lib/use-route-id";
import TaskList from "../../components/shared/TaskList";
import InlineItemEditor from "../../components/shared/InlineItemEditor";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function TasksPage() {
  const { workspace, openEditor, deleteItem, toggleTask } = useWorkspace();
  const selectedId = useRouteId();
  const [aiMode, setAiMode] = useState("");
  const creating = selectedId === "new";
  const task = creating ? { title: "", subject: "", due: "", note: "", collection_id: typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("space") || "" } : workspace.tasks.find(item => item.id === selectedId);
  const collection = workspace.collections.find(item => item.id === task?.collection_id);
  if (selectedId && !task) return <section className="detail-page"><h1>Task not found</h1><p>This item may have been removed.</p><a className="button-link" href="/tasks/">Back to my work</a></section>;
  return <>{!task ? <>
    <div className="heading page-intro-row"><div><p className="eyebrow">YOUR NEXT STEPS</p><h1>My work</h1><p className="page-lede">Gather everything here. Then decide what to tackle first.</p></div>
      <button className="primary" onClick={() => openEditor("tasks")}>＋ Add task</button></div>
    <TaskList tasks={workspace.tasks} />
  </> : <section className="detail-page">
    
    <div className="detail-heading"><div><p className="eyebrow">TASK</p><h1 className="resource-title">{creating ? "New task" : task.title}</h1><p className="page-lede">{collection?.title || "Unfiled"}{task.subject && " · " + task.subject}{task.due && " · Due " + task.due}</p></div>
      <div className="actions"><span className={task.done ? "state-pill complete" : "state-pill"}>{task.done ? "Completed" : "In progress"}</span>{!creating && <button className="danger-action" onClick={async () => { if (await deleteItem("tasks", task.id)) window.location.assign("/tasks/"); }}>Delete</button>}</div></div>
    <InlineItemEditor key={task.id || "new"} kind="tasks" item={task} />
    {!creating && <div className="actions detail-actions"><button onClick={() => toggleTask(task)}>{task.done ? "Mark as to do" : "Mark complete"}</button>
      <button onClick={() => setAiMode("breakdown")}>Break into steps</button>
      </div>}
    {aiMode && <AIDraftPanel mode={aiMode} task={task} onClose={() => setAiMode("")} />}
  </section>}</>;
}
