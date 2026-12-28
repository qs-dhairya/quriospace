# Study Desk progress

See [DESIGN.md](DESIGN.md) for application architecture, domain model and deployment boundaries.

- [x] Cloud-only workspace UI with serialized saves and visible retry
- [x] App Router section routes and shared workspace layout
- [x] Server-component route/layout boundaries with isolated client interactivity
- [x] Reusable feature pages, shared UI components and focused client hooks
- [x] Worker router, route handlers, services, validation and repository boundaries
- [x] Contract tests for frontend and Worker module boundaries
- [ ] Run CI build and tests for this revision
- [ ] Execute the initial migration against the intended preview database
- [ ] Validate SQL behavior, persistence, user isolation and concurrent save behavior
- [x] Implement durable focus-session transitions and timer integration (not yet database-validated)
- [ ] Validate AI, mobile and accessibility behavior
- [ ] Preview deployment and browser verification
- [ ] Production approval

## Focus session and validation status

The focus timer uses the authenticated /api/focus endpoint and the user-scoped
study_sessions table. Start, pause and reset are serialized in the database;
elapsed time is calculated on the server. A running session survives navigation
and reload. Completion is recorded when the session is next queried. Reset
cancels the current session. The timer does not yet associate a task or display
history. The initial migration has not been applied to preview.

CI preparation failed before tests ran: npm ci could not find a lockfile in the
prepared workspace (run 52300938745). Build, tests, migration, deployment and
browser verification remain unverified. Next: correct workspace preparation,
run the checks, apply the migration to preview and verify the authenticated
flows before requesting production approval.

## Migration planning blocker

Restored the original 001 and 002 migration files from Git history. The domain
schema is now a forward migration, 003, with legacy data backfill. Verify the
ledger checksums and plan against the intended preview database before applying.
No database operation was performed by this change.

## Initial migration consolidation

Preview Study Desk schema was reset after all application tables were confirmed empty. The initial migration now creates only learning spaces, learning items, membership, study sessions and preferences. Fresh migration, build, preview deployment and authenticated UI validation remain pending. Do not reuse this reset procedure on populated environments.

## Workspace endpoint validation

- Preview GET /api/workspace returned 503 after identity verification.
- Live smoke tests previously checked only health and static HTML.
- Worker now logs sanitized storage failure category, HTTP status and PostgREST
  code, without credentials, user IDs or payloads.
- Added empty RPC and diagnostic contract tests. Execution is pending.
- Live tests support an optional authenticated workspace probe using the
  STUDY_DESK_TEST_SESSION_COOKIE runner secret; without it workspaceVerified
  is false. Never commit or print session cookies.
- Next: deploy preview and verify authenticated load and persistence. If it
  fails, inspect workspace.storage.failed in Worker logs. Schema exposure and
  runtime bindings remain unverified. No database reset is required.
