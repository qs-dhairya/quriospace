import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../worker/index.mjs";

const site = new URL("../site/", import.meta.url);
test("static entry references bundled assets", async () => {
  const html = await readFile(new URL("index.html", site), "utf8");
  assert.match(html, /Study Desk/);
  assert.match(html, /type="module" src="app.js"/);
  assert.match(await readFile(new URL("app.js", site), "utf8"), /createIdentityClient/);
  for (const asset of ["styles.css", "app.js", "study-icon.svg"]) {
    assert.ok(html.includes(asset));
    assert.ok((await readFile(new URL(asset, site))).length > 0);
  }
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
