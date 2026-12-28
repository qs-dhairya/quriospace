# Study Desk

A calm, browser-based space to organize schoolwork, plan study sessions, practise with flashcards and take short brain breaks.

## Features

- Add, organize, search, filter and complete schoolwork.
- Turn an assignment description into a task suggestion that can be reviewed before saving.
- Build a subject-aware study plan with guided practice prompts.
- Use the 20-minute focus timer.
- Create and flip flashcards, then try a mini quiz.
- Practise with built-in number patterns, word scrambles and riddles.
- Personalize the welcome message, nickname and accent colour.

## Data and privacy

Study Desk uses the shared Creator Workspace Identity Hub for guest sessions and registered email/password accounts. Authentication is handled centrally by `@creator-workspace/capability-identity`; Study Desk does not create a separate auth provider or store provider tokens. Tasks, flashcards, study preferences and profile settings remain stored in this browser using localStorage under the `curiospace:study-desk:v1` key. Signing in does not currently sync study content between browsers or devices. Clearing this site's browser data removes the locally saved study information.

The app's shared identity is not an authorization system for study content; the current study content remains local to the browser and is not uploaded. Do not use a shared or public device for private notes. The app does not send study content to an AI service.

## Identity configuration

The build receives the public Identity Hub URL through `APP_CONFIG_IDENTITY_HUB_URL`. The Worker requires the `IDENTITY_HUB` Service Binding plus `IDENTITY_HUB_HOST` and `IDENTITY_COOKIE_NAME` runtime variables. Preview binds to `identity-hub-preview` and uses the preview cookie name `cw_identity_preview`; Production binds to `identity-hub` and uses `cw_identity`. The Hub must allow the exact HTTPS Study Desk origin in `IDENTITY_ALLOWED_APP_ORIGINS`, and both apps must share the configured parent cookie domain. See the Creator Workspace [identity architecture](https://github.com/quriospace/creator-workspace/blob/main/docs/IDENTITY.md).

The Hub owns login, guest access, account management, password recovery and logout. The consumer Worker forwards only the opaque shared cookie to the Hub; provider refresh tokens never reach Study Desk.

## Run locally

Install the workspace dependencies and build Study Desk using the consumer workspace commands. Opening the static `site/index.html` directly does not provide the Worker session endpoint or an allowed HTTPS return origin, so shared sign-in must be verified through a configured HTTPS deployment preview.

## CurioSpace

This is the first live project in the CurioSpace workspace. It is served from the workspace's existing Cloudflare Worker Static Assets deployment. Project previews include the current branch version; the public portfolio is controlled separately by immutable release selection.

The initial project was based on the independent Study Desk source at [dhairyagupta0103/Study_Desk](https://github.com/dhairyagupta0103/Study_Desk), source commit `cae0e6d9a9c052c28a569e422ce26969c71edc98`. That repository remains unchanged and is retained as a historical reference.

## Consumer workspace migration

Source: quriospace/quriospace-archived at bb50a01f991797db1241d224993106cce8e2cdf4, projects/study-desk. The original files are preserved in site/ and the project documentation is retained. This package adds the Creator Workspace application contract, build, Worker and checks. The historical release and browser-verification notes describe the archived workspace, not a deployment of this package. No release or deployment is implied by this migration.

Run `npm test --workspace @creator-workspace/app-study-desk` and `npm run build --workspace @creator-workspace/app-study-desk` from the consumer root after workspace setup. Preview and production use separate Worker names; configure account credentials and routes in the consumer deployment environment before deployment. Browser storage is origin-scoped and does not automatically transfer from the old site.

## Workspace-style UX

The Study Desk shell follows Idea Garden's workspace navigation, breadcrumb, account area and bordered resource surfaces. Study Desk typography, accent themes and existing study tools remain unchanged. The sidebar account control uses the existing Identity Hub flow; study content remains browser-local. Mobile navigation closes on selection, outside click or Escape. Preview visual and interaction verification is still required.

## Collection workspace

Collections are browser-local containers for schoolwork and flashcards. Create, open, rename or delete a collection from the sidebar. Deleting a collection keeps its contents unfiled. Existing data is retained as unfiled; the original work and flashcard views remain available. No cloud sync is introduced. Account status requests time out after eight seconds and show an unavailable state instead of waiting indefinitely. Preview verification of account and collection journeys is required.
