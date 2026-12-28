"use client";
import { useWorkspace } from "../../lib/workspace-context";
export default function TaskList({ tasks }) {
  const { workspace, toggleTask, openEditor, deleteItem } = useWorkspace();
  if (!tasks.length) return <div className="empty-state"><strong>No schoolwork here yet.</strong><p>Add one small next step when you’re ready.</p></div>;
  return <div className="list resource-list">{tasks.map(task => <article className="item resource-row" key={task.id}>
    <input type="checkbox" aria-label={"Complete " + task.title} checked={!!task.done} onChange={() => toggleTask(task)} />
    <div className="grow"><a className={"link resource-link " + (task.done ? "done" : "")}
      href={"/schoolwork/?id=" + encodeURIComponent(task.id)}>{task.title}</a>
      <small>{workspace.collections.find(item => item.id === task.collection_id)?.title || "Unfiled"}{task.due && " · Due " + task.due}{task.subject && " · " + task.subject}</small>
      {task.note && <p>{task.note}</p>}</div>
    <div className="resource-row-actions"><a className="button-link" href={"/schoolwork/?id=" + encodeURIComponent(task.id)}>Edit</a><button onClick={() => deleteItem("tasks", task.id).catch(() => undefined)}>Delete</button></div>
  </article>)}</div>;
}
