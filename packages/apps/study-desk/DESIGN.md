# Study Desk

Study Desk is a calm, cloud-first learning workspace. The product language follows the original app: practical, encouraging and personal without being noisy. Its visual foundation uses the original Trebuchet-style typography, quiet paper surfaces, a restrained blue accent and short, supportive writing such as “Make room to learn” and “Small steps count.”

## Information architecture

- **Overview** — a clear view of what is next.
- **Study spaces** — the primary organizing structure. Each subject, course or project owns its related work, flashcards and study sessions.
- **My work**, **Flashcards** and **Study room** — cross-space views and tools, also available from within a space.
- **Settings** — personal display preferences.

## Addressable resources

The app is deployed as a Next.js static export served by Cloudflare Worker Assets. User-owned resource IDs are not known at build time, so dynamic path segments cannot be statically enumerated. Resource detail pages therefore use stable query-addressed URLs on their section routes, for example /schoolwork/?id=<item-id>, /collections/?id=<space-id>, and /flashcards/?id=<card-id>. These URLs work on direct navigation, refresh and browser history without requiring a request-time Next.js server route.

Lists remain useful indexes. Every resource opens a dedicated detail view with breadcrumbs, actions and a stable address. Cross-links use the same detail URLs.

## Shared interaction patterns

The workspace shell owns navigation, save status, error alerts and responsive layout. Shared resource lists, detail headers, breadcrumbs, editors, AI draft review, empty states and processing feedback are used across content types. New types should implement the same list/detail contract and supply only their type-specific fields and content.

Writes are optimistic but awaitable. The editor remains open until the Worker confirms persistence; errors remain visible and actionable. Background changes report save status and expose retry. AI output is a reviewable draft and is never saved until the user accepts it.

## Application architecture

The browser is a Next.js App Router static export; Cloudflare Worker routes provide authenticated runtime APIs and server-only access to Supabase and AI services. Layouts and route entry points remain server components by default. Interactivity is isolated to client components. Static export is intentional: request-time Next.js route handlers and server actions are not available in this deployment model.

The Worker is a composition root. router.mjs maps paths to route handlers; routes/ owns HTTP behavior; services/ owns identity and AI orchestration; domain/ owns request validation; repositories/ owns persistence adapters; and lib/ owns HTTP primitives. The browser never receives Supabase service credentials.

## Domain model

The UI is a set of views over shared learning data, not separate storage silos. Overview aggregates activity; Study spaces organize learning; My work and Flashcards present typed learning items; Study room is a time-bound activity workflow; Settings stores preferences.

## Database model

| Entity | Purpose |
| --- | --- |
| learning_items | Shared identity, ownership, type, title, status, ordering and timestamps. |
| learning_spaces | Durable organizational contexts such as subjects, courses, projects and folders. |
| space_items | Many-to-many membership without content copies. |
| study_sessions | Time-bound activity, status, start/end, duration and optional space context. |
| user_preferences | User-scoped display and workspace preferences. |

Common ownership, filtering, sorting and lifecycle fields remain relational. Type-specific data is validated JSONB; promote complex or frequently queried type data into detail tables when justified.

## Persistence and AI

save_workspace and load_workspace preserve the current UI compatibility shape while mapping study spaces to learning spaces and schoolwork/flashcards to learning items. The Worker repository adapter isolates database RPC details from HTTP handlers.

AI output is a draft first. The user reviews and accepts it; accepted content becomes ordinary workspace content. Request validation is separated from provider execution so provider failures are reported as service failures rather than malformed browser input.

## Security and deployment

All domain tables have RLS enabled. Browser roles have no table or RPC access. The Worker derives user_id from the verified Identity Hub session and uses the service-role key server-side only. The Next.js static export is served through Worker Assets; runtime APIs are handled by Worker routes.

## Navigation and personalization

The sidebar is resource-first: Overview, the user's Study spaces, then cross-space study tools and Settings. Creating a space is a first-class sidebar action. Overview guides a new user to create a space before adding schoolwork; contextual creation inside a space preselects its parent. The shell owns global status and navigation, while each resource detail page owns its complete breadcrumb trail. Theme and font preferences are workspace-scoped design tokens and must visibly apply to all shared components.

## Migration history

The sole initial migration is 001_workspace.sql. The empty preview Study Desk schema was explicitly reset before consolidation. Do not apply this rewritten initial migration to an existing populated schema or an environment with the old migration ledger. Production rollout requires a separate migration plan and approval.
