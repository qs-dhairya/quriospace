"use client";
import { useState } from "react";
import { apiPost } from "./api";
export function useAiDraft(mode, initialTopic = "") {
  const [topic, setTopic] = useState(initialTopic), [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  async function generate(event) {
    event.preventDefault();
    const prompt = topic.trim();
    if (!prompt) { setError("Add a topic or a little context before generating."); return; }
    setBusy(true); setError(""); setDraft(null);
    try { setDraft((await apiPost("/api/ai/generate", { mode, topic: prompt })).result); }
    catch (cause) { setError(cause.message || "Could not generate a draft. Please try again."); }
    finally { setBusy(false); }
  }
  return { topic, setTopic, draft, busy, error, generate };
}
