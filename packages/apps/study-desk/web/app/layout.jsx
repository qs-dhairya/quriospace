import "./theme.css";
import { WorkspaceProvider } from "../lib/workspace-context";
export const metadata = { title: "Study Desk", description: "Your learning workspace", icons: { icon: "/study-icon.svg" } };
export default function RootLayout({ children }) {
  return <html lang="en"><body><WorkspaceProvider>{children}</WorkspaceProvider></body></html>;
}
