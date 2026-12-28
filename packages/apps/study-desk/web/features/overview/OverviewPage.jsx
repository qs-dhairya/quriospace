"use client";
import Link from "next/link";
import { useWorkspace } from "../../lib/workspace-context";
import TaskList from "../../components/shared/TaskList";
export default function OverviewPage() {
  const { workspace, ready, openEditor } = useWorkspace();
  const pending = workspace.tasks.filter(task => !task.done).sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  const spaces = workspace.collections;
  return <>
    <div className="heading page-intro-row"><div><p className="eyebrow">STUDY DESK</p><h1>Make room to learn.</h1>
      <p className="page-lede">A thoughtful place for your subjects, schoolwork and steady progress.</p></div>
      {ready && <button className="primary" onClick={() => openEditor("collections")}>＋ Create a study space</button>}</div>
    <section className="hero"><p className="eyebrow">YOUR NEXT STEP</p><h2>{pending[0]?.title || (spaces.length ? "Choose a small next step." : "Start with a study space.")}</h2>
      <p>{pending[0]?.note || (spaces.length ? "Open a space to add work, make flashcards or begin a focused session." : "Create a space for a subject, course or project. You can keep its work and revision together.")}</p>
      {pending[0] ? <Link className="button-link" href={"/schoolwork/?id=" + encodeURIComponent(pending[0].id)}>Continue with this task →</Link>
        : spaces[0] ? <Link className="button-link" href={"/collections/?id=" + encodeURIComponent(spaces[0].id)}>Open your first space →</Link>
        : <button className="primary" onClick={() => openEditor("collections")}>Create your first space</button>}
    </section>
    <div className="stats"><div><b>{spaces.length}</b>Study spaces</div>
      <div><b>{pending.length}</b>Open tasks</div><div><b>{workspace.flashcards.length}</b>Flashcards</div></div>
    <div className="section-heading"><div><p className="eyebrow">YOUR LEARNING, IN ONE PLACE</p><h2>Study spaces</h2></div>
      {spaces.length > 0 && <Link className="button-link subtle-link" href="/collections/">View all spaces</Link>}</div>
    {spaces.length ? <div className="tiles">{spaces.slice(0,4).map(space => <article className="tile resource-tile" key={space.id}>
      <div className="resource-tile-icon" aria-hidden="true">▦</div>
      <h2><Link href={"/collections/?id=" + encodeURIComponent(space.id)}>{space.title}</Link></h2>
      <small>{workspace.tasks.filter(task => task.collection_id === space.id).length} pieces of work · {workspace.flashcards.filter(card => card.collection_id === space.id).length} flashcards</small>
      <div className="actions"><Link className="button-link subtle-link" href={"/collections/?id=" + encodeURIComponent(space.id)}>Open space →</Link></div>
    </article>)}</div> : <div className="empty-state"><strong>Your first space starts here.</strong><p>Create a space for a subject or project, then add schoolwork, flashcards and study sessions inside it.</p></div>}
    <div className="section-heading overview-work-heading"><div><p className="eyebrow">WHAT'S COMING UP</p><h2>Upcoming work</h2></div>
      {pending.length > 0 && <Link className="button-link subtle-link" href="/schoolwork/">All work</Link>}</div>
    <TaskList tasks={pending.slice(0,5)} />
  </>;
}
