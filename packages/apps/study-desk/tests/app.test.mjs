import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../worker/index.mjs";

test("Next workspace uses cloud persistence and the restored icon", async () => {
  const source = await readFile(new URL("../web/components/Desk.jsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /localStorage|sessionStorage/);
  assert.ok(source.includes("/api/workspace"));
  assert.ok(source.includes("/api/ai/generate"));
  assert.ok((await readFile(new URL("../web/public/study-icon.svg", import.meta.url))).length);
});
test("health identifies the app and source revision", async () => {
  const response = await worker.fetch(new Request("https://example.test/health"), { APP_ID: "study-desk", SOURCE_COMMIT: "example" });
  assert.deepEqual(await response.json(), { application: "study-desk", status: "ok", sourceCommit: "example" });
});
test("root and assets are served through the binding", async () => {
  const env = { ASSETS: { fetch: async request => new Response(new URL(request.url).pathname) } };
  assert.equal(await (await worker.fetch(new Request("https://example.test/"), env)).text(), "/index.html");
  assert.equal(await (await worker.fetch(new Request("https://example.test/app.js"), env)).text(), "/app.js");
  assert.equal((await worker.fetch(new Request("https://example.test/", { method: "POST" }), env)).status, 405);
});

test("identity session route returns an anonymous session when no shared cookie exists", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/identity/session"), {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { user: null });
  assert.equal(response.headers.get("cache-control"), "no-store");
});
test("identity session route is read-only", async () => {
  const response = await worker.fetch(new Request("https://example.test/api/identity/session", { method: "POST" }), {});
  assert.equal(response.status, 405);
});
