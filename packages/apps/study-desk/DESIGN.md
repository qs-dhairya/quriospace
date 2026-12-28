# Study Desk
Next.js static export on Cloudflare Workers. The workspace loads from Supabase after identity verification and saves changes automatically as a user-scoped JSON snapshot. No browser storage is used. Saves are serialized within a tab; concurrent devices remain last-write-wins. A failed save is visible and can be retried. Sign-in and cloud availability are required to edit. Existing cloud snapshots are retained; old browser-only data is not automatically imported.
 
Navigation uses section and entity pages, a themed sidebar and breadcrumbs. Settings control accent and font (system default). AI drafts are available within collections, schoolwork details and flashcards; review is required before adding. Registered accounts only for AI.

## Deployment
Apply the existing study_desk migration, expose the schema to the Supabase Data API, and configure server-side service role and Identity Hub. Configure AI_ENABLED, AI_MODEL and the AI binding. Preview and production environments must be separate. No production rollout or merge without approval.

## Validation
CI builds and runs unit tests. Preview health and page smoke do not prove authenticated persistence, isolation, AI, mobile or accessibility. Verify these with registered accounts before release.

## Database and migration
The app uses the existing `study_desk.workspaces` table: UUID primary key, unique user_id, JSONB payload and created_at. The payload contains collections, tasks, flashcards, theme and font. This is a per-user snapshot, not separate relational tables. RLS is enabled; only the server-side service role has table access. The Worker derives the user ID from the verified session.

From the consumer workspace root, with the sibling Creator Workspace checkout and dependencies installed, run:

~~~sh
npm run cw -- migrate plan --app study-desk --profile preview --env-file .env.preview
npm run cw -- migrate apply --app study-desk --profile preview --env-file .env.preview
~~~

Review the plan before applying. The existing 001_workspace.sql migration is idempotent. Expose study_desk in Supabase Data API settings and configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the deployment environment. Never put the service key in browser code. Preview migration was previously applied; confirm the target project and migration state before reapplying. Production requires separate approval.
