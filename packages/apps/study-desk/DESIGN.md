# Study Desk: product and architecture

## Experience
A calm learning workspace: overview and next action, subject collections, schoolwork, focus timer, flashcards, AI studio and settings. Shared navigation, responsive sidebar and Study Desk accent themes. AI produces reviewable drafts, never automatic changes. Registered accounts only for AI.

## Architecture
Next.js static export in web/, deployed as Worker assets. Worker owns identity verification, AI and storage endpoints. Shared Creator Workspace data and AI capabilities use Supabase and Cloudflare providers. Browser storage is local-first; v1 data is imported into v2 without deleting the original. Cloud copy is explicit, not automatic sync: save/load replace the destination after confirmation. A single user-owned JSON snapshot is stored in study_desk.workspaces. No cross-device conflict resolution; last save wins. Service role stays server-side. Identity Hub verifies the session; user IDs never come from the request body.

## Deployment
Apply the registered migration using the workspace migration provider before cloud use. Expose the study_desk schema to Supabase Data API and configure service role access. Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, AI_ENABLED=true, AI_MODEL, AI binding, and existing Identity Hub settings. Preview and production must use separate intended environments. AI requires a registered account. Do not publish secrets. Next build installs pinned direct web dependencies; transitive lockfile and reproducible builds remain follow-up work.

## Validation
- Build and unit tests in CI.
- Verify migration and schema exposure, account session, cloud save/load and user isolation in preview.
- Verify AI availability, draft review and mobile navigation in preview.
- No production deployment or merge without approval.
