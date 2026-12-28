import test from "node:test";
import assert from "node:assert/strict";
import {workspaceStore, WorkspaceStorageError} from "../worker/repositories/workspace-repository.mjs";
test("workspace RPC uses server credentials and verified user scope",async()=>{
 const calls=[];
 const store=workspaceStore({SUPABASE_URL:"https://example.test/",SUPABASE_SERVICE_ROLE_KEY:"test-key"},async(url,options)=>{
  calls.push({url,options});return Response.json(true);
 });
 await store.load("user-a");
 await store.save("user-a",{collections:[],tasks:[],flashcards:[]});
 assert.equal(calls[0].url,"https://example.test/rest/v1/rpc/load_workspace");
 assert.equal(calls[1].url,"https://example.test/rest/v1/rpc/save_workspace");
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
