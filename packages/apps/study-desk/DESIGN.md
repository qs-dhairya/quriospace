# Study Desk
Next.js static export on Cloudflare Workers. The workspace loads from Supabase after identity verification and saves changes automatically as a user-scoped JSON snapshot. No browser storage is used. Saves are serialized within a tab; concurrent devices remain last-write-wins. A failed save is visible and can be retried. Sign-in and cloud availability are required to edit. Existing cloud snapshots are retained; old browser-only data is not automatically imported.
 
Navigation uses section and entity pages, a themed sidebar and breadcrumbs. Settings control accent and font (system default). AI drafts are available within collections, schoolwork details and flashcards; review is required before adding. Registered accounts only for AI.

## Deployment
Apply the existing study_desk migration, expose the schema to the Supabase Data API, and configure server-side service role and Identity Hub. Configure AI_ENABLED, AI_MODEL and the AI binding. Preview and production environments must be separate. No production rollout or merge without approval.

## Validation
CI builds and runs unit tests. Preview health and page smoke do not prove authenticated persistence, isolation, AI, mobile or accessibility. Verify these with registered accounts before release.
