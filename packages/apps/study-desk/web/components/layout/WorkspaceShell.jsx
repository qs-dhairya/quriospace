"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useRouteId } from "../../lib/use-route-id";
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
    <a className="brand" href="/" onClick={close}><img src="/study-icon.svg" alt="" width="38" height="38" /><b>study<span className="brand-light">desk</span></b></a>
    <p className="eyebrow sidebar-section-label">WORKSPACE</p>
    <nav className="sidebar-main-nav" aria-label="Workspace">
      <a href="/" className={pathname === "/" ? "active" : ""} onClick={close}><span aria-hidden="true">⌂</span> Overview</a>
    </nav>
    <div className="sidebar-spaces-heading">
      <p className="eyebrow">YOUR STUDY SPACES</p>
      <button className="sidebar-add" type="button" onClick={() => openEditor("collections")} aria-label="Create study space" title="Create study space">＋</button>
    </div>
    <nav className="space-nav" aria-label="Study spaces">
      {workspace.collections.map(space => <a key={space.id}
        href={"/collections/?id=" + encodeURIComponent(space.id)}
        className={inSpaces && selectedSpaceId === space.id ? "space-nav-link active" : "space-nav-link"} onClick={() => { setSelectedSpaceId(space.id); close(); }}>
        <span className="space-glyph" aria-hidden="true">▦</span><span className="space-nav-name">{space.title}</span>
      </a>)}
      {!workspace.collections.length && <p className="space-nav-empty">Your subjects and projects will appear here. Create a space to get started.</p>}
    </nav>
    <div className="sidebar-tools">
      <p className="eyebrow">STUDY TOOLS</p>
      <nav aria-label="Study tools">
        <a href="/schoolwork/" className={inWork ? "active" : ""} onClick={close}>My work</a>
        <a href="/flashcards/" className={inCards ? "active" : ""} onClick={close}>Flashcards</a>
        <a href="/study-room/" className={inRoom ? "active" : ""} onClick={close}>Study room</a>
      </nav>
    </div>
    <div className="sidefoot">
      <nav aria-label="Account settings"><a href="/settings/" className={pathname === "/settings" ? "active" : ""} onClick={close}>⚙ Settings</a></nav>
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
  const id = useRouteId();
  const section = ({ "/collections": ["Study spaces", "collections"], "/schoolwork": ["My work", "tasks"], "/flashcards": ["Flashcards", "flashcards"], "/study-room": ["Study room"], "/settings": ["Settings"] })[normalizedPath];
  const item = section?.[1] && id && id !== "new" ? workspace[section[1]].find(entry => entry.id === id) : null;
  const space = item?.collection_id ? workspace.collections.find(entry => entry.id === item.collection_id) : null;
  return <div className="shell" data-theme={workspace.theme} data-font={workspace.font}>
    <Sidebar pathname={normalizedPath} open={mobileOpen} close={close} />
    <main><header className="workspace-topbar">
      <button className="menu" aria-label="Toggle navigation" aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(value => !value)}>☰</button>
      <nav className="crumb" aria-label="Breadcrumb">
        <a className="crumb-home" href="/">Home</a>
        {section && <><span className="crumb-divider" aria-hidden="true">/</span>
          <div className="crumb-current">
            {item && <span className="crumb-kind">{normalizedPath === "/collections" ? "STUDY SPACE" : normalizedPath === "/schoolwork" ? "SCHOOLWORK" : "FLASHCARD"}</span>}
            {item ? <span className="crumb-title" aria-current="page" title={item.title || item.front}>{item.title || item.front}</span> : <span className="crumb-title" aria-current="page">{id === "new" ? "New " + (normalizedPath === "/flashcards" ? "flashcard" : "schoolwork") : section[0]}</span>}
          </div>
          {item && <span className="crumb-ancestors"><a href={normalizedPath + "/"}>{section[0]}</a>
            {space && normalizedPath !== "/collections" && <> / <a href={"/collections/?id=" + encodeURIComponent(space.id)}>{space.title}</a></>}
          </span>}
        </>}
      </nav>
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
