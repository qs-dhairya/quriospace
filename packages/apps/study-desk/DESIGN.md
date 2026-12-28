# Study Desk

Study Desk is a cloud-first learning workspace. The browser is a Next.js App Router static export; Cloudflare Worker routes provide authenticated runtime APIs and server-only access to Supabase and AI services.

## Application architecture

### Web application

The App Router generates a distinct static route for each workspace section. The root layout owns document metadata and the shared workspace provider; the workspace route-group layout owns the common shell. Each section has its own route and feature entry point. Feature pages compose shared components. A workspace context owns loading, serialized persistence, identity state and editing actions. Small hooks isolate reusable behavior such as the focus timer and AI draft lifecycle.

Layouts and route entry points remain server components by default. Interactivity is isolated to client components. Static export is intentional: request-time Next.js route handlers and server actions are not available in this deployment model. Runtime data access remains behind the Worker API.

### Worker backend

The Worker is a composition root. `router.mjs` maps paths to route handlers; `routes/` owns HTTP behavior; `services/` owns identity and AI orchestration; `domain/` owns request validation; `repositories/` owns persistence adapters; and `lib/` owns HTTP primitives.

The browser never receives Supabase service credentials. User identity is derived from the verified Identity Hub session.

## Domain model

The UI is a set of views over shared learning data, not separate storage silos. Overview aggregates activity; Collections organizes learning spaces; Schoolwork and Flashcards present typed learning items; Study Room is a time-bound activity workflow; Settings stores preferences.

## Database model

| Entity | Purpose |
| --- | --- |
| `learning_items` | Shared identity, ownership, type, title, status, ordering and timestamps. |
| `learning_spaces` | Durable organizational contexts such as subjects, courses, projects and folders. |
| `space_items` | Many-to-many membership without content copies. |
| `item_links` | Typed semantic relationships between items. |
| `study_sessions` | Time-bound activity, status, start/end, duration and optional space context. |
| `session_items` | Items covered in a study session. |
| `user_preferences` | User-scoped display and workspace preferences. |
| `ai_generation_runs` | Minimal generation provenance. |

Common ownership, filtering, sorting and lifecycle fields remain relational. Type-specific data is validated JSONB; promote complex or frequently queried type data into detail tables when justified.

## Persistence and AI

`save_workspace` and `load_workspace` preserve the current UI compatibility shape while mapping collections to learning spaces and schoolwork/flashcards to learning items. The Worker repository adapter isolates database RPC details from HTTP handlers.

AI output is a draft first. The user reviews and accepts it; accepted content becomes ordinary workspace content. Generation is isolated in a Worker service and output is validated before returning to the browser.

The Study Room timer is still client-side; durable session lifecycle endpoints and UI wiring remain follow-up work.

## Security and deployment

All domain tables have RLS enabled. Browser roles have no table or RPC access. The Worker derives `user_id` from the verified Identity Hub session and uses the service-role key server-side only. The Next.js static export is served through Worker Assets; runtime APIs are handled by Worker routes.

SQL execution against Supabase, authenticated persistence/isolation, preview deployment, AI, mobile and accessibility still require environment-backed validation.

## Migration history

001_workspace.sql and 002_normalize_workspace.sql are immutable historical migrations.
003_learning_workspace.sql upgrades the normalized legacy tables to the shared
learning domain and retains legacy tables for recovery. It backfills in one
transaction; invalid or duplicate UUIDs must be resolved before retrying.
Do not run old and new application versions against the same database after cutover.
