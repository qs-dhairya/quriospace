import "./theme.css";
import WorkspaceShell from "../components/layout/WorkspaceShell";
import { WorkspaceProvider } from "../lib/workspace-context";
export const metadata = { title: "Study Desk", description: "Your learning workspace", icons: { icon: "/study-icon.svg" } };
export default function RootLayout({ children }) {
  return <html lang="en"><body><WorkspaceProvider><WorkspaceShell>{children}</WorkspaceShell></WorkspaceProvider></body></html>;
}
