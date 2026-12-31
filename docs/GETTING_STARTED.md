# Setup

## Workspace checkout

Keep this repository beside Creator Workspace:

~~~sh
mkdir -p ~/projects/workspaces
cd ~/projects/workspaces
git clone https://github.com/quriospace/creator-workspace.git
git clone <your-repository-url> creator-workspace-kit
cd creator-workspace-kit
~~~

The root `package.json` registers the sibling checkout at `../creator-workspace` on `main`. Keep it on that branch and fast-forward it before working.

## Install dependencies

Each repository has its own dependency graph and lockfile:

~~~sh
cd ../creator-workspace
git switch main
git pull --ff-only origin main
npm ci
cd ../creator-workspace-kit
npm ci
~~~

Use `npm install` only when intentionally changing this repository's lockfile, and commit the manifest and lockfile together. Do not copy platform packages here or combine lockfiles.

For the platform's workspace discovery and preparation behavior, see [Creator Workspace's workspace model](https://github.com/quriospace/creator-workspace/blob/main/docs/WORKSPACES.md).

## Configure deployment environments

Create GitHub Environments named exactly `Development` and `Production`. Add the consumer-specific variables and secrets listed in [Configuration](CONFIGURATION.md) to both, using separate resources and credentials. Configure Production reviewers according to your deployment policy.

Creator Workspace is public and the registered sibling checkout is fetched from `main`.

## First app operations

Copy `.env.sample` to `.env.preview` and replace every placeholder. Preview shortcuts use that file:

~~~sh
npm run cw:apps:list
npm run identity:deploy:dry-run
npm run identity:deploy
npm run studydesk:resolve
npm run studydesk:test
npm run studydesk:build
~~~

See [App operations](DEVELOPMENT.md) for the consumer script examples and [Configuration](CONFIGURATION.md) for required values.
