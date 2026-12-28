import { readFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
export async function runLiveTests({ baseUrl, sourceCommit }) {
  if (!baseUrl) throw new Error("APP_BASE_URL is required.");
  let last = "no response";
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const response = await fetch(new URL("/health", baseUrl), { redirect: "manual", signal: AbortSignal.timeout(5000) });
      last = "HTTP " + response.status;
      if (response.ok) {
        const health = await response.json();
        if (health.application === manifest.creatorWorkspaceApp.id && health.status === "ok" && (!sourceCommit || health.sourceCommit === sourceCommit)) {
          const page = await fetch(new URL("/", baseUrl), { redirect: "manual", signal: AbortSignal.timeout(10000) });
          if (page.status !== 200 || !(await page.text()).includes("Study Desk")) throw new Error("Study Desk page not ready");
          return { verified: true, url: baseUrl, sourceCommit: health.sourceCommit, healthStatus: response.status, pageStatus: page.status };
        }
      }
    } catch (error) { last = error.message; }
    if (attempt < 29) await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error("Study Desk did not become ready: " + last);
}
