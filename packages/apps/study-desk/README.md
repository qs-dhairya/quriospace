# Study Desk

A cloud-first learning workspace for organizing schoolwork, collections and flashcards, with a focus timer and reviewed AI-generated study drafts.

## Architecture

- **Web:** Next.js App Router with statically generated section routes, shared layouts, reusable feature components and focused client hooks.
- **Runtime:** Cloudflare Worker API with separate route, service, validation and repository modules.
- **Identity:** Shared Creator Workspace Identity Hub. User ownership is derived from the verified session.
- **Data:** Supabase access stays server-side in the Worker. Browser storage is not used.
- **AI:** Worker-side generation returns validated drafts; users review before accepting them.

See [DESIGN.md](DESIGN.md) and [PROGRESS.md](PROGRESS.md).

## Development

Run from the consumer workspace root after resolving app dependencies:

~~~sh
npm run studydesk:resolve
npm run studydesk:build
npm run studydesk:test
~~~

The web app uses Next.js static export because the application is served as Worker Assets. Request-time Next.js route handlers and server actions are not available in this deployment model; the Worker owns runtime APIs.

## Deployment and data

Preview and production use separate Worker configurations. Supabase service credentials remain Worker secrets. Database migrations are explicit operations and are not run by the web build or Worker deployment. A successful build does not imply migration or deployment.
