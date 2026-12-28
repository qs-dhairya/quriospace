"use client";
import { useEffect, useState } from "react";
export function useFocusTimer(initialSeconds = 1200) {
  const [seconds, setSeconds] = useState(initialSeconds), [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds(value => {
      if (value <= 1) { setRunning(false); return 0; } return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const toggle = () => { if (seconds === 0) setSeconds(initialSeconds); setRunning(value => !value); };
  const reset = () => { setRunning(false); setSeconds(initialSeconds); };
  return { seconds, running, toggle, reset };
}
