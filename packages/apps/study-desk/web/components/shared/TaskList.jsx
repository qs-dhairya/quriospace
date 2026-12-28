"use client";
import { useWorkspace } from "../../lib/workspace-context";
export default function TaskList({ tasks, onSelect }) {
  const { workspace, toggleTask, openEditor, deleteItem } = useWorkspace();
  if (!tasks.length) return <p className="empty">No schoolwork yet.</p>;
  return <div className="list">{tasks.map(task => <article className="item" key={task.id}>
    <input type="checkbox" aria-label={"Complete " + task.title} checked={!!task.done} onChange={() => toggleTask(task)} />
    <div className="grow"><button className={"link " + (task.done ? "done" : "")}
      onClick={() => onSelect ? onSelect(task) : openEditor("tasks", task)}>{task.title}</button>
      <small>{workspace.collections.find(item => item.id === task.collection_id)?.title || "Unfiled"}{task.due && " · " + task.due}{task.subject && " · " + task.subject}</small>
      {task.note && <p>{task.note}</p>}</div>
    <button onClick={() => openEditor("tasks", task)}>Edit</button><button onClick={() => deleteItem("tasks", task.id)}>Delete</button>
  </article>)}</div>;
}
