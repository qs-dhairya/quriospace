"use client";
import Link from "next/link";
import { useWorkspace } from "../../lib/workspace-context";
import TaskList from "../../components/shared/TaskList";
export default function OverviewPage() {
  const { workspace, ready, openEditor } = useWorkspace();
  const pending = workspace.tasks.filter(task => !task.done).sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  return <><div className="heading"><div><p className="eyebrow">STUDY DESK</p><h1>Overview</h1></div>
    {ready && <button className="primary" onClick={() => openEditor("tasks")}>＋ Schoolwork</button>}</div>
    <section className="hero"><p className="eyebrow">YOUR NEXT STEP</p><h2>{pending[0]?.title || "Make learning manageable."}</h2>
      <p>{pending[0]?.note || "Organize your subjects and plan your next study session."}</p>
      <Link className="button-link" href={pending[0] ? "/schoolwork/" : "/collections/"}>{pending[0] ? "Open schoolwork" : "Explore collections"} →</Link></section>
    <div className="stats"><div><b>{pending.length}</b>Open tasks</div>
      <div><b>{workspace.tasks.filter(task => task.done).length}</b>Completed</div><div><b>{workspace.collections.length}</b>Collections</div></div>
    <h2>Upcoming schoolwork</h2><TaskList tasks={pending.slice(0, 5)} />
  </>;
}
