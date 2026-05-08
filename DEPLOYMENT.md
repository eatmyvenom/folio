# Deployment runbook — jh-photo

Operational reference for the live deployment of **jacobh.photos**. Reflects what's actually running, not the original plan. If you're redeploying, debugging, or rolling back, work from this file.

---

## 1. Overview

```
browser ──HTTPS──▶ Cloudflare (edge cert)
                       │
                       │  HTTP (Flexible mode)
                       ▼
                  server3 (<ORIGIN_IP>)
                       │
                       │  nginx :80  (proxy_pass)
                       ▼
                  127.0.0.1:8091
                       │
                       │  pm2 fork: `npm start`
                       ▼
                  Next.js 16 (next start)
```

- **Public URL**: <https://jacobh.photos>
- **Origin**: `server3` — Ubuntu 24.04, public IP `<ORIGIN_IP>`, hostname `<HOSTNAME>`
- **TLS**: terminated at Cloudflare's edge (Flexible). CF → origin is plaintext on :80.

---

## 2. Server prerequisites

Connect: `ssh server3` (alias resolves to `eatmyvenom@<ORIGIN_IP>`). Sudo is interactive (password required).

The bootstrap that's already been run on `server3`:

```bash
# nvm + Node 24 LTS-ish
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"
nvm install 24
nvm alias default 24      # node 24.15.0 currently

# PM2
npm install -g pm2        # 7.0.1 currently

# nginx (Ubuntu stock)
sudo apt install -y nginx # 1.24.0
```

> **Non-interactive SSH gotcha**: `~/.zshrc` sources nvm, but `ssh server3 'pm2 list'` gets a non-interactive shell that *doesn't* read zshrc. Always prefix:
> ```bash
> ssh server3 'export NVM_DIR=$HOME/.nvm && . $NVM_DIR/nvm.sh && pm2 list'
> ```

---

## 3. Deploying updates

### Canonical: canned script (from local Mac)

```bash
SERVER=server3 SERVER_PATH='~/jh-photo' bash scripts/deploy.sh
```

This rsyncs, runs `npm ci && npm run build`, and `pm2 restart jh-photo`.

### Manual equivalent

```bash
# from local
rsync -avz --delete \
  --exclude={node_modules,.next,.git,.DS_Store,logs} \
  ./ server3:~/jh-photo/

# on server3
ssh server3
cd ~/jh-photo
export NVM_DIR=$HOME/.nvm && . $NVM_DIR/nvm.sh
npm ci
npm run build
pm2 restart jh-photo
```

`scripts/start.sh` is for **manual restarts after a reboot** — not for deploys. It sources nvm and either starts or restarts the PM2 app from `ecosystem.config.cjs`.

---

## 4. First-time setup checklist

These are the steps already executed for `server3`. Reproduce in order on any new box.

1. **Install Node + PM2** (see § 2).
2. **Rsync code**: `rsync -avz --delete --exclude={node_modules,.next,.git} ./ server3:~/jh-photo/`.
3. **Install + build** on server: `cd ~/jh-photo && npm ci && npm run build`.
4. **Start under PM2**: `pm2 start ecosystem.config.cjs && pm2 save`. Confirms binding to `127.0.0.1:8091`.
5. **Render nginx config** (substitute `${DOMAIN}`):
   ```bash
   DOMAIN=jacobh.photos envsubst '${DOMAIN}' \
     < deploy/nginx.conf.example \
     > deploy/nginx.conf.jacobh
   ```
6. **Install nginx site**:
   ```bash
   sudo cp deploy/nginx.conf.jacobh /etc/nginx/sites-available/jh-photo
   sudo ln -sf /etc/nginx/sites-available/jh-photo /etc/nginx/sites-enabled/jh-photo
   sudo nginx -t && sudo nginx -s reload
   ```
7. **Cloudflare**: A record `jacobh.photos` → `<ORIGIN_IP>`, proxy ON (orange cloud). SSL/TLS mode: **Flexible**. No origin cert needed.

---

## 5. nginx layout on server3

| What                    | Where                                          |
|-------------------------|------------------------------------------------|
| Site config (canonical) | `/etc/nginx/sites-available/jh-photo` (root-owned) |
| Site enabled via        | symlink at `/etc/nginx/sites-enabled/jh-photo` |
| Other enabled sites     | `lrc` (lightroom-gallery static dir), `open-webui` |
| Disabled                | `default` exists in sites-available but **not** enabled |

Inspect the live, fully-rendered config: `sudo nginx -T`.
Reload safely: `sudo nginx -t && sudo nginx -s reload` (always test first).

---

## 6. Cloudflare config

Currently **Flexible** SSL: browser↔CF over HTTPS, CF↔origin over plain HTTP on :80. No origin cert.

To harden later (Full or Full strict): generate a Cloudflare Origin Certificate, add a `:443` server block to nginx, redirect `:80 → :443`. Step-by-step in [`deploy/cloudflare.md`](deploy/cloudflare.md).

---

## 7. Process management (PM2 cheatsheet)

Always source nvm first if you're in a fresh non-interactive shell:
`export NVM_DIR=$HOME/.nvm && . $NVM_DIR/nvm.sh`.

```bash
pm2 list                 # all PM2-managed apps
pm2 logs jh-photo        # tail stdout+stderr
pm2 logs jh-photo --lines 200 --nostream   # last 200, then exit
pm2 restart jh-photo     # reuse existing config
pm2 stop jh-photo        # stop without removing
pm2 delete jh-photo      # remove from list (then start fresh from ecosystem)
pm2 save                 # persist current list to ~/.pm2/dump.pm2
```

