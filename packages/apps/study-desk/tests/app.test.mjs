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
  assert.match(provider, /from "\.\/appearance"/);
});

test("workspace resources use refresh-safe addressable detail URLs", async () => {
  const root = new URL("../web/", import.meta.url);
  const [route, work, spaces, cards, taskList, cardList] = await Promise.all([
    readFile(new URL("lib/use-route-id.js", root), "utf8"),
    readFile(new URL("features/tasks/TasksPage.jsx", root), "utf8"),
    readFile(new URL("features/collections/CollectionsPage.jsx", root), "utf8"),
    readFile(new URL("features/flashcards/FlashcardsPage.jsx", root), "utf8"),
    readFile(new URL("components/shared/TaskList.jsx", root), "utf8"),
    readFile(new URL("components/shared/FlashcardList.jsx", root), "utf8")
  ]);
  assert.match(route, /window\.location\.search/);
  assert.match(work, /useRouteId/);
  assert.match(spaces, /useRouteId/);
  assert.match(cards, /useRouteId/);
  assert.match(taskList, /\/tasks\/\?id=/);
  assert.match(cardList, /\/flashcards\/\?id=/);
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

test("AI request validation and provider failures have separate error paths", async () => {
  const route = await readFile(new URL("../worker/routes/ai.mjs", import.meta.url), "utf8");
  assert.match(route, /let input;\s*try\s*\{\s*input = await readJson\(request\)/);
  assert.match(route, /AI drafting is temporarily unavailable/);
  assert.doesNotMatch(route, /error instanceof SyntaxError \|\| error instanceof TypeError/);
});

test("workspace saves are awaitable and editor save does not close before persistence", async () => {
  const provider = await readFile(new URL("../web/lib/workspace-context.jsx", import.meta.url), "utf8");
  const editor = await readFile(new URL("../web/components/shared/ItemEditorDialog.jsx", import.meta.url), "utf8");
  assert.match(provider, /await updateWorkspace\(next\)/);
  assert.match(provider, /window\.location\.assign\(route/);
  assert.match(editor, /await saveEditor\(form\)/);
  assert.match(editor, /Saving your/);
});

test("deletion waits for persistence before leaving a resource detail page", async () => {
  const provider = await readFile(new URL("../web/lib/workspace-context.jsx", import.meta.url), "utf8");
  const work = await readFile(new URL("../web/features/tasks/TasksPage.jsx", import.meta.url), "utf8");
  const spaces = await readFile(new URL("../web/features/collections/CollectionsPage.jsx", import.meta.url), "utf8");
  const cards = await readFile(new URL("../web/features/flashcards/FlashcardsPage.jsx", import.meta.url), "utf8");
  assert.match(provider, /await updateWorkspace\(current =>/);
  assert.match(work, /if \(await deleteItem/);
  assert.match(spaces, /if \(await deleteItem/);
  assert.match(cards, /if \(await deleteItem/);
});

test("only appearance preferences are cached locally", async () => {
  const appearance = await readFile(new URL("../web/lib/appearance.js", import.meta.url), "utf8");
  assert.match(appearance, /JSON\.stringify\(\{ theme: value\.theme, font: value\.font \}\)/);
  assert.doesNotMatch(appearance, /workspace|tasks|flashcards|sessionStorage/);
});

test("breadcrumbs follow the space hierarchy and preserve unfiled routes", async () => {
  const { breadcrumbTrail } = await import("../web/lib/breadcrumbs.js");
  const workspace = { collections: [{ id: "s", title: "Space A" }], tasks: [{ id: "t", title: "Task A", collection_id: "s" }], flashcards: [{ id: "c", front: "Question", collection_id: "s" }] };
  assert.deepEqual(breadcrumbTrail("/tasks", "t", workspace).map(x => x.label), ["Home", "Study spaces", "Space A", "Task A"]);
  assert.deepEqual(breadcrumbTrail("/flashcards", "c", workspace).map(x => x.label), ["Home", "Study spaces", "Space A", "Question"]);
  assert.equal(breadcrumbTrail("/tasks", "t", workspace)[2].href, "/collections/?id=s");
  assert.deepEqual(breadcrumbTrail("/tasks", "new", workspace).map(x => x.label), ["Home", "My work", "New task"]);
});

test("breadcrumb records expose types for ancestors and current item", async () => {
  const { breadcrumbTrail } = await import("../web/lib/breadcrumbs.js");
  const workspace = { collections: [{ id: "s", title: "Space A" }], tasks: [{ id: "t", title: "Task A", collection_id: "s" }], flashcards: [{ id: "c", front: "Question", collection_id: "s" }] };
  assert.deepEqual(breadcrumbTrail("/tasks", "t", workspace).map(x => x.type), ["Workspace", "Study spaces", "Study space", "Task"]);
  assert.deepEqual(breadcrumbTrail("/flashcards", "c", workspace).map(x => x.type), ["Workspace", "Study spaces", "Study space", "Flashcard"]);
  assert.equal(breadcrumbTrail("/collections", "s", workspace).at(-1).type, "Study space");
});
