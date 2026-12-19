# deploy

templates for a self-hosted install next to other apps on one VPS. they hold placeholders,
replace them when installing: `{{DOMAIN}}`, `{{APP_DIR}}`, `{{PORT}}`, `{{USER}}` (the app's system user), `{{BACKUP_DIR}}`,
`{{OTHER_DEPLOY}}` (path of the other app's deploy script).

| file | installed as |
| :--- | :--- |
| `tsubomi-deploy` | `/usr/local/bin/tsubomi-deploy` |
| `tsubomi-deploy-ssh` | `/usr/local/bin/tsubomi-deploy-ssh`, forced command of the CI key |
| `tsubomi.service` | `/etc/systemd/system/tsubomi.service` |
| `tsubomi-pg-backup` (+ `.service`, `.timer`) | `/usr/local/bin/`, `/etc/systemd/system/` |
| `sudoers` | `/etc/sudoers.d/tsubomi` |
| `nginx.conf` | `/etc/nginx/sites-available/tsubomi` |

## layout

```
{{APP_DIR}}/repo            clone of this repository (worktrees come from it)
{{APP_DIR}}/releases/<sha>-<content sha>  one build per app and content commit, last 3 kept
{{APP_DIR}}/current         symlink to the live release
{{APP_DIR}}/previous        symlink to the release before it
{{APP_DIR}}/shared/.env     DATABASE_URL, NUXT_APP_SECRET, CONTENT_REPO_URL, CONTENT_REPO_TOKEN
```

the build runs in a `systemd-run --user --scope` capped at 2G with `nice` and `ionice`, so the app user
needs linger (`loginctl enable-linger {{USER}}`). it refuses to build while another app's deploy runs.

## deploy a new version

Actions, **Deploy**, Run workflow on `main` with `deploy`. if `prisma/migrations` changed since the live
release, the run waits for approval in the `production-migrations` environment first.
after going live it checks `/api/health`, the login page and that content needs a session;
on failure it switches back to the previous release.

## roll back

Actions, **Deploy**, Run workflow with `rollback`. or on the server: `tsubomi-deploy rollback`.
migrations stay additive, so the previous release runs on the newer schema.

## update content

push to the content repository (files under its `content/` folder), or edit in the content editor,
then run a deploy: content is read at build time, and the release name holds the content commit,
so a new content commit builds a new release even when the app is unchanged.

## content editor

Nuxt Studio at `/_studio`, mentor only: the sidebar link "Редагувати курс" signs in through the app
session (`/api/studio/enter`). Publish commits straight to the content repository's `main`; the site
changes after the next deploy. Set in `shared/.env`:

- `STUDIO_REPO_OWNER`, `STUDIO_REPO_NAME`: the content repository (read at build time)
- `NUXT_STUDIO_AUTH_SESSION_SECRET`: `openssl rand -hex 32`
- `NUXT_STUDIO_GIT_GITHUB_TOKEN`: fine-grained token, content repository only, Contents read and write

without them the link is hidden and the editor stays off. `STUDIO_REPO_*` are read at build time:
a deploy reuses an already built release, so they take effect with the next app or content commit.

## accounts

on the server, as the app user, in a terminal: `tsubomi-deploy seed`. it asks for both accounts
and never writes them to a file.

## repository secrets

`VPS_SSH_KEY` (private key, its public half in `authorized_keys` with
`command="/usr/local/bin/tsubomi-deploy-ssh",restrict`), `VPS_HOST` (`user@host`), `VPS_KNOWN_HOSTS`, `SITE_URL`.
environments: `production`, `production-migrations` (required reviewer).

## logs

```
journalctl -u tsubomi -f                      app
journalctl -u tsubomi-pg-backup               backups
{{APP_DIR}}/releases/<release>/build.log      build output of a release
```
