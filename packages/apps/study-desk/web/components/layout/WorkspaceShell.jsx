"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "../../lib/model";
import { useWorkspace } from "../../lib/workspace-context";
import ItemEditorDialog from "../shared/ItemEditorDialog";

function Sidebar({ pathname, open, close }) {
  const { user, signIn } = useWorkspace();
  return <aside className={open ? "sidebar show" : "sidebar"}>
    <Link className="brand" href="/" onClick={close}><img src="/study-icon.svg" alt="" width="38" height="38" /><b>Study Desk</b></Link>
    <p className="eyebrow">LEARNING WORKSPACE</p>
    <nav aria-label="Workspace">{navigation.map(item => <Link key={item.href} href={item.href}
      className={pathname === item.href.replace(/\/$/, "") ? "active" : ""} onClick={close}>{item.label}</Link>)}</nav>
    <div className="sidefoot"><nav aria-label="Workspace settings"><Link href="/settings/"
      className={pathname === "/settings" ? "active" : ""} onClick={close}>⚙ Settings</Link></nav>
      <div className="account"><small>{user ? (user.isAnonymous ? "Guest account" : user.email || "Signed in") : "Not signed in"}</small>
        <button onClick={signIn}>{user ? "Manage account" : "Sign in"}</button></div></div>
  </aside>;
}

export default function WorkspaceShell({ children }) {
  const pathname = usePathname(), normalizedPath = pathname.replace(/\/$/, "") || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const { status, notice, setNotice, retrySave, ready, user, signIn, workspace } = useWorkspace();
  const title = normalizedPath === "/settings" ? "Settings" :
    navigation.find(item => item.href.replace(/\/$/, "") === normalizedPath)?.label || "Workspace";
  const close = () => setMobileOpen(false);
  return <div className="shell" data-theme={workspace.theme} data-font={workspace.font}>
    <Sidebar pathname={normalizedPath} open={mobileOpen} close={close} />
    <main><header><button className="menu" aria-label="Toggle navigation" aria-expanded={mobileOpen}
      onClick={() => setMobileOpen(value => !value)}>☰</button>
      <nav className="crumb" aria-label="Breadcrumb"><Link href="/">Workspace</Link><span>›</span><span>{title}</span></nav>
      <small role="status" aria-live="polite">{status}</small></header>
      <div className="content">{notice && <div className="notice" role="status">{notice}
        <button aria-label="Dismiss notification" onClick={() => setNotice("")}>×</button></div>}
        {status === "Save failed" && <button onClick={retrySave}>Retry save</button>}
        {!ready ? <section className="panel">
          <h2>{status === "Connecting" ? "Connecting to your workspace" : user ? "Workspace unavailable" : "Sign in to your workspace"}</h2>
          <p>{status === "Connecting" ? "Loading your learning data…" : user ? "Your workspace could not be loaded." : "Sign in to access your collections and schoolwork."}</p>
          {status !== "Connecting" && <button className="primary" onClick={user ? () => window.location.reload() : signIn}>{user ? "Retry" : "Sign in"}</button>}
        </section> : children}
      </div>
    </main><ItemEditorDialog />
  </div>;
}
