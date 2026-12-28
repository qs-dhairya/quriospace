import test from "node:test";
import assert from "node:assert/strict";
import {workspaceStore, WorkspaceStorageError} from "../worker/workspace-store.mjs";
test("workspace RPC uses server credentials and verified user scope",async()=>{
 const calls=[];
 const store=workspaceStore({SUPABASE_URL:"https://example.test/",SUPABASE_SERVICE_ROLE_KEY:"test-key"},async(url,options)=>{
  calls.push({url,options});return Response.json(true);
 });
 await store.load("user-a");
 await store.save("user-a",{collections:[],tasks:[],flashcards:[]});
 assert.equal(calls[0].url,"https://example.test/rest/v1/rpc/load_workspace_versioned");
 assert.equal(calls[1].url,"https://example.test/rest/v1/rpc/save_workspace_versioned");
 assert.equal(calls[1].options.headers["Content-Profile"],"study_desk");
 assert.equal(JSON.parse(calls[1].options.body).p_user_id,"user-a");
});
test("storage errors do not expose credentials",async()=>{
 assert.throws(()=>workspaceStore({}), error =>
  error instanceof WorkspaceStorageError && error.kind === "configuration" &&
  error.message === "Workspace storage unavailable");
 const store=workspaceStore({SUPABASE_URL:"https://example.test",SUPABASE_SERVICE_ROLE_KEY:"secret"},async()=>new Response("secret",{status:500}));
 await assert.rejects(store.load("user-a"), error =>
  error instanceof WorkspaceStorageError && error.kind === "rpc" && error.status === 500 &&
  error.message === "Workspace storage unavailable" && !String(error).includes("secret"));
});

test("focus RPC is scoped to the verified user",async()=>{
 const calls=[];
 const store=workspaceStore({SUPABASE_URL:"https://example.test",SUPABASE_SERVICE_ROLE_KEY:"test-key"},async(url,options)=>{
  calls.push({url,options});return Response.json({id:"session",running:true,seconds:1200});
 });
 assert.equal((await store.focus("user-a","start")).running,true);
 assert.equal(calls[0].url,"https://example.test/rest/v1/rpc/focus_session");
 assert.deepEqual(JSON.parse(calls[0].options.body),{p_user_id:"user-a",p_action:"start"});
});

test("empty workspace RPC returns null through the adapter", async () => {
  const store = workspaceStore({ SUPABASE_URL: "https://example.test", SUPABASE_SERVICE_ROLE_KEY: "test-key" },
    async () => Response.json(null));
  assert.equal(await store.load("user-a"), null);
});

test("RPC failure retains only safe diagnostic fields", async () => {
  const store = workspaceStore({ SUPABASE_URL: "https://example.test", SUPABASE_SERVICE_ROLE_KEY: "secret" },
    async () => Response.json({ code: "PGRST106", message: "secret" }, { status: 406 }));
  await assert.rejects(store.load("user-a"), error =>
    error.kind === "rpc" && error.status === 406 && error.code === "PGRST106" && !String(error).includes("secret"));
});

test("versioned saves pass the expected revision to the database", async () => {
  const calls = [];
  const store = workspaceStore({ SUPABASE_URL: "https://example.test", SUPABASE_SERVICE_ROLE_KEY: "test" },
    async (url, options) => { calls.push({url, body: JSON.parse(options.body)}); return Response.json(4); });
  assert.equal(await store.save("user-a", { collections: [], tasks: [], flashcards: [] }, 3), 4);
  assert.equal(calls[0].body.p_revision, 3);
  assert.equal(calls[0].body.p_user_id, "user-a");
});
test("stale revision errors retain the conflict code", async () => {
  const store = workspaceStore({ SUPABASE_URL: "https://example.test", SUPABASE_SERVICE_ROLE_KEY: "test" },
    async () => Response.json({ code: "PT409" }, { status: 409 }));
  await assert.rejects(store.save("user-a", {}, 1), e => e instanceof WorkspaceStorageError && e.code === "PT409");
});
