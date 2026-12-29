"use client";
import { useEffect, useRef, useState } from "react";
import { apiGet, apiPost } from "./api";
export function useFocusTimer() {
  const [session, setSession] = useState(null), [seconds, setSeconds] = useState(1200);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [duration, setDuration] = useState(1200);
  const deadline = useRef(0), pending = useRef(false), mounted = useRef(false);
  function apply(value) {
    setSession(value); setSeconds(value.seconds); setDuration(value.duration || 1200);
    deadline.current = Date.now() + value.seconds * 1000;
    setError("");
  }
  async function refresh() {
    try { const result = await apiGet("/api/focus"); if (mounted.current) apply(result.session); }
    catch (e) { if (mounted.current) setError(e.message); }
  }
  useEffect(() => {
    mounted.current = true; refresh();
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    if (!session?.running) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining && !pending.current) { pending.current = true; refresh().finally(() => { pending.current = false; }); }
    };
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [session]);
  async function action(value) {
    if (pending.current) return;
    pending.current = true; setBusy(true);
    try { const result = await apiPost("/api/focus", { action: value, seconds: duration }); if (mounted.current) apply(result.session); }
    catch (e) { if (mounted.current) setError(e.message); }
    finally { pending.current = false; if (mounted.current) setBusy(false); }
  }
  function chooseDuration(value) { if (session?.id || busy) return; setDuration(value); setSeconds(value); }
  return { duration, chooseDuration, hasSession: !!session?.id, seconds, running: !!session?.running, busy: busy || !session, error,
    toggle: () => action(session?.running ? "pause" : "start"), reset: () => action("reset"), retry: refresh };
}
