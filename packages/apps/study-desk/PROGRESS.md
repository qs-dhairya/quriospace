# Study Desk progress

See DESIGN.md for the information architecture, addressable resource model and shared interaction contract.

## Product consistency pass

- [x] Reuse the original Study Desk typography and calm, encouraging writing style.
- [x] Align workspace header, breadcrumbs and page content to one left edge; remove the centered content gutter.
- [x] Use consistent names: Study spaces, My work, Study room and Flashcards.
- [x] Give each study space, schoolwork item and flashcard a refresh-safe detail URL and breadcrumb.
- [x] Keep editors open until persistence succeeds; expose saving state and actionable errors.
- [x] Make workspace writes awaitable and preserve a retry path.
- [x] Wait for resource deletion to persist before navigating away.
- [x] Separate invalid AI input from provider/configuration failures.
- [x] Present generated AI content as a stacked, reviewable draft before acceptance.
- [x] Add reusable list/detail, empty-state, error and processing patterns.
- [x] Run automated Study Desk tests: 18 passed, 0 failed.
- [x] Run optimized Next.js production build: passed; all 6 app routes statically generated.
- [ ] Deploy preview and verify direct links, refresh, save/retry and AI with a registered account.
- [ ] Validate mobile layout and accessibility in the browser.

## Validation status

Automated validation was run through the repository's GitHub Actions command workflow on commit 8099ec4b283f8fe838274ef37c969d30da77099f:
- npm run studydesk:test — success (18/18 tests).
- npm run studydesk:build:ci — success (Next.js production build and static export).

No local execution was performed. No preview deployment or browser verification is claimed.

## Remaining workspace validation

- [ ] Validate authenticated persistence, isolation and concurrent saves in preview.
- [ ] Validate durable focus-session transitions.
- [ ] Validate AI provider availability and generation in preview.
- [ ] Validate mobile and accessibility behavior.
- [ ] Production approval.

## Follow-up: resource-first shell and personalization

- [x] Replace static section-first sidebar with a Study Garden-style space list and contextual creation action.
- [x] Keep study tools available below the user's spaces.
- [x] Remove the duplicate global breadcrumb; resource detail pages own their full breadcrumb trail.
- [x] Apply persisted accent and font preferences through workspace-scoped design tokens.
- [x] Make Overview guide first-time users to create a study space before adding schoolwork.
- [ ] Verify theme/font changes visually across every route and after reload.
- [ ] Verify the sidebar and responsive layout in desktop and mobile browsers.
- [ ] Continue the resource hierarchy pass: richer space and work details, sessions within spaces, and contextual creation flows.


## Validation contract correction

- [x] Restore the consumer workspace's default app ID to `demo`; Study Desk remains an explicitly selected app.
- [x] Restore the documented Demo lifecycle shortcuts without removing Study Desk shortcuts.
- [x] Extend the single `validate:workspace` sequence to resolve, test and build Study Desk as well as the registered Demo/Identity Hub/Idea Garden checks.
- [x] Use `npm run validate:workspace` as the single entry point; remove the redundant `studydesk:check` alias.
- [ ] Run the complete validation sequence on this revision in GitHub Actions.

## Save and navigation repair
- [x] Fix ambiguous membership upsert in a follow-up migration; apply before preview verification.
- [x] Move breadcrumbs to the shared top bar and use full navigation for query-addressed resources.
- [x] Align flashcard actions and separate generation controls from lists.
- [x] Preserve editor identity across save retries.
- [ ] Verify preview migration, authenticated saves and AI generation. AI requires a registered account, enabled AI binding and model configuration.

## Inline editors and practice session
- [x] User confirmed saves work after applying migration 002.
- [x] Use resource titles in breadcrumbs and truncate long titles.
- [x] Open task and flashcard creation and editing as inline pages.
- [x] Scroll AI draft panels into view on opening.
- [x] Add flashcard practice runner with reveal, navigation, scoring and reset (session-local).
- [ ] Run workspace checks and verify preview UX, navigation and saves.

## Hierarchy and terminology
- [x] Task and flashcard breadcrumbs follow Home / Study spaces / space / item, with linked ancestors.
- [x] Move item delete actions into the detail header.
- [x] Use task terminology in the UI and /tasks/ route; retain /schoolwork/ as a bookmark compatibility alias.
- [ ] Run checks and verify preview navigation and layout.

## Typed breadcrumbs and AI spacing
- [x] Render type above record for every breadcrumb, including the current item.
- [x] Reduce current breadcrumb title size and retain truncation.
- [x] Separate AI draft and close controls with spacing.
- [ ] Verify preview layout and run workspace checks.

## Breadcrumb and AI control refinement
- [x] Only persisted records display a type above their name; navigation labels are centered.
- [x] Place Generate draft and Close side by side, with wrapping on narrow screens.
- [ ] Verify preview and workspace checks.

## Final review preparation
- [x] User confirmed the first-version preview is satisfactory.
- [x] Remove disposable demo and its shortcuts; retain shared platform operations.
- [x] Consolidate workspace repository adapter and remove unused schoolwork feature; retain the old URL as a compatibility route.
- [x] Remove duplicate flashcard row navigation and align metadata and documentation.
- [ ] Run workspace validation on the cleanup commit and review results before merge.
- [ ] Review deployment and migration status separately; no merge or deployment performed.

## Naming cleanup

- [x] Flatten the single Next.js workspace route group into `web/app`; keep shared shell in the root layout.
- [x] Name the Worker persistence adapter `workspace-store.mjs` and update imports and tests.
- [ ] Run `npm run validate:workspace` on this revision.
