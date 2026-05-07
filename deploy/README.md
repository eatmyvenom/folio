# deploy/

Server-side configuration: nginx reverse proxy + Cloudflare DNS/SSL guidance.

The user runs everything in this directory themselves on their Linux server. Nothing here SSHes anywhere or installs anything for you — these are templates and runbooks.

## Files

| File                  | Purpose                                              |
|-----------------------|------------------------------------------------------|
| `nginx.conf.example`  | Reverse-proxy server block for jh-photo (uses `${DOMAIN}` placeholder) |
| `cloudflare.md`       | Cloudflare DNS + Full(strict) SSL setup, incl. Origin Certificate |

## Prerequisites on the server

- Linux with nginx ≥ 1.25 (older nginx works but the `http2 on;` directive in the example needs to move into `listen … http2`)
- Domain pointing at the server through Cloudflare (proxied / orange cloud) — see `cloudflare.md`
- A Cloudflare Origin Certificate installed at `/etc/nginx/ssl/jh-photo.{cert,key}.pem` — see `cloudflare.md`
- Ports 80 and 443 reachable from the internet (Cloudflare connects to origin on both)
- The Next.js app running on `127.0.0.1:3000` under PM2

## Substituting `${DOMAIN}`

`nginx.conf.example` uses `${DOMAIN}` as a placeholder for your real domain (e.g. `jacobhagan.com`). Pick one of the following before installing:

### Option A — `envsubst` (recommended)

`envsubst` ships with `gettext` (preinstalled on most distros). Listing the var explicitly means nginx variables (`$host`, `$request_uri`, etc.) are left alone:

```bash
DOMAIN=jacobhagan.com envsubst '${DOMAIN}' \
  < deploy/nginx.conf.example \
  | sudo tee /etc/nginx/sites-available/jh-photo >/dev/null
```

### Option B — `sed`

No extra tooling needed:

```bash
sed 's/${DOMAIN}/jacobhagan.com/g' deploy/nginx.conf.example \
  | sudo tee /etc/nginx/sites-available/jh-photo >/dev/null
```

### Option C — hand-edit

Open the file and replace `${DOMAIN}` with your domain. Two occurrences (one per `server_name` line).

## Installing the nginx config

```bash
# 1. Substitute ${DOMAIN} and drop into sites-available (see above)

# 2. Enable the site
sudo ln -s /etc/nginx/sites-available/jh-photo /etc/nginx/sites-enabled/jh-photo

# 3. Validate config and reload
sudo nginx -t
sudo systemctl reload nginx
```

If your distro uses `/etc/nginx/conf.d/` instead of `sites-available`/`sites-enabled` (e.g. RHEL family, default Arch), drop the substituted file in `/etc/nginx/conf.d/jh-photo.conf` and skip the symlink step.

## Firewall

Cloudflare connects to your origin on both 80 (redirect) and 443 (TLS):

```bash
# ufw
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# firewalld
sudo firewall-cmd --add-service=http --permanent
sudo firewall-cmd --add-service=https --permanent
sudo firewall-cmd --reload
```

For tighter security you can restrict :80 and :443 to Cloudflare's published IP ranges only (https://www.cloudflare.com/ips/) — leave that for hardening day, not deploy day.

## Verifying the proxy

```bash
# From the server itself — Next.js should be live on loopback
curl -sI http://127.0.0.1:3000 | head -1

# Origin :443 with Host header (uses CF Origin Cert, so curl needs --insecure unless
# you've added the CF root to your trust store — that's expected)
curl -skI https://127.0.0.1/ -H "Host: jacobhagan.com" | head -3

# From outside, once Cloudflare DNS points at the server
curl -sI https://jacobhagan.com/ | head -3
curl -sI https://jacobhagan.com/ | grep -i cf-ray   # confirms CF is in path
```

## Logs

- nginx access: `/var/log/nginx/access.log`
- nginx error:  `/var/log/nginx/error.log`
- App logs:     `$SERVER_PATH/logs/jh-photo.{out,err}.log` (PM2)

## See also

- `../scripts/deploy.sh` — local → server deploy entry point
- `../ecosystem.config.cjs` — PM2 config
- `cloudflare.md` — Cloudflare DNS, SSL mode, Origin Certificate
