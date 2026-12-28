// Server-only adapter: all writes execute in one database transaction.
export function workspaceStore(env, transport=fetch){
 const base=env.SUPABASE_URL?.replace(/\/$/,""),key=env.SUPABASE_SERVICE_ROLE_KEY;
 if(!base||!key)throw new Error("Workspace storage is not configured");
 async function rpc(name,args){
  const response=await transport(`${base}/rest/v1/rpc/${name}`,{
   method:"POST",headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json","Content-Profile":"study_desk","Accept-Profile":"study_desk"},
   body:JSON.stringify(args)
  });
  if(!response.ok)throw new Error("Workspace storage unavailable");
  return response.json();
 }
 return {load:userId=>rpc("load_workspace",{p_user_id:userId}),save:(userId,workspace)=>rpc("save_workspace",{p_user_id:userId,p_workspace:workspace}),focus:(userId,action)=>rpc("focus_session",{p_user_id:userId,p_action:action})};
}
