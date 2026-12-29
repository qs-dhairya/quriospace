"use client";
import { useState } from "react";
import { useWorkspace } from "../../lib/workspace-context";
import { useAiDraft } from "../../lib/use-ai-draft";
const kinds = ["Number patterns", "Word scrambles", "Riddles"];
const normalize = value => value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
function makeRound(kind, cards, index) {
  if (kind === "Number patterns") {
    const step = index % 5 + 2, start = index % 7 + 1;
    return { question: [0,1,2,3].map(i => start + i * step).join(", ") + ", ?", answer: String(start + 4 * step), hint: "Find the difference between numbers." };
  }
  const card = cards[index % cards.length];
  if (!card) return null;
  if (kind === "Word scrambles") {
    const word = card.back.trim().replace(/[^a-z]/gi, "");
    if (word.length < 3 || word.length > 30) return null;
    const letters = word.split("").reverse().join("");
    return { question: letters + " — unscramble the study term.", answer: word, hint: card.front };
  }
  return { question: card.front, answer: card.back, hint: "Think back to your study notes." };
}
export default function GamesPage() {
  const { workspace, user } = useWorkspace();
  const [kind, setKind] = useState(kinds[0]), [space, setSpace] = useState(""), [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false), [answer, setAnswer] = useState(""), [feedback, setFeedback] = useState(""), [score, setScore] = useState(0), [hint, setHint] = useState(false), [aiCards, setAiCards] = useState(null);
  const ai = useAiDraft("cards");
  const cards = aiCards || workspace.flashcards.filter(c => !space || c.collection_id === space);
  const round = makeRound(kind, cards, index);
  function start() { setIndex(0); setScore(0); setAnswer(""); setFeedback(""); setHint(false); setPlaying(true); }
  function check(event) { event.preventDefault(); if (!round || feedback) return; const correct = normalize(answer) === normalize(round.answer); setFeedback(correct ? "Correct!" : "Not quite. Answer: " + round.answer); if (correct) setScore(s => s + 1); }
  function next() { setIndex(i => i + 1); setAnswer(""); setFeedback(""); setHint(false); }
  return <><div className="heading"><p className="eyebrow">ACTIVE RECALL</p><h1>Learning games</h1><p className="page-lede">Practise patterns and recall terms from your study spaces.</p></div>
    {!playing ? <section className="panel"><h2>Choose a game</h2>
      <label>Game <select value={kind} onChange={e => { setKind(e.target.value); setAiCards(null); }}>{kinds.map(k => <option key={k}>{k}</option>)}</select></label>
      <label>Study space <select value={space} onChange={e => { setSpace(e.target.value); setAiCards(null); }}><option value="">All spaces</option>{workspace.collections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
      <p>{kind === "Number patterns" ? "Find the next number." : "Uses flashcard questions and answers. Word scrambles need single-word answers."}</p>
      <button className="primary" disabled={!makeRound(kind, cards, 0)} onClick={start}>Start game</button>
      {kind !== "Number patterns" && !makeRound(kind, cards, 0) && <p>Add suitable flashcards or generate a set below.</p>}
      {user?.isAnonymous === false && kind !== "Number patterns" && <form className="ai-draft-form" onSubmit={ai.generate}><h3>Generate AI study questions</h3><p>Enter a topic or notes without private details. AI results are used only for this game.</p><label>Topic or notes<textarea required maxLength={2000} value={ai.topic} onChange={e => ai.setTopic(e.target.value)} /></label><button disabled={ai.busy}>{ai.busy ? "Generating…" : "Generate questions"}</button>
      {ai.error && <p role="alert">{ai.error}</p>}
      {ai.draft && <div><p>Review generated questions before playing.</p>{ai.draft.items.map((c,i) => <p key={i}>{c.front} — {c.back}</p>)}<button type="button" onClick={() => setAiCards(ai.draft.items)}>Use these questions</button></div>}</form>}
    </section> : <section className="panel"><h2>{kind}</h2><p role="status">Round {index + 1} · Score {score}</p>
      {round ? <><h3>{round.question}</h3>{hint && <p>Hint: {round.hint}</p>}
      {!feedback && <form onSubmit={check}><label>Your answer <input required value={answer} onChange={e => setAnswer(e.target.value)} /></label><button className="primary">Check</button><button type="button" onClick={() => setHint(true)}>Hint</button></form>}
      {feedback && <><p role="status">{feedback}</p><button className="primary" onClick={next}>Next</button></>}</> : <><p>No suitable question for this round.</p><button onClick={next}>Skip</button></>}
      <button onClick={() => setPlaying(false)}>Back to games</button></section>}
  </>;
}
