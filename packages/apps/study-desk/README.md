# Study Desk

A cloud-first learning workspace for organizing tasks, study spaces and flashcards, with a focus timer and reviewed AI-generated study drafts.

## Architecture

- **Web:** Next.js App Router with statically generated section routes, shared layouts, reusable feature components and focused client hooks.
- **Runtime:** Cloudflare Worker API with separate route, service, validation and repository modules.
- **Identity:** Shared Creator Workspace Identity Hub. User ownership is derived from the verified session.
- **Data:** Supabase access stays server-side in the Worker. Browser storage is not used.
- **AI:** Worker-side generation returns validated drafts; users review before accepting them.

See [DESIGN.md](DESIGN.md) for the product and technical design.

## Development

Run from the Dhairya workspace root after resolving app dependencies:

~~~
npm run studydesk:resolve
npm run studydesk:build
npm run studydesk:test
~~~

The web app uses Next.js static export because the application is served as Worker Assets. Request-time Next.js route handlers and server actions are not available in this deployment model; the Worker owns runtime APIs.

## Deployment and data

Preview and production use separate Worker configurations. Supabase service credentials remain Worker secrets. Database migrations are explicit operations and are not run by the web build or Worker deployment. A successful build does not imply migration or deployment.

Migrations 001 and 002 are already part of the preview migration history. Migration 003 adds the revision table and versioned load/save RPCs used for optimistic concurrency. Preserve applied migration checksums; do not squash or rewrite migration history without an explicit preview database reset and migration-history plan.

## Review and verification

- **Automated validation:** run `npm run validate` at the workspace root. This validates the complete Dhairya workspace, including all discovered packages and applications; Study Desk is included as one of the applications. It does not require a local `.env.preview` file and does not validate the separately registered Creator Workspace workspace, deploy, or run live tests against deployed infrastructure.
- **Manual preview verification:** the user completed testing of the deployed Study Desk preview on 2026-12-29 and confirmed that the app is working. The workspace service now loads successfully. This is user-reported live verification, distinct from automated CI validation.
- **Production:** production deployment and rollout are separate release steps and have not been authorized by this PR.
