-- Configurable focus durations; existing sessions retain the 20-minute default.
create or replace function study_desk.focus_session_timed(p_user_id uuid, p_action text, p_seconds integer)
returns jsonb language plpgsql security invoker
set search_path = pg_catalog, study_desk
as $$
declare
  s study_desk.study_sessions%rowtype;
  elapsed integer := 0;
  target integer := 1200;
  now_at timestamptz := clock_timestamp();
begin
  if p_user_id is null or p_action is null or p_action not in ('get','start','pause','reset') then
    raise exception 'Invalid focus action';
  end if;
  if p_seconds is null or p_seconds not in (300,600,1200,1500,1800,2700,3600) then raise exception 'Invalid duration'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select * into s from study_desk.study_sessions
    where user_id=p_user_id and status in ('in_progress','paused') and metadata->>'kind'='focus'
    order by started_at desc limit 1 for update;
  if found then
    target := coalesce((s.metadata->>'target_seconds')::integer,1200);
    elapsed := s.duration_seconds;
    if s.status='in_progress' then
      elapsed := elapsed + greatest(0, floor(extract(epoch from
        (now_at - (s.metadata->>'running_since')::timestamptz)))::integer);
    end if;
    if elapsed >= target then
      update study_desk.study_sessions set status='completed', duration_seconds=target,
        ended_at=now_at, updated_at=now_at where user_id=p_user_id and id=s.id;
      s.id := null;
    end if;
  end if;
  if p_action='reset' then
    if s.id is not null then
      update study_desk.study_sessions set status='cancelled', duration_seconds=elapsed,
        ended_at=now_at, updated_at=now_at where user_id=p_user_id and id=s.id;
    end if;
    return jsonb_build_object('id',null,'running',false,'seconds',p_seconds,'duration',p_seconds);
  end if;
  if p_action='start' then
    if s.id is null then
      target := p_seconds;
      insert into study_desk.study_sessions(user_id,id,status,started_at,metadata)
      values(p_user_id,gen_random_uuid(),'in_progress',now_at,
        jsonb_build_object('kind','focus','running_since',now_at,'target_seconds',target)) returning * into s;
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
    'seconds',case when s.id is null then p_seconds else greatest(0,target-elapsed) end,'duration',case when s.id is null then p_seconds else target end);
end;
$$;
revoke all on function study_desk.focus_session_timed(uuid,text,integer) from public, anon, authenticated;
grant execute on function study_desk.focus_session_timed(uuid,text,integer) to service_role;

