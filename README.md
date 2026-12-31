# Dhairya workspace

An independently operated workspace for discovering applications across a registered workspace graph, then building, testing and deploying them.

This repository owns its application source, infrastructure targets, configuration and deployment credentials. Creator Workspace supplies the shared platform. Apps maintained in other registered workspaces can be deployed to infrastructure owned here.

## Get started

Keep this repository beside a checkout of Creator Workspace at ../creator-workspace. See [Workspace setup](docs/GETTING_STARTED.md).

Copy .env.sample to .env.preview and replace the placeholders, then run:

~~~sh
npm ci
npm run validate
npm run cw:apps:list
npm run studydesk:validate
npm run identity:deploy:dry-run
npm run identity:deploy
npm run studydesk:resolve
npm run studydesk:test
npm run studydesk:build
~~~

The root validate command checks this workspace contract, every discovered npm package and every discovered application in this workspace. It does not validate the separately registered Creator Workspace checkout or deploy apps or run live tests.

Preview-specific Study Desk and deployment shortcuts use .env.preview. Use the general cw:* scripts to operate any app by ID, including apps owned by Creator Workspace:

~~~sh
npm run cw:workflow:deploy -- --app identity-hub --profile preview --env-file .env.preview
npm run cw:workflow:deploy -- --app idea-garden --profile preview --env-file .env.preview
~~~

See [App operations](docs/DEVELOPMENT.md).

## Ownership and configuration

Application source, manifests, dependencies, tests and migrations stay with the owning app. This repository supplies the infrastructure and credentials used to operate selected apps. See [Architecture](docs/ARCHITECTURE.md) and [Configuration](docs/CONFIGURATION.md).

Applications using shared identity require Identity Hub to be deployed and configured first.

## Documentation

Start with [Agent instructions](AGENTS.md) or the [documentation index](docs/README.md).
