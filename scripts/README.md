# scripts/

Operational scripts for deploying jh-photo to a Linux server.

## `deploy.sh`

One-shot deploy: rsyncs source → server, runs `npm ci`, `npm run build`, then starts/restarts the app under PM2.

### Prerequisites

**On your local machine:**
- `bash`, `rsync`, `ssh`
- The repo cloned locally (run the script from anywhere; it resolves the project root from its own path)

**On the server:**
- Node.js (LTS, ≥ 18 — Next.js 14 requires it)
- `npm`
- `pm2` installed globally: `npm i -g pm2`
- (One-time) `pm2 startup` run as the deploy user so PM2 survives reboots — follow the command it prints. Then `pm2 save` after the first deploy.
- SSH access from your local machine (key auth strongly recommended)
- Write permission on `$SERVER_PATH`

### Required env vars

| Var           | Example                | What it is                                                  |
|---------------|------------------------|-------------------------------------------------------------|
| `SERVER`      | `home` or `jacob@1.2.3.4` | SSH target — alias from `~/.ssh/config` or `user@host`   |
| `SERVER_PATH` | `/srv/jh-photo`        | Absolute path on the server where the app lives             |

### Optional env vars

| Var          | Default     | What it is                                  |
|--------------|-------------|---------------------------------------------|
| `APP_NAME`   | `jh-photo`  | PM2 app name — must match `ecosystem.config.cjs` |
| `SSH_OPTS`   | (empty)     | Extra ssh options, e.g. `-p 2222`           |
| `RSYNC_OPTS` | (empty)     | Extra rsync options, e.g. `--dry-run`       |

### Usage

```bash
# First time on a fresh server: ssh in, mkdir -p $SERVER_PATH, then:
SERVER=home SERVER_PATH=/srv/jh-photo ./scripts/deploy.sh

# Subsequent deploys: same command. The script detects an existing PM2 app and restarts it.
SERVER=home SERVER_PATH=/srv/jh-photo ./scripts/deploy.sh

# Dry run (preview what rsync would copy):
SERVER=home SERVER_PATH=/srv/jh-photo RSYNC_OPTS="--dry-run -v" ./scripts/deploy.sh
```

### What gets excluded from rsync

- `.git/`
- `node_modules/`
- `.next/`
- `logs/`
- `.env*.local`
- `.DS_Store`

`node_modules` is rebuilt on the server via `npm ci` so the lockfile is the source of truth. `.next/` is rebuilt by `npm run build`.

### First-run checklist on a fresh server

```bash
ssh $SERVER
sudo mkdir -p /srv/jh-photo && sudo chown $USER:$USER /srv/jh-photo
node -v          # confirm ≥ 18
npm i -g pm2
pm2 startup      # prints a sudo command — run it
exit
```

Then run `deploy.sh` from your local machine. After the first successful deploy, run `pm2 save` once on the server (the script does this automatically) so PM2 resurrects the app on reboot.

## `ecosystem.config.cjs` (project root)

PM2 config consumed by `pm2 start ecosystem.config.cjs`. App name `jh-photo`, fork mode, single instance, 512M memory cap, logs in `./logs/`. See the file's header comment for the full inventory.
