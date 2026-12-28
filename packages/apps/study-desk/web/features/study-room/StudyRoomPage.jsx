"use client";
import { useFocusTimer } from "../../lib/use-focus-timer";
import { useWorkspace } from "../../lib/workspace-context";
import TaskList from "../../components/shared/TaskList";
export default function StudyRoomPage() {
  const { seconds, running, toggle, reset } = useFocusTimer();
  const { workspace } = useWorkspace();
  return <><div className="heading"><div><p className="eyebrow">FOCUSED STUDY TIME</p><h1>Study room</h1></div></div>
    <section className="hero"><p className="eyebrow">FOCUS TIMER</p>
      <div className="timer" role="timer" aria-live="off">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</div>
      <button className="primary" onClick={toggle}>{running ? "Pause" : "Start"}</button> <button onClick={reset}>Reset</button>
    </section><h2>Choose a task</h2><TaskList tasks={workspace.tasks.filter(task => !task.done)} />
    <p className="caption">Timer activity is local to this page; durable study-session history is not connected yet.</p></>;
}
