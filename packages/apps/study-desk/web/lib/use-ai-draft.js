"use client";
import { useState } from "react";
import { apiPost } from "./api";
export function useAiDraft(mode) {
  const [topic, setTopic] = useState(""), [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  async function generate(event) {
    event.preventDefault(); setBusy(true); setError(""); setDraft(null);
    try { setDraft((await apiPost("/api/ai/generate", { mode, topic })).result); }
    catch (cause) { setError(cause.message || "Could not generate a draft."); }
    finally { setBusy(false); }
  }
  return { topic, setTopic, draft, busy, error, generate };
}
