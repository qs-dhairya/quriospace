-- Fix ambiguous membership upsert conflict target.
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
        on conflict on constraint space_items_pkey do update set position=excluded.position;
      end if;
    end if;
  end loop;

  -- Membership is derived from the submitted snapshot; study history is independent.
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

