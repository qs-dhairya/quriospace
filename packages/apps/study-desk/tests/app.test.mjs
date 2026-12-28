import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../worker/index.mjs";

test("Next App Router separates section routes and shared client state", async () => {
  const page = await readFile(new URL("../web/app/(workspace)/page.jsx", import.meta.url), "utf8");
  const layout = await readFile(new URL("../web/app/(workspace)/layout.jsx", import.meta.url), "utf8");
  const provider = await readFile(new URL("../web/lib/workspace-context.jsx", import.meta.url), "utf8");
  assert.match(page, /OverviewPage/);
  assert.match(layout, /WorkspaceShell/);
  assert.match(provider, /WorkspaceProvider/);
  assert.doesNotMatch(provider, /localStorage|sessionStorage/);
});

test("health identifies app and source revision", async () => {
  const response = await worker.fetch(new Request("https://example.test/health"), { APP_ID: "study-desk", SOURCE_COMMIT: "example" });
  assert.deepEqual(await response.json(), { application: "study-desk", status: "ok", sourceCommit: "example" });
});

test("root and static assets are served through the assets binding", async () => {
  const env = { ASSETS: { fetch: async request => new Response(new URL(request.url).pathname) } };
  assert.equal(await (await worker.fetch(new Request("https://example.test/"), env)).text(), "/index.html");
  assert.equal(await (await worker.fetch(new Request("https://example.test/study-icon.svg"), env)).text(), "/study-icon.svg");
  assert.equal((await worker.fetch(new Request("https://example.test/", { method: "POST" }), env)).status, 405);
});

test("unknown API routes are not forwarded to static assets", async () => {
  const env = { ASSETS: { fetch: async () => new Response("asset") } };
  assert.equal((await worker.fetch(new Request("https://example.test/api/unknown"), env)).status, 404);
});

test("identity session route remains read-only", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/identity/session", { method: "POST" }), {});
  assert.equal(response.status, 405);
});
