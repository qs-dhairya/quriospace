"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWorkspace } from "../../lib/workspace-context";
import ItemEditorDialog from "../shared/ItemEditorDialog";

function Sidebar({ pathname, open, close }) {
  const { user, signIn, workspace, openEditor } = useWorkspace();
  const [selectedSpaceId, setSelectedSpaceId] = useState("");
  useEffect(() => {
    const syncSpace = () => setSelectedSpaceId(new URLSearchParams(window.location.search).get("id") || "");
    syncSpace();
    window.addEventListener("popstate", syncSpace);
    return () => window.removeEventListener("popstate", syncSpace);
  }, [pathname]);
  const inSpaces = pathname === "/collections";
  const inWork = pathname === "/schoolwork";
  const inRoom = pathname === "/study-room";
  const inCards = pathname === "/flashcards";
  return <aside className={open ? "sidebar show" : "sidebar"}>
    <Link className="brand" href="/" onClick={close}><img src="/study-icon.svg" alt="" width="38" height="38" /><b>study<span className="brand-light">desk</span></b></Link>
    <p className="eyebrow sidebar-section-label">WORKSPACE</p>
    <nav className="sidebar-main-nav" aria-label="Workspace">
      <Link href="/" className={pathname === "/" ? "active" : ""} onClick={close}><span aria-hidden="true">⌂</span> Overview</Link>
    </nav>
    <div className="sidebar-spaces-heading">
      <p className="eyebrow">YOUR STUDY SPACES</p>
      <button className="sidebar-add" type="button" onClick={() => openEditor("collections")} aria-label="Create study space" title="Create study space">＋</button>
    </div>
    <nav className="space-nav" aria-label="Study spaces">
      {workspace.collections.map(space => <Link key={space.id}
        href={"/collections/?id=" + encodeURIComponent(space.id)}
        className={inSpaces && selectedSpaceId === space.id ? "space-nav-link active" : "space-nav-link"} onClick={() => { setSelectedSpaceId(space.id); close(); }}>
        <span className="space-glyph" aria-hidden="true">▦</span><span className="space-nav-name">{space.title}</span>
      </Link>)}
      {!workspace.collections.length && <p className="space-nav-empty">Your subjects and projects will appear here. Create a space to get started.</p>}
    </nav>
    <div className="sidebar-tools">
      <p className="eyebrow">STUDY TOOLS</p>
      <nav aria-label="Study tools">
        <Link href="/schoolwork/" className={inWork ? "active" : ""} onClick={close}>My work</Link>
        <Link href="/flashcards/" className={inCards ? "active" : ""} onClick={close}>Flashcards</Link>
        <Link href="/study-room/" className={inRoom ? "active" : ""} onClick={close}>Study room</Link>
      </nav>
    </div>
    <div className="sidefoot">
      <nav aria-label="Account settings"><Link href="/settings/" className={pathname === "/settings" ? "active" : ""} onClick={close}>⚙ Settings</Link></nav>
      <div className="account"><small>{user ? (user.isAnonymous ? "Guest account" : user.email || "Signed in") : "Not signed in"}</small>
        <button onClick={signIn}>{user ? "Manage account" : "Sign in"}</button></div>
    </div>
  </aside>;
}

export default function WorkspaceShell({ children }) {
  const pathname = usePathname(), normalizedPath = pathname.replace(/\/$/, "") || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const { status, notice, noticeKind, setNotice, retrySave, ready, user, signIn, workspace } = useWorkspace();
  const close = () => setMobileOpen(false);
  return <div className="shell" data-theme={workspace.theme} data-font={workspace.font}>
    <Sidebar pathname={normalizedPath} open={mobileOpen} close={close} />
    <main><header className="workspace-topbar">
      <button className="menu" aria-label="Toggle navigation" aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(value => !value)}>☰</button>
      <small className={"save-status " + (status === "Save failed" ? "save-status-error" : "")} role="status" aria-live="polite">{status}</small>
    </header>
      <div className="content">{notice && <div className={"notice " + (noticeKind === "error" ? "notice-error" : "")}
        role={noticeKind === "error" ? "alert" : "status"}>{notice}
        <button aria-label="Dismiss notification" onClick={() => setNotice("")}>×</button></div>}
        {status === "Save failed" && <button className="retry-save" onClick={retrySave}>Retry save</button>}
        {!ready ? <section className="panel">
          <h2>{status === "Connecting" ? "Connecting to your workspace" : user ? "Workspace unavailable" : "Sign in to your workspace"}</h2>
          <p>{status === "Connecting" ? "Getting your study space ready…" : user ? "Your workspace could not be loaded. Your saved work has not been changed." : "Sign in to access your study spaces and schoolwork."}</p>
          {status !== "Connecting" && <button className="primary" onClick={user ? () => window.location.reload() : signIn}>{user ? "Try again" : "Sign in"}</button>}
        </section> : children}
      </div>
    </main><ItemEditorDialog />
  </div>;
}
