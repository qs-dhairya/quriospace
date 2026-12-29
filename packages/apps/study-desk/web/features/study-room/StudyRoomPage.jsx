"use client";
import { useFocusTimer } from "../../lib/use-focus-timer";
import { useWorkspace } from "../../lib/workspace-context";
import TaskList from "../../components/shared/TaskList";
export default function StudyRoomPage() {
  const { seconds, duration, chooseDuration, hasSession, running, toggle, reset, busy, error, retry } = useFocusTimer();
  const { workspace } = useWorkspace();
  return <><div className="heading"><div><p className="eyebrow">FOCUSED STUDY TIME</p><h1>Study room</h1></div></div>
    <section className="hero"><p className="eyebrow">FOCUS TIMER</p>
      <label>Session length <select value={duration} disabled={busy || hasSession} onChange={e => chooseDuration(Number(e.target.value))}>{[5, 10, 20, 25, 30, 45, 60].map(minutes => <option key={minutes} value={minutes * 60}>{minutes} minutes</option>)}</select></label>
      <div className="timer" role="timer" aria-live="off">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</div>
      <button className="primary" disabled={busy} onClick={toggle}>{running ? "Pause" : "Start"}</button> <button disabled={busy} onClick={reset}>Reset</button>
      {error && <p role="alert">{error} <button onClick={retry}>Retry</button></p>}
    </section><h2>Choose a task</h2><TaskList tasks={workspace.tasks.filter(task => !task.done)} />
    <p className="caption">Focus sessions are saved to your account. A running timer continues when you leave this page.</p></>;
}
