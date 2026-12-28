"use client";
export default function WorkspaceError({ error, reset }) {
  return <section className="panel" role="alert"><h2>Something went wrong</h2><p>{error?.message || "The workspace could not be displayed."}</p><button onClick={reset}>Try again</button></section>;
}
