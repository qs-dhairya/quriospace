# Study Desk progress

See [DESIGN.md](DESIGN.md) for the domain model, database boundaries and deployment instructions.

- [x] Cloud-only workspace UI with serialized saves and visible retry
- [x] Sidebar theme, settings placement, font choices and icon
- [x] Entity pages and breadcrumbs
- [x] Contextual AI drafts with review before acceptance
- [x] Replace the unapplied snapshot/normalized migration pair with one initial domain migration
- [x] Add shared learning items, learning spaces, memberships, typed item links, study session entities, preferences and AI provenance
- [x] Keep the current UI persistence contract behind transactional RPCs
- [ ] Execute the initial migration against the intended preview database
- [ ] Validate SQL behavior, persistence, user isolation and concurrent save behavior
- [ ] Wire Study Room timer lifecycle to durable study-session endpoints
- [ ] Validate latest CI build/tests and deploy preview
- [ ] Verify AI, mobile and accessibility behavior
- [ ] Production approval