Logs (rotated by PM2 settings, or `pm2 install pm2-logrotate`):
- `~/jh-photo/logs/jh-photo.out.log`
- `~/jh-photo/logs/jh-photo.err.log`

**Boot persistence is NOT enabled.** After a reboot, run `bash ~/jh-photo/scripts/start.sh`. To switch to systemd, see [`deploy/persistence.md`](deploy/persistence.md).

---

## 8. Fallback deploys

Two managed-hosting deploys exist as fallbacks alongside the self-hosted primary. Both are auto-built from the local repo via CLI; neither is wired to a git remote yet.

| Mirror | URL | CLI |
|---|---|---|
| **Vercel** | <https://portfolio-site-beige-gamma.vercel.app> (production alias) | `npx vercel@latest deploy --prod --yes` |
| **Netlify** | <https://jh-photo-mirror.netlify.app> | `npx netlify-cli@latest deploy --build --prod` |

Both projects are linked to the local checkout (`.vercel/` and `.netlify/` are gitignored). To redeploy after local changes: run the appropriate CLI from the project root. First-time setup needs an interactive browser login (`vercel login` / `netlify login`); subsequent deploys reuse the cached token.

Vercel rejects `next-mdx-remote` < 6.0.0 at preflight — that's why the dependency is pinned to `^6`. Don't downgrade.

If the primary is unreachable for any reason (server outage, network filtering, expired cert), point inbound traffic at one of the mirrors. They run the same code as `main` at the time of last deploy — there's no automated sync, so a stale mirror will reflect whichever version was last pushed via CLI.

---

## 9. Troubleshooting

| Symptom | First check | Likely cause / fix |
|---|---|---|
| **502 Bad Gateway** | `pm2 list`, then `pm2 logs jh-photo` | App crashed or didn't start. Verify `ss -tlnp \| grep 8091` shows node listening. |
| **Site loads, images don't** | `curl -I -H "Host: jacobh.photos" http://127.0.0.1/_next/image?url=%2Fportfolio%2Fcouple-04.jpg&w=1080&q=75` from server | If origin returns 200 but public URL doesn't → CF cache or SSL mode mismatch. Purge CF cache; verify Flexible mode. |
| **TLS handshake fails from one network** | Try a different network (mobile hotspot) | Corporate firewall doing TLS interception or category-blocking the domain. Not server-fixable; route around or use one of the fallback deploys (§8). |
| **`pm2: command not found` over SSH** | Yes you forgot — | `export NVM_DIR=$HOME/.nvm && . $NVM_DIR/nvm.sh` first. |
| **nginx config conflict** | `sudo nginx -T \| grep -E "(server_name\|listen\|default_server)"` | Another site (`lrc`, `open-webui`) claiming default_server or the same hostname. |
| **Build OOM during `npm run build`** | `free -h` during build | server3 has limited RAM. Build locally, rsync `.next/` over (remove the exclude in deploy.sh) — or add swap. |

---

## 10. Rollback

The fastest path is git-side:

```bash
# locally
git log --oneline -10
git checkout <good-sha>
SERVER=server3 SERVER_PATH='~/jh-photo' bash scripts/deploy.sh
git checkout main         # back to head when done
```

Server-side fallback if the local checkout is unavailable: `~/jh-photo/.next/` is the build output; if you keep a copy of the previous build (`mv .next .next.prev` before `npm run build`), you can swap back with `mv .next.prev .next && pm2 restart jh-photo`. Not automated — do it before risky deploys.

---

## 11. Backup / disaster recovery

- **Code**: in git, locally + on `server3:~/jh-photo`. Push regularly.
- **Photos**: master copies are the originals on Jacob's Mac at `~/Desktop/folio/FixedSize/` (per `_manifest.json`). The repo's `public/portfolio/` contains the resized derivatives that ship to the site.
- **Cloudflare config**: minimal — A record + Flexible SSL. Trivially recreatable.
- **Server lost?** Provision new box, run § 4 first-time setup. Total time ≤ 30 minutes assuming fresh Ubuntu + the photos already in git.

---

## 12. Security notes

- **CF Flexible** = CF↔origin is plaintext HTTP. Anyone with the origin IP (`<ORIGIN_IP>`) can hit nginx directly, bypassing Cloudflare. Static portfolio content makes the risk minor.
- **Future hardening** (in priority order):
  1. Cloudflare Origin Certificate + nginx `:443` + Full(strict) — eliminates plaintext hop.
  2. Authenticated Origin Pulls — origin only accepts CF-signed connections.
  3. UFW / iptables to allow `:80`/`:443` only from Cloudflare's published IP ranges.
- Sudo on `server3` requires interactive password — stay that way.

---

## 13. References

- [`deploy/nginx.conf.example`](deploy/nginx.conf.example) — source template (uses `${DOMAIN}`)
- [`deploy/cloudflare.md`](deploy/cloudflare.md) — DNS + Origin Cert path for hardening
- [`deploy/persistence.md`](deploy/persistence.md) — manual-restart vs systemd for boot persistence
- [`deploy/README.md`](deploy/README.md) — install steps for the nginx config
- [`scripts/deploy.sh`](scripts/deploy.sh) — local → server deploy entry point
- [`scripts/start.sh`](scripts/start.sh) — post-reboot restart
- [`ecosystem.config.cjs`](ecosystem.config.cjs) — PM2 config (port 8091, fork, 512M cap)
