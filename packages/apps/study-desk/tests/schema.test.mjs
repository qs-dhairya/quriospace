import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("initial schema defines the shared learning domain and user-scoped relationships", async () => {
  const sql = await readFile(new URL("../database/migrations/001_workspace.sql", import.meta.url), "utf8");
  for (const table of ["learning_spaces","learning_items","space_items","study_sessions","user_preferences"]) {
    assert.match(sql, new RegExp("create table study_desk\\."+table+"\\b"));
  }
  assert.match(sql, /foreign key \(user_id, space_id\) references study_desk\.learning_spaces/);
  assert.match(sql, /foreign key \(user_id, item_id\) references study_desk\.learning_items/);
  assert.match(sql, /create or replace function study_desk\.save_workspace/);
  assert.match(sql, /create or replace function study_desk\.load_workspace/);
  assert.doesNotMatch(sql, /create table if not exists study_desk\.workspaces/);
});

test("focus session RPC is user-scoped and restricted to the server",async()=>{
 const sql=await readFile(new URL("../database/migrations/001_workspace.sql",import.meta.url),"utf8");
 assert.match(sql,/create or replace function study_desk\.focus_session\(p_user_id uuid, p_action text\)/);
 assert.match(sql,/grant execute on function study_desk\.focus_session\(uuid,text\) to service_role/);
 assert.match(sql,/where user_id=p_user_id and status in \('in_progress','paused'\)/);
 assert.match(sql,/li\.item_type in \('schoolwork','flashcard'\)/);
});

test("versioned workspace writes lock and reject stale revisions", async () => {
  const sql = await readFile(new URL("../database/migrations/003_workspace_revision.sql", import.meta.url), "utf8");
  assert.match(sql, /pg_advisory_xact_lock/);
  assert.match(sql, /current_revision <> p_revision/);
  assert.match(sql, /PT409/);
  assert.match(sql, /grant execute on function study_desk\.save_workspace_versioned/);
});
