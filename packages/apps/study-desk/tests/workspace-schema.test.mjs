import test from "node:test";
import assert from "node:assert/strict";
import { isWorkspaceSnapshot } from "../worker/domain/workspace-schema.mjs";

test("workspace snapshot accepts the supported shape", () => {
  assert.equal(isWorkspaceSnapshot({ collections: [], tasks: [], flashcards: [] }), true);
});
test("workspace snapshot rejects missing, invalid and excessive rows", () => {
  assert.equal(isWorkspaceSnapshot({ collections: [], tasks: [] }), false);
  assert.equal(isWorkspaceSnapshot({ collections: [], tasks: [null], flashcards: [] }), false);
  assert.equal(isWorkspaceSnapshot({ collections: [], tasks: [{ id: "" }], flashcards: [] }), false);
  assert.equal(isWorkspaceSnapshot({ collections: Array.from({ length: 501 }, (_, i) => ({ id: String(i) })), tasks: [], flashcards: [] }), false);
});
