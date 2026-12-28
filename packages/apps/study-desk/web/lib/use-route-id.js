"use client";
import { useEffect, useState } from "react";
export function useRouteId() {
  const [id, setId] = useState("");
  useEffect(() => {
    const read = () => setId(new URLSearchParams(window.location.search).get("id") || "");
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  return id;
}
