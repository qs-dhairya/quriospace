"use client";
import { useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import { useRouteId } from "../../lib/use-route-id";
import TaskList from "../../components/shared/TaskList";
import AIDraftPanel from "../../components/shared/AIDraftPanel";
export default function SchoolworkPage() {
  const { workspace, openEditor, deleteItem, toggleTask } = useWorkspace();
  const selectedId = useRouteId();
  const [aiMode, setAiMode] = useState("");
  const task = workspace.tasks.find(item => item.id === selectedId);
  const collection = workspace.collections.find(item => item.id === task?.collection_id);
  if (selectedId && !task) return <section className="detail-page"><nav className="breadcrumbs"><a href="/schoolwork/">My work</a><span>›</span><span>Not found</span></nav><h1>Schoolwork not found</h1><p>This item may have been removed.</p><a className="button-link" href="/schoolwork/">Back to my work</a></section>;
  return <>{!task ? <>
    <div className="heading page-intro-row"><div><p className="eyebrow">YOUR NEXT STEPS</p><h1>My work</h1><p className="page-lede">Gather everything here. Then decide what to tackle first.</p></div>
      <button className="primary" onClick={() => openEditor("tasks")}>＋ Add schoolwork</button></div>
    <TaskList tasks={workspace.tasks} />
  </> : <section className="detail-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Overview</a><span>›</span><a href="/schoolwork/">My work</a>{collection && <><span>›</span><a href={"/collections/?id=" + encodeURIComponent(collection.id)}>{collection.title}</a></>}<span>›</span><span aria-current="page">{task.title}</span></nav>
    <div className="detail-heading"><div><p className="eyebrow">SCHOOLWORK</p><h1>{task.title}</h1><p className="page-lede">{collection?.title || "Unfiled"}{task.subject && " · " + task.subject}{task.due && " · Due " + task.due}</p></div>
      <span className={task.done ? "state-pill complete" : "state-pill"}>{task.done ? "Completed" : "In progress"}</span></div>
    {task.note && <article className="detail-content"><h2>Notes</h2><p className="notes">{task.note}</p></article>}
    <div className="actions detail-actions"><button onClick={() => toggleTask(task)}>{task.done ? "Mark as to do" : "Mark complete"}</button>
      <button onClick={() => openEditor("tasks", task)}>Edit schoolwork</button><button onClick={() => setAiMode("breakdown")}>Break into steps</button>
      <button className="danger-action" onClick={async () => { if (await deleteItem("tasks", task.id)) window.location.assign("/schoolwork/"); }}>Delete</button></div>
    {aiMode && <AIDraftPanel mode={aiMode} task={task} onClose={() => setAiMode("")} />}
  </section>}</>;
}
