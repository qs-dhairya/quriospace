-- Study Desk's initial domain schema. This file is the sole initial migration.
create schema if not exists study_desk;

create table study_desk.learning_spaces (
  id uuid not null,
  user_id uuid not null,
  parent_space_id uuid,
  name text not null check (length(btrim(name)) between 1 and 160),
  space_type text not null default 'subject' check (space_type in ('subject','course','project','folder','custom')),
  position integer not null default 0,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, parent_space_id) references study_desk.learning_spaces(user_id, id) on delete cascade,
  check (parent_space_id is null or parent_space_id <> id)
);

create table study_desk.learning_items (
  id uuid not null,
  user_id uuid not null,
  item_type text not null check (item_type in ('schoolwork','flashcard','note','resource','quiz','practice_set','goal','custom')),
  title text not null check (length(btrim(title)) between 1 and 240),
  status text not null default 'active' check (status in ('active','completed','archived','draft')),
  position integer not null default 0,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table study_desk.space_items (
  user_id uuid not null,
  space_id uuid not null,
  item_id uuid not null,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, space_id, item_id),
  foreign key (user_id, space_id) references study_desk.learning_spaces(user_id, id) on delete cascade,
  foreign key (user_id, item_id) references study_desk.learning_items(user_id, id) on delete cascade
);

create table study_desk.item_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source_item_id uuid not null,
  target_item_id uuid not null,
  relation_type text not null check (relation_type in ('subtask_of','related_to','derived_from','prerequisite_of','duplicate_of','references')),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  foreign key (user_id, source_item_id) references study_desk.learning_items(user_id, id) on delete cascade,
  foreign key (user_id, target_item_id) references study_desk.learning_items(user_id, id) on delete cascade,
  check (source_item_id <> target_item_id),
  unique (user_id, source_item_id, target_item_id, relation_type)
);

create table study_desk.study_sessions (
  id uuid not null,
  user_id uuid not null,
  space_id uuid,
  status text not null default 'in_progress' check (status in ('in_progress','paused','completed','cancelled')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  notes text,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, space_id) references study_desk.learning_spaces(user_id, id) on delete set null (space_id),
  check (ended_at is null or ended_at >= started_at)
);

create table study_desk.session_items (
  user_id uuid not null,
  session_id uuid not null,
  item_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, session_id, item_id),
  foreign key (user_id, session_id) references study_desk.study_sessions(user_id, id) on delete cascade,
  foreign key (user_id, item_id) references study_desk.learning_items(user_id, id) on delete cascade
);

create table if not exists study_desk.user_preferences (
  user_id uuid primary key,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);
alter table study_desk.user_preferences add column if not exists updated_at timestamptz not null default now();

