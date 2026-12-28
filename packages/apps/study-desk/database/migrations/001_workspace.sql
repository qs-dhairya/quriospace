create schema if not exists study_desk;
create table if not exists study_desk.workspaces (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique,
 payload jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
alter table study_desk.workspaces enable row level security;
revoke all on schema study_desk from public, anon, authenticated;
revoke all on all tables in schema study_desk from public, anon, authenticated;
grant usage on schema study_desk to service_role;
grant select, insert, update, delete on study_desk.workspaces to service_role;
