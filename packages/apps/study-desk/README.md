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

Study Desk does not require an account, database or network service. Tasks, flashcards, study preferences and profile settings are stored in this browser using localStorage under the `curiospace:study-desk:v1` key. Data does not sync between browsers or devices. Clearing this site's browser data removes the saved information.

Do not use a shared or public device for private notes. The app does not send study content to an AI service.

## Run locally

Open `index.html` in a modern browser. The project has no package installation or build step.

## CurioSpace

This is the first live project in the CurioSpace workspace. It is served from the workspace's existing Cloudflare Worker Static Assets deployment. Project previews include the current branch version; the public portfolio is controlled separately by immutable release selection.

The initial project was based on the independent Study Desk source at [dhairyagupta0103/Study_Desk](https://github.com/dhairyagupta0103/Study_Desk), source commit `cae0e6d9a9c052c28a569e422ce26969c71edc98`. That repository remains unchanged and is retained as a historical reference.

## Consumer workspace migration

Source: quriospace/quriospace-archived at bb50a01f991797db1241d224993106cce8e2cdf4, projects/study-desk. The original files are preserved in site/ and the project documentation is retained. This package adds the Creator Workspace application contract, build, Worker and checks. The historical release and browser-verification notes describe the archived workspace, not a deployment of this package. No release or deployment is implied by this migration.

Run `npm test --workspace @creator-workspace/app-study-desk` and `npm run build --workspace @creator-workspace/app-study-desk` from the consumer root after workspace setup. Preview and production use separate Worker names; configure account credentials and routes in the consumer deployment environment before deployment. Browser storage is origin-scoped and does not automatically transfer from the old site.