-- Store generation provenance, not raw prompts or a second copy of generated content.
create table study_desk.ai_generation_runs (
  id uuid not null,
  user_id uuid not null,
  operation text not null,
  model text,
  status text not null check (status in ('completed','failed','cancelled')),
  source_item_ids uuid[] not null default '{}',
  output_item_ids uuid[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index learning_items_type_status_idx on study_desk.learning_items(user_id, item_type, status, position);
create index learning_items_updated_idx on study_desk.learning_items(user_id, updated_at desc);
create index learning_spaces_parent_idx on study_desk.learning_spaces(user_id, parent_space_id, position);
create index space_items_item_idx on study_desk.space_items(user_id, item_id);
create index item_links_target_idx on study_desk.item_links(user_id, target_item_id, relation_type);
create index study_sessions_recent_idx on study_desk.study_sessions(user_id, started_at desc);
create index study_sessions_space_idx on study_desk.study_sessions(user_id, space_id, started_at desc);
create index session_items_item_idx on study_desk.session_items(user_id, item_id);
create index ai_generation_runs_recent_idx on study_desk.ai_generation_runs(user_id, created_at desc);

-- The Worker is the only data access path. User identity is always taken from
-- the verified Identity Hub session, never from browser-supplied ownership.
do $$
declare t text;
begin
  foreach t in array array['learning_spaces','learning_items','space_items','item_links','study_sessions','session_items','user_preferences','ai_generation_runs'] loop
    execute format('alter table study_desk.%I enable row level security', t);
    execute format('revoke all on study_desk.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on study_desk.%I to service_role', t);
  end loop;
end $$;
revoke all on schema study_desk from public, anon, authenticated;
grant usage on schema study_desk to service_role;

-- Compatibility boundary for the current UI model. The app-facing shape can
-- evolve independently while persistence is normalized and user-scoped.
create or replace function study_desk.save_workspace(p_user_id uuid, p_workspace jsonb)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, study_desk
as $$
declare
  entry jsonb;
  item_id uuid;
  space_id uuid;
  item_position integer;
  item_kind text;
  item_title text;
  item_status text;
  item_data jsonb;
  collection_value text;
begin
  if p_user_id is null
    or jsonb_typeof(p_workspace) is distinct from 'object'
    or jsonb_typeof(p_workspace->'collections') is distinct from 'array'
    or jsonb_typeof(p_workspace->'tasks') is distinct from 'array'
    or jsonb_typeof(p_workspace->'flashcards') is distinct from 'array'
    or jsonb_array_length(p_workspace->'collections') > 500
    or jsonb_array_length(p_workspace->'tasks') > 500
    or jsonb_array_length(p_workspace->'flashcards') > 500 then
    raise exception 'Invalid workspace';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  -- Upsert spaces first so item membership can use real foreign keys.
  for entry, item_position in
    select value, ordinality::integer - 1
    from jsonb_array_elements(p_workspace->'collections') with ordinality
  loop
    space_id := nullif(entry->>'id','')::uuid;
    if space_id is null or length(btrim(coalesce(entry->>'title',''))) = 0 then
      raise exception 'Invalid learning space';
    end if;
    insert into study_desk.learning_spaces(user_id,id,name,space_type,position,metadata,updated_at)
    values(p_user_id,space_id,left(btrim(entry->>'title'),160),'subject',item_position,'{}'::jsonb,now())
    on conflict(user_id,id) do update set
      name=excluded.name, position=excluded.position, updated_at=now();
  end loop;

  -- Upsert typed learning items. Type-specific fields remain in validated
  -- JSON data; common query and lifecycle fields remain relational columns.
  for entry, item_position, item_kind in
    select value, ordinality::integer - 1, 'schoolwork'
    from jsonb_array_elements(p_workspace->'tasks') with ordinality
    union all
    select value, ordinality::integer - 1, 'flashcard'
    from jsonb_array_elements(p_workspace->'flashcards') with ordinality
  loop
    item_id := nullif(entry->>'id','')::uuid;
    item_title := case when item_kind='flashcard' then coalesce(nullif(entry->>'front',''),'Untitled flashcard') else coalesce(nullif(entry->>'title',''),'Untitled schoolwork') end;
    item_status := case when item_kind='schoolwork' and coalesce((entry->>'done')::boolean,false) then 'completed' else 'active' end;
    item_data := entry - 'id' - 'title' - 'collection_id' - 'collectionId';
    if item_id is null then raise exception 'Invalid learning item'; end if;
    insert into study_desk.learning_items(user_id,id,item_type,title,status,position,data,updated_at)
    values(p_user_id,item_id,item_kind,left(item_title,240),item_status,item_position,item_data,now())
    on conflict(user_id,id) do update set
      item_type=excluded.item_type, title=excluded.title, status=excluded.status,
      position=excluded.position, data=excluded.data, updated_at=now();

    collection_value := nullif(coalesce(entry->>'collection_id',entry->>'collectionId',''),'');
    if collection_value is not null then
      space_id := collection_value::uuid;
      if exists(select 1 from study_desk.learning_spaces where user_id=p_user_id and id=space_id) then
        insert into study_desk.space_items(user_id,space_id,item_id,position)
        values(p_user_id,space_id,item_id,item_position)
        on conflict(user_id,space_id,item_id) do update set position=excluded.position;
      end if;
    end if;
  end loop;

  -- Membership is derived from the submitted snapshot; semantic item links and
  -- study history are independent records and are never overwritten here.
  delete from study_desk.space_items si
  where si.user_id=p_user_id
    and not exists (
      select 1 from jsonb_array_elements(p_workspace->'tasks') e
      where nullif(coalesce(e->>'collection_id',e->>'collectionId',''),'')::uuid=si.space_id
        and nullif(e->>'id','')::uuid=si.item_id
    )
    and not exists (
      select 1 from jsonb_array_elements(p_workspace->'flashcards') e
      where nullif(coalesce(e->>'collection_id',e->>'collectionId',''),'')::uuid=si.space_id
        and nullif(e->>'id','')::uuid=si.item_id
    );

  delete from study_desk.learning_items li
  where li.user_id=p_user_id and li.item_type in ('schoolwork','flashcard')
    and not exists (
      select 1 from jsonb_array_elements(p_workspace->'tasks') e
      where nullif(e->>'id','')::uuid=li.id
    )
    and not exists (
      select 1 from jsonb_array_elements(p_workspace->'flashcards') e
      where nullif(e->>'id','')::uuid=li.id
    );

  delete from study_desk.learning_spaces ls
  where ls.user_id=p_user_id
    and not exists (
      select 1 from jsonb_array_elements(p_workspace->'collections') e
      where nullif(e->>'id','')::uuid=ls.id
    );

  insert into study_desk.user_preferences(user_id,data,updated_at)
  values(p_user_id, (p_workspace - 'collections' - 'tasks' - 'flashcards'), now())
  on conflict(user_id) do update set data=excluded.data, updated_at=now();

  return true;
end;
$$;

create or replace function study_desk.load_workspace(p_user_id uuid)
returns jsonb
language sql
stable
security invoker
set search_path = pg_catalog, study_desk
as $$
  select case when not exists (
    select 1 from study_desk.user_preferences where user_id=p_user_id
  ) and not exists (
    select 1 from study_desk.learning_items where user_id=p_user_id
  ) and not exists (
    select 1 from study_desk.learning_spaces where user_id=p_user_id
  ) then null
  else
    coalesce((select data from study_desk.user_preferences where user_id=p_user_id),'{}'::jsonb)
    || jsonb_build_object(
      'collections', coalesce((
        select jsonb_agg(jsonb_build_object('id',id::text,'title',name) order by position,id)
        from study_desk.learning_spaces where user_id=p_user_id
      ),'[]'::jsonb),
      'tasks', coalesce((
        select jsonb_agg(data || jsonb_build_object(
          'id',id::text,'title',title,'done',(status='completed'),
          'collection_id',coalesce((select si.space_id::text from study_desk.space_items si where si.user_id=li.user_id and si.item_id=li.id order by si.position limit 1),'')
        ) order by position,id)
        from study_desk.learning_items li where user_id=p_user_id and item_type='schoolwork'
      ),'[]'::jsonb),
      'flashcards', coalesce((
        select jsonb_agg(data || jsonb_build_object(
          'id',id::text,'front',title,
          'collection_id',coalesce((select si.space_id::text from study_desk.space_items si where si.user_id=li.user_id and si.item_id=li.id order by si.position limit 1),'')
        ) order by position,id)
        from study_desk.learning_items li where user_id=p_user_id and item_type='flashcard'
      ),'[]'::jsonb)
    )
  end
$$;

revoke all on function study_desk.save_workspace(uuid,jsonb) from public, anon, authenticated;
revoke all on function study_desk.load_workspace(uuid) from public, anon, authenticated;
grant execute on function study_desk.save_workspace(uuid,jsonb) to service_role;
grant execute on function study_desk.load_workspace(uuid) to service_role;

-- Durable focus timer; transitions are serialized per user.
create or replace function study_desk.focus_session(p_user_id uuid, p_action text)
returns jsonb language plpgsql security invoker
set search_path = pg_catalog, study_desk
as $$
declare
  s study_desk.study_sessions%rowtype;
  elapsed integer := 0;
  now_at timestamptz := clock_timestamp();
begin
  if p_user_id is null or p_action is null or p_action not in ('get','start','pause','reset') then
    raise exception 'Invalid focus action';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select * into s from study_desk.study_sessions
    where user_id=p_user_id and status in ('in_progress','paused') and metadata->>'kind'='focus'
    order by started_at desc limit 1 for update;
  if found then
    elapsed := s.duration_seconds;
    if s.status='in_progress' then
      elapsed := elapsed + greatest(0, floor(extract(epoch from
        (now_at - (s.metadata->>'running_since')::timestamptz)))::integer);
    end if;
    if elapsed >= 1200 then
      update study_desk.study_sessions set status='completed', duration_seconds=1200,
        ended_at=now_at, updated_at=now_at where user_id=p_user_id and id=s.id;
      s.id := null;
    end if;
  end if;
  if p_action='reset' then
    if s.id is not null then
      update study_desk.study_sessions set status='cancelled', duration_seconds=elapsed,
        ended_at=now_at, updated_at=now_at where user_id=p_user_id and id=s.id;
    end if;
    return jsonb_build_object('id',null,'running',false,'seconds',1200);
  end if;
  if p_action='start' then
    if s.id is null then
      insert into study_desk.study_sessions(user_id,id,status,started_at,metadata)
      values(p_user_id,gen_random_uuid(),'in_progress',now_at,
        jsonb_build_object('kind','focus','running_since',now_at)) returning * into s;
      elapsed := 0;
    elsif s.status='paused' then
      update study_desk.study_sessions set status='in_progress',
        metadata=metadata || jsonb_build_object('running_since',now_at), updated_at=now_at
        where user_id=p_user_id and id=s.id returning * into s;
    end if;
  elsif p_action='pause' and s.id is not null and s.status='in_progress' then
    update study_desk.study_sessions set status='paused', duration_seconds=elapsed,
      updated_at=now_at where user_id=p_user_id and id=s.id returning * into s;
  end if;
  return jsonb_build_object('id',s.id,'running',coalesce(s.status='in_progress' and s.id is not null,false),
    'seconds',case when s.id is null then 1200 else greatest(0,1200-elapsed) end);
end;
$$;
revoke all on function study_desk.focus_session(uuid,text) from public, anon, authenticated;
grant execute on function study_desk.focus_session(uuid,text) to service_role;

-- Backfill legacy normalized data, retaining the old tables for recovery.
-- Invalid or duplicate UUIDs abort the transaction rather than losing data.
do $$
declare r record;
begin
  for r in select user_id from study_desk.user_preferences
    union select user_id from study_desk.collections
    union select user_id from study_desk.tasks
    union select user_id from study_desk.flashcards
  loop
    perform study_desk.save_workspace(r.user_id,
      coalesce((select data from study_desk.user_preferences where user_id=r.user_id),'{}'::jsonb)
      || jsonb_build_object(
        'collections',coalesce((select jsonb_agg(data order by position,id) from study_desk.collections where user_id=r.user_id),'[]'::jsonb),
        'tasks',coalesce((select jsonb_agg(data || jsonb_build_object('collection_id',coalesce(collection_id,'')) order by position,id) from study_desk.tasks where user_id=r.user_id),'[]'::jsonb),
        'flashcards',coalesce((select jsonb_agg(data || jsonb_build_object('collection_id',coalesce(collection_id,'')) order by position,id) from study_desk.flashcards where user_id=r.user_id),'[]'::jsonb)
      ));
  end loop;
end $$;
