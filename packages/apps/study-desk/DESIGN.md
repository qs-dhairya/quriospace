# Study Desk

Study Desk is a cloud-first learning workspace. The Worker authenticates users through Identity Hub and accesses Supabase with a server-only service-role key. Browser storage is not used. The current UI sends a workspace snapshot; a transactional database boundary maps that compatibility shape onto normalized domain entities. Saves are serialized within a tab. Concurrent devices remain last-write-wins until record-level synchronization is introduced.

## Product model

The UI is a set of views over shared learning data, not separate storage silos:

- **Overview** aggregates learning items, deadlines and study activity.
- **Collections / organization** manages learning spaces such as subjects, courses, projects and folders.
- **Schoolwork** presents learning items of type `schoolwork`.
- **Flashcards** presents learning items of type `flashcard`.
- **Study Room** is an activity workflow. A study session is an event with a lifecycle and time range, not a durable container.
- **Settings** stores user preferences.

## Database model

| Entity | Purpose |
| --- | --- |
| `learning_items` | Shared identity, ownership, type, title, status, ordering and timestamps for learning content. Type-specific attributes live in validated JSON data. |
| `learning_spaces` | Durable organizational contexts (subject, course, project, folder or custom). Supports parent/child spaces. |
| `space_items` | Many-to-many membership. Items can appear in more than one space without copying their content. |
| `item_links` | Typed semantic relationships between items, with real foreign keys on both ends. |
| `study_sessions` | Time-bound study activity, status, start/end, duration and optional space context. |
| `session_items` | Many-to-many record of the items covered in a session. |
| `user_preferences` | User-scoped display and workspace preferences. |
| `ai_generation_runs` | Minimal generation provenance and source/output references. Raw prompts and duplicate generated content are deliberately not stored. |

### Extensibility and integrity

Common fields used for ownership, filtering, sorting and lifecycle remain relational. Type-specific data is JSONB and must be validated by the application for each item type. If a type gains complex constraints, high-volume queries or its own lifecycle, promote those attributes into a typed detail table rather than adding an unbounded collection of generic columns.

Spaces represent organization; item links represent meaning; sessions represent activity. These relationships are intentionally separate. Foreign keys include `user_id` so records cannot be linked across users. Items are stored once and referenced by membership, semantic links and sessions.

The initial schema includes indexes for common user-scoped type/status, space hierarchy, reverse membership, relationship lookup and recent session queries. Space nesting is constrained by same-user foreign keys; application validation must also prevent longer cycles.

## Persistence boundary

`save_workspace` and `load_workspace` currently preserve the existing UI contract while mapping collections to learning spaces and schoolwork/flashcards to learning items. This isolates the UI's current shape from the normalized schema and allows a later API migration without another schema redesign. The RPC save is transactional and serialized per user. It does not overwrite semantic links or study history.

The current Study Room timer is still a client-side interaction; durable session lifecycle endpoints and UI wiring are a follow-up implementation step. The schema is ready for that capability, but the timer must not be described as persisted session history yet.

## AI

AI output is a draft first. The user reviews and accepts it; accepted content becomes an ordinary learning item. Generation provenance can reference source and output item IDs, but transient prompts and a second copy of content are not persisted. The server validates AI output before it reaches the workspace.

## Security

All domain tables have RLS enabled. Browser roles have no table or RPC access. The Worker derives `user_id` from the verified Identity Hub session and uses the service-role key server-side only. Never accept an ownership ID from the browser as authority.

## Migration and deployment

This is the first and only initial migration for Study Desk. No previous Study Desk migration has been applied. Apply this migration to the intended preview Supabase project only after reviewing the migration plan and confirming the target. Expose `study_desk` to the Supabase Data API and configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as server-side runtime settings. Keep preview and production separate. Production migration/deployment requires separate approval.

## Validation status

The schema and application contract are implemented in this change. SQL execution against Supabase, authenticated persistence/isolation, preview deployment, AI, mobile and accessibility still require environment-backed validation. Do not treat a successful build or health endpoint as proof of database behavior.
