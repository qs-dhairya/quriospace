-- Keep legacy snapshots for recovery. All new records are scoped by user.
create table if not exists study_desk.collections (
 user_id uuid not null, id text not null, position integer not null, data jsonb not null,
 title text generated always as (data->>'title') stored, primary key(user_id,id)
);
create table if not exists study_desk.tasks (
 user_id uuid not null, id text not null, collection_id text, position integer not null, data jsonb not null,
 title text generated always as (data->>'title') stored,
 primary key(user_id,id), foreign key(user_id,collection_id) references study_desk.collections(user_id,id)
);
create table if not exists study_desk.flashcards (
 user_id uuid not null, id text not null, collection_id text, position integer not null, data jsonb not null,
 primary key(user_id,id), foreign key(user_id,collection_id) references study_desk.collections(user_id,id)
);
create table if not exists study_desk.user_preferences (
 user_id uuid primary key, data jsonb not null default '{}'::jsonb
);
create index if not exists tasks_collection_idx on study_desk.tasks(user_id,collection_id);
create index if not exists flashcards_collection_idx on study_desk.flashcards(user_id,collection_id);
alter table study_desk.collections enable row level security;
alter table study_desk.tasks enable row level security;
alter table study_desk.flashcards enable row level security;
alter table study_desk.user_preferences enable row level security;
revoke all on study_desk.collections,study_desk.tasks,study_desk.flashcards,study_desk.user_preferences from public,anon,authenticated;
grant select,insert,update,delete on study_desk.collections,study_desk.tasks,study_desk.flashcards,study_desk.user_preferences to service_role;

-- Snapshot transport remains compatible with the UI. A transaction prevents partial saves.
create or replace function study_desk.save_workspace(p_user_id uuid,p_workspace jsonb)
returns boolean language plpgsql security invoker set search_path=pg_catalog,study_desk as $$
declare item jsonb; cid text; pos integer;
begin
 if p_user_id is null or jsonb_typeof(p_workspace) is distinct from 'object'
 or jsonb_typeof(p_workspace->'collections') is distinct from 'array'
 or jsonb_typeof(p_workspace->'tasks') is distinct from 'array'
 or jsonb_typeof(p_workspace->'flashcards') is distinct from 'array' then
  raise exception 'Invalid workspace';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 delete from study_desk.tasks where user_id=p_user_id;
 delete from study_desk.flashcards where user_id=p_user_id;
 delete from study_desk.collections where user_id=p_user_id;
 pos:=0;
 for item in select value from jsonb_array_elements(p_workspace->'collections') loop
  if coalesce(item->>'id','')='' then raise exception 'Missing collection id'; end if;
  insert into study_desk.collections(user_id,id,position,data) values(p_user_id,item->>'id',pos,item); pos:=pos+1;
 end loop;
 pos:=0;
 for item in select value from jsonb_array_elements(p_workspace->'tasks') loop
  if coalesce(item->>'id','')='' then raise exception 'Missing task id'; end if;
  cid:=nullif(coalesce(item->>'collection_id',item->>'collectionId',''),'');
  if cid is not null and not exists(select 1 from study_desk.collections where user_id=p_user_id and id=cid) then cid:=null; end if;
  insert into study_desk.tasks(user_id,id,collection_id,position,data) values(p_user_id,item->>'id',cid,pos,item); pos:=pos+1;
 end loop;
 pos:=0;
 for item in select value from jsonb_array_elements(p_workspace->'flashcards') loop
  if coalesce(item->>'id','')='' then raise exception 'Missing flashcard id'; end if;
  cid:=nullif(coalesce(item->>'collection_id',item->>'collectionId',''),'');
  if cid is not null and not exists(select 1 from study_desk.collections where user_id=p_user_id and id=cid) then cid:=null; end if;
  insert into study_desk.flashcards(user_id,id,collection_id,position,data) values(p_user_id,item->>'id',cid,pos,item); pos:=pos+1;
 end loop;
 insert into study_desk.user_preferences(user_id,data)
 values(p_user_id,p_workspace-array['collections','tasks','flashcards'])
 on conflict(user_id) do update set data=excluded.data;
 return true;
end $$;

create or replace function study_desk.load_workspace(p_user_id uuid)
returns jsonb language sql stable security invoker set search_path=pg_catalog,study_desk as $$
 select case when not exists(select 1 from study_desk.user_preferences where user_id=p_user_id) then null
 else coalesce((select data from study_desk.user_preferences where user_id=p_user_id),'{}'::jsonb)
 || jsonb_build_object(
 'collections',coalesce((select jsonb_agg(data order by position,id) from study_desk.collections where user_id=p_user_id),'[]'::jsonb),
 'tasks',coalesce((select jsonb_agg(data || jsonb_build_object('collection_id',coalesce(collection_id,'')) order by position,id) from study_desk.tasks where user_id=p_user_id),'[]'::jsonb),
 'flashcards',coalesce((select jsonb_agg(data || jsonb_build_object('collection_id',coalesce(collection_id,'')) order by position,id) from study_desk.flashcards where user_id=p_user_id),'[]'::jsonb))
 end
$$;
revoke all on function study_desk.save_workspace(uuid,jsonb),study_desk.load_workspace(uuid) from public,anon,authenticated;
grant execute on function study_desk.save_workspace(uuid,jsonb),study_desk.load_workspace(uuid) to service_role;

-- Backfill once; malformed legacy data aborts rather than silently dropping records.
select study_desk.save_workspace(user_id,payload)
from study_desk.workspaces w
where not exists(select 1 from study_desk.user_preferences p where p.user_id=w.user_id);
