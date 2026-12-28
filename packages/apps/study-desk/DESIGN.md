# Study Desk
Next.js static export on Cloudflare Workers. The workspace loads from Supabase after identity verification and saves changes automatically through a user-scoped transactional store. No browser storage is used. Saves are serialized within a tab; concurrent devices remain last-write-wins. A failed save is visible and can be retried. Sign-in and cloud availability are required to edit. Existing cloud snapshots are migrated and retained; old browser-only data is not automatically imported.
 
Navigation uses section and entity pages, a themed sidebar and breadcrumbs. Settings control accent and font (system default). AI drafts are available within collections, schoolwork details and flashcards; review is required before adding. Registered accounts only for AI.

## Deployment
Apply the study_desk migrations, expose the schema to the Supabase Data API, and configure server-side service role and Identity Hub. Configure AI_ENABLED, AI_MODEL and the AI binding. Preview and production environments must be separate. No production rollout or merge without approval.

## Validation
CI builds and runs unit tests. Preview health and page smoke do not prove authenticated persistence, isolation, AI, mobile or accessibility. Verify these with registered accounts before release.

## Database and migration
The study_desk schema contains collections, tasks, flashcards and user_preferences.
Composite keys and foreign keys keep collection links within a user. The Worker
uses the verified session ID and server-only service role; browser roles have no
table or RPC access. The UI still sends snapshots: the transactional RPC replaces
that user's rows atomically, preserving order. Concurrent devices remain
last-write-wins; record-level API and conflict detection are future work.

002_normalize_workspace.sql backfills existing snapshots and retains workspaces
for recovery. Missing collection references become unfiled. Invalid IDs or
duplicate IDs abort the migration. Do not run old and new app versions against
the same database after cutover: old writes do not sync to the new tables.
Back up and coordinate migration and deployment; rollback requires reconciling
new writes before reverting. Verify counts and authenticated isolation in preview.

From the consumer root, with the sibling Creator Workspace checkout and dependencies:
~~~sh
npm run cw -- migrate plan --app study-desk --profile preview --env-file .env.preview
npm run cw -- migrate apply --app study-desk --profile preview --env-file .env.preview
~~~
Review the plan and target first. Expose study_desk in Supabase Data API settings;
configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY server-side only.
Production requires separate approval.
