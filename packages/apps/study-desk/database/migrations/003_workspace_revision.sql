-- Add optimistic concurrency without changing already-applied migrations.
create table study_desk.workspace_revisions (
  user_id uuid primary key,
  revision bigint not null default 0 check (revision >= 0)
);
alter table study_desk.workspace_revisions enable row level security;
revoke all on study_desk.workspace_revisions from public, anon, authenticated;
grant select, insert, update on study_desk.workspace_revisions to service_role;

create function study_desk.load_workspace_versioned(p_user_id uuid)
returns jsonb language sql stable security invoker
set search_path = pg_catalog, study_desk
as $$
  select jsonb_build_object('workspace', study_desk.load_workspace(p_user_id),
    'revision', coalesce((select revision from study_desk.workspace_revisions where user_id=p_user_id),0))
$$;

create function study_desk.save_workspace_versioned(p_user_id uuid, p_workspace jsonb, p_revision bigint)
returns bigint language plpgsql security invoker
set search_path = pg_catalog, study_desk
as $$
declare current_revision bigint;
begin
  if p_user_id is null or p_revision is null or p_revision < 0 then
    raise exception 'Invalid workspace revision';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select revision into current_revision from study_desk.workspace_revisions where user_id=p_user_id;
  current_revision := coalesce(current_revision,0);
  if current_revision <> p_revision then
    raise sqlstate 'PT409' using message = 'Workspace changed in another session';
  end if;
  perform study_desk.save_workspace(p_user_id,p_workspace);
  insert into study_desk.workspace_revisions(user_id,revision) values(p_user_id,current_revision+1)
  on conflict(user_id) do update set revision=excluded.revision;
  return current_revision+1;
end;
$$;
revoke all on function study_desk.load_workspace_versioned(uuid) from public, anon, authenticated;
revoke all on function study_desk.save_workspace_versioned(uuid,jsonb,bigint) from public, anon, authenticated;
grant execute on function study_desk.load_workspace_versioned(uuid) to service_role;
grant execute on function study_desk.save_workspace_versioned(uuid,jsonb,bigint) to service_role;
