import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../../../../", import.meta.url);
const workspace = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
const lock = JSON.parse(await readFile(new URL("package-lock.json", root), "utf8"));
const app = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const web = JSON.parse(await readFile(new URL("../web/package.json", import.meta.url), "utf8"));
const workflow = await readFile(new URL(".github/workflows/run-command.yml", root), "utf8");
const readme = await readFile(new URL("README.md", root), "utf8");
const development = await readFile(new URL("docs/DEVELOPMENT.md", root), "utf8");

test("workspace identity and CLI shortcuts follow the consumer integration contract", () => {
  assert.equal(workspace.name, "@creator-workspace/dhairya-workspace");
  assert.equal(lock.name, workspace.name);
  assert.equal(lock.packages[""].name, workspace.name);
  assert.deepEqual(workspace.workspaces, ["packages/apps/*"]);
  assert.equal(workspace.creatorWorkspace.contractVersion, 1);
  assert.equal(workspace.creatorWorkspace.appId, "study-desk");
  assert.equal(workspace.creatorWorkspace.workspaces[0].path, "../creator-workspace");
  assert.equal(workspace.creatorWorkspace.workspaces[0].repository, "quriospace/creator-workspace");
  assert.equal(workspace.creatorWorkspace.workspaces[0].ref, "main");

  for (const name of [
    "cw:apps:list",
    "cw:apps:resolve",
    "cw:build",
    "cw:test",
    "cw:test:live",
    "cw:workflow:deploy",
    "cw:workflow:deploy:dry-run",
    "cw:validate:apps",
    "cw:validate:workspaces",
    "cw:migrate:plan",
    "cw:migrate:apply",
    "validate"
  ]) {
    assert.equal(typeof workspace.scripts[name], "string", name);
  }

  assert.equal(
    workspace.scripts.validate,
    "npm run cw:validate:workspaces -- --workspace @creator-workspace/dhairya-workspace --json"
  );
  assert.equal(workspace.scripts["studydesk:validate"], "npm run cw:validate:apps -- --app study-desk --env-file .env.preview");
  assert.equal(workspace.scripts["validate:workspace"], undefined);

  for (const [name, command] of Object.entries(workspace.scripts)) {
    if (command.startsWith("npm run cw -- ")) assert.match(name, /^cw:/, name);
  }
  for (const name of ["apps:list", "apps:resolve", "app:build", "app:test", "app:test:live", "app:deploy", "app:deploy:dry-run"]) {
    assert.equal(workspace.scripts[name], undefined, name);
  }
});

test("PR comment and manual workflows use the shared Creator Workspace command runners", () => {
  assert.match(workflow, /run-cw-command\.yml@main/);
  assert.match(workflow, /run-npm-command\.yml@main/);
  assert.match(workflow, /publish-report@main/);
  assert.match(workflow, /startsWith\(github\.event\.comment\.body, 'cw '\)/);
  assert.match(workflow, /startsWith\(github\.event\.comment\.body, 'npm run '\)/);
  assert.match(workflow, /workflow_dispatch/);
  assert.doesNotMatch(workflow, /permissions:\s*write-all/);
});

test("Study Desk and its nested web package use current validation declarations", () => {
  assert.equal(app.creatorWorkspaceApp.contractVersion, 2);
  assert.equal(app.creatorWorkspaceApp.id, "study-desk");
  assert.equal(app.scripts.test, "node --test tests/*.test.mjs");
  assert.ok(Array.isArray(app.creatorWorkspaceValidation.checks));
  assert.equal(app.creatorWorkspaceValidation.groups, undefined);
  assert.equal(web.name, "@creator-workspace/app-study-desk-web");
  assert.equal(web.version, "0.1.0");
  assert.ok(Array.isArray(web.creatorWorkspaceValidation.checks));
  assert.equal(web.creatorWorkspaceValidation.groups, undefined);
});

test("workspace documentation describes the current validation boundary and CLI names", () => {
  assert.match(readme, /npm run validate/);
  assert.match(readme, /npm run cw:apps:list/);
  assert.match(readme, /general cw:\* scripts/);
  assert.match(development, /@creator-workspace\/dhairya-workspace/);
  assert.match(development, /npm run cw:validate:apps/);
});
