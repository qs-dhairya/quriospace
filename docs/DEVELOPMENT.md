# App operations

Run these commands from this repository root. The root scripts are the consumer-facing shortcuts for apps in this workspace and its registered workspaces. For the complete command syntax and option behavior, use the authoritative [Creator Workspace CLI reference](https://github.com/quriospace/creator-workspace/blob/main/docs/CLI.md).

## Workspace validation

Run the root validation command:

~~~sh
npm run validate
~~~

This validates the selected Dhairya workspace, `@creator-workspace/dhairya-workspace`, including its workspace contract, every discovered npm package and every discovered application. Package checks and application contract, test, build and selected owner-declared checks are composed by the Creator Workspace CLI. Newly added packages and applications in this workspace are included through registry discovery. Validation does not require the local, untracked `.env.preview` file, so the same command works in the PR-comment workflow.

The command does not validate the separately registered Creator Workspace sibling checkout or other registered workspaces. It does not deploy apps or run live tests against deployed infrastructure. Use the targeted application command when you need to validate one app:

~~~sh
npm run studydesk:validate
npm run cw:validate:apps -- --app <app-id>
~~~

The workspace-wide `build` and `test` npm scripts remain available separately and operate on this repository's npm workspaces:

~~~sh
npm run test
npm run build
~~~

The Identity Hub shortcuts deploy the shared identity application into this workspace's Preview account:

~~~sh
npm run identity:deploy:dry-run
npm run identity:deploy
~~~

For Idea Garden, deploy Identity Hub before deploying Idea Garden.

## Discover and operate registered apps

~~~sh
npm run cw:apps:list
npm run cw:apps:resolve -- --app identity-hub
npm run cw:apps:resolve -- --app idea-garden
npm run cw:build -- --app identity-hub
npm run cw:test -- --app identity-hub
npm run cw:test:live -- --app identity-hub --profile preview --env-file .env.preview
npm run cw:workflow:deploy:dry-run -- --app identity-hub --profile preview --env-file .env.preview
npm run cw:workflow:deploy -- --app identity-hub --profile preview --env-file .env.preview
npm run cw:workflow:deploy -- --app idea-garden --profile preview --env-file .env.preview
~~~

Each app keeps its own manifest, dependencies, build/test declarations, provider requirements and deployment profiles. This workspace supplies the account credentials and environment values used for deployment. See [Configuration](CONFIGURATION.md).

## Identity-dependent apps

For Idea Garden:

1. Configure your Cloudflare account, Supabase project, Identity Hub domain and secrets (see [Configuration](CONFIGURATION.md)).
2. Deploy `identity-hub` to Preview.
3. Add the application origin to `IDENTITY_ALLOWED_APP_ORIGINS` and configure the shared cookie parent domain.
4. Configure the Identity Hub URL/host and Wrangler Service Binding to target the Identity Hub Worker deployed in this account.
5. Deploy and verify `idea-garden`. Run its explicit migration plan/apply operations against your database when required.

## Creating your own apps

Keep each application's manifest, Worker/browser code, build/test declarations, deployment profiles and migrations with its source workspace. Register or add the application according to the [Creator Workspace consumer setup guide](https://github.com/quriospace/creator-workspace/blob/main/governance/CONSUMER_SETUP.md).

## Troubleshooting

- **App not found:** run `npm run cw:apps:list` and check the root workspace registration and source app manifest.
- **App contract fails:** inspect the app's `creatorWorkspaceApp` declaration and run `npm run cw:validate:apps -- --app <app-id>` (for example, `--app identity-hub` or `--app idea-garden`).
- **Provider package cannot resolve:** verify that the app declares the dependency and that workspace preparation/install completed.
- **Deployment targets the wrong account:** check which local env file or GitHub Environment supplied `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
- **Live verification fails:** confirm the deployed URL and that the health endpoint reports the expected app ID and source commit.

## Study Desk

Study Desk is a cloud-first learning workspace with a static Next.js export and a Worker API. Its source, migrations and verification checklist live in `packages/apps/study-desk`. Database migrations are explicit operations; deployment does not apply them. See the app README for commands and validation status.
