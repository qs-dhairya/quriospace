# Study Desk — progress and roadmap

## Project status
**Active / in progress.** Version 0.1.0 is the first release milestone, not project completion. Releasing now is intentional: it lets CurioSpace exercise its immutable-tag, portfolio-selection, build and production-deployment process with a real project. Continue maintaining and extending Study Desk after this milestone.

## Current milestone: v0.1.0 — first CurioSpace release
The PR proposes the first public release. It is not released until an authorized adult reviews and merges the PR and the release workflow completes.

Included:
- Schoolwork tasks with subject, due date, notes, search, filters and completion tracking.
- Quick Add task suggestions with user review before saving.
- Subject-aware study plans and a 20-minute focus timer.
- Flashcard creation, flip interaction and mini quiz.
- Offline number patterns, word scrambles and riddles.
- Profile nickname, welcome message and accent theme preferences.
- Browser-local persistence using a project-namespaced localStorage key.

Release-process objectives:
- Validate workspace/project metadata and the append-only release request.
- Create the immutable `project/study-desk/v0.1.0` tag through the standard release workflow.
- Build the selected portfolio and deploy the production Worker.
- Verify the published portfolio entry, project URL and release identity.
- Record the actual tag, deployment run, deployed commit and observed outcomes after release; do not mark these complete before they are verified.

## Known v0.1.0 limitations
- Data is local to this browser origin and does not sync across browsers or devices.
- Clearing browser site data removes saved tasks, cards and settings.
- No account/login, cloud database, cross-device sync or AI capability is included.
- The optional AI helper and its separate Worker/Turnstile integration from the historical source are intentionally excluded from this first milestone.
- Keep the existing HTML, CSS and JavaScript implementation for this milestone; do not introduce a framework migration as release-blocking work.

## Long-term product vision
These are future goals, not promises that v0.1.0 already provides them. Revisit and scope each as a separate, reviewable PR.

1. **Accounts and cloud saving:** add sign-in and a Supabase-backed data layer so a user can securely save and restore Study Desk data across browsers and devices. Include appropriate per-user access controls and migration/backup behaviour; preserve a clear path for users who currently have browser-local data.
2. **Reusable CurioSpace AI capability:** explore a shared, securely mediated AI service that Study Desk can use for topic explanations, practice-question generation and organizing study content. Keep credentials and privileged calls server-side; design age-appropriate safeguards, privacy boundaries and adult review before enabling any live AI feature.
3. **Architecture evolution when justified:** consider moving the app to React only when growing feature complexity, maintainability or shared-component needs justify it. Do not rewrite solely for technology preference; preserve working user flows and data during any migration.
4. **Continued product improvements:** use real Preview/MCP observations and feedback to prioritize improvements to the planner, schoolwork workflow, flashcards and practice experience. Record concrete decisions and acceptance criteria before implementation.

## Next resumption sequence
Resume from repository state, not from this chat alone:

1. Confirm this PR's merge and release workflow outcome. Verify the immutable tag, production deployment run/commit and portfolio entry. Record evidence and any issue in this file. If release did not complete, diagnose the release pipeline before adding product features.
2. Set up the separate **remote Cloudflare Playwright MCP** capability (Cloudflare Worker + Browser Run) as its own infrastructure task/PR. It must not require localhost, a local browser, local Node process or local STDIO MCP server. Protect the endpoint with authentication and begin with the Study Desk PR Preview only.
3. Verify that the intended ChatGPT client/session can actually connect to the remote MCP endpoint. Do not assume that a deployed endpoint means this account/session supports it. Record the connection result and available browser tools.
4. Use the connected remote browser against the Preview URL to exercise the journeys in `BROWSER_VERIFICATION.md`, inspect console/network behaviour and responsive layouts, and record the exact Preview URL and tested commit. Use invented data only.
5. After Preview behaviour is verified, plan the next Study Desk feature as a separate scoped PR. Start with account/cloud persistence only when its data model, privacy/access rules, migration approach and adult review are ready. Keep AI and any framework migration separately scoped.

## Browser verification and evidence
Follow `BROWSER_VERIFICATION.md` and `governance/PLAYWRIGHT.md`. Distinguish automated CI/smoke tests from actual interactive browser observations. The current Preview workflow has reported a successful deployment and deployed-portfolio smoke test for the PR head; that does not mean the full interactive checklist or remote Playwright MCP session has been completed.

## Active branch
`work/study-desk/first-live-project`

## Decisions to preserve
- Keep the existing HTML, CSS and JavaScript architecture for v0.1.0.
- Use localStorage for v0.1.0; no Supabase or other backend in this milestone.
- No AI helper, external AI calls or Turnstile integration in v0.1.0.
- Use the existing CurioSpace Worker and Preview/release pipeline.
- Select the immutable release tag on the portfolio through the reviewed release request.
- Keep authentication/cloud persistence, reusable AI and any React migration for future, separately reviewed work.
- Study Desk remains an active project after the first release.

## Consumer workspace migration

Imported from quriospace/quriospace-archived at bb50a01f991797db1241d224993106cce8e2cdf4. The archived milestones above are historical; this migration does not establish a release or verify a deployment. The new package retains the static UI and localStorage key. Next: run package validation, build and tests in CI, then verify Preview using BROWSER_VERIFICATION.md. Existing browser data remains tied to its original origin; no cross-origin transfer is implemented.
