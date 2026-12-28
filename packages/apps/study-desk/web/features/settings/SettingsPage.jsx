"use client";
import { useWorkspace } from "../../lib/workspace-context";
export default function SettingsPage() {
  const { workspace, updateWorkspace, user, signIn, ready } = useWorkspace();
  return <><div className="heading"><div><p className="eyebrow">MAKE IT YOURS</p><h1>Settings</h1></div></div>
    <section className="panel"><h2>Workspace settings</h2>
      <label>Accent<select disabled={!ready} value={workspace.theme} onChange={event => updateWorkspace(data => ({ ...data, theme: event.target.value }))}>
        {["blue", "mint", "lilac", "peach"].map(theme => <option key={theme}>{theme}</option>)}</select></label>
      <label>Font<select disabled={!ready} value={workspace.font} onChange={event => updateWorkspace(data => ({ ...data, font: event.target.value }))}>
        {["system", "serif", "mono"].map(font => <option key={font} value={font}>{font === "system" ? "Default" : font === "serif" ? "Serif" : "Monospace"}</option>)}</select></label>
      <p>Preferences and workspace changes save automatically.</p><button onClick={signIn}>{user ? "Manage account" : "Sign in"}</button>
    </section></>;
}
