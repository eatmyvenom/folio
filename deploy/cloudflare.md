# Cloudflare DNS + SSL setup

Target setup: Cloudflare proxies traffic, **Full (strict)** SSL mode, origin terminates TLS using a Cloudflare-issued Origin Certificate. End-to-end HTTPS, no Let's Encrypt needed on the server.

Total time: ~10 minutes.

## Prerequisites

- Domain already onboarded to Cloudflare (registrar nameservers point at `*.ns.cloudflare.com`). If not, add the site in the Cloudflare dashboard first and update NS records at the registrar.
- Server has a stable public IPv4 (and optionally IPv6).
- Ports 80 and 443 reachable from the internet.

---

## 1. DNS — point the domain at the server

Cloudflare dashboard → your zone → **DNS → Records → Add record**.

| Type    | Name | Target          | Proxy status         |
|---------|------|-----------------|----------------------|
| `A`     | `@`  | server's IPv4   | **Proxied** (orange) |
| `CNAME` | `www`| `jacobhagan.com`| **Proxied** (orange) |

If the server has IPv6, add an `AAAA` record alongside the `A` (also proxied).

The orange cloud is the entire point — DNS-only (grey cloud) bypasses Cloudflare and your origin IP becomes public.

---

## 2. SSL/TLS mode — set to **Full (strict)**

Cloudflare dashboard → **SSL/TLS → Overview → Configure**.

Choose **Full (strict)**.

| Mode             | What it does                                             | Verdict for us         |
|------------------|----------------------------------------------------------|------------------------|
| Off              | No HTTPS                                                 | No                     |
| Flexible         | Browser↔CF over HTTPS, CF↔origin plaintext              | No — redirect loops, mixed content |
| Full             | End-to-end HTTPS, origin cert can be self-signed/expired | No — accepts any cert  |
| **Full (strict)**| End-to-end HTTPS, origin cert must be valid CA-signed    | **Yes** — what we want |

"Full (strict)" requires a valid origin cert. The CF Origin Certificate (next step) satisfies this because Cloudflare itself trusts certs from its own internal CA.

---

## 3. Generate a Cloudflare Origin Certificate

Cloudflare dashboard → **SSL/TLS → Origin Server → Create Certificate**.

1. **Private key type**: RSA (2048) — default. ECDSA also fine if you prefer.
2. **Hostnames**: prefilled with `jacobhagan.com, *.jacobhagan.com`. Leave as-is.
3. **Certificate Validity**: 15 years — default.
4. Click **Create**.

Cloudflare shows the certificate and private key **once** — copy both immediately.

### Install on the server

```bash
sudo mkdir -p /etc/nginx/ssl
sudo chmod 700 /etc/nginx/ssl

# Paste the "Origin Certificate" block (PEM) into:
sudoedit /etc/nginx/ssl/jh-photo.cert.pem

# Paste the "Private key" block (PEM) into:
sudoedit /etc/nginx/ssl/jh-photo.key.pem

# Lock the key down
sudo chown root:root /etc/nginx/ssl/jh-photo.*
sudo chmod 600 /etc/nginx/ssl/jh-photo.key.pem
sudo chmod 644 /etc/nginx/ssl/jh-photo.cert.pem
```

These paths are exactly what `deploy/nginx.conf.example` references — no edits to the nginx file needed for the cert.

---

## 4. (Optional but recommended) Authenticated Origin Pulls

Locks the origin to only accept connections from Cloudflare. Cloudflare presents a client cert; nginx verifies it.

1. Cloudflare dashboard → **SSL/TLS → Origin Server → Authenticated Origin Pulls** → enable.
2. Download the CF root cert: <https://developers.cloudflare.com/ssl/static/authenticated_origin_pull_ca.pem>
3. On the server:

   ```bash
   sudo curl -fsSL \
     https://developers.cloudflare.com/ssl/static/authenticated_origin_pull_ca.pem \
     -o /etc/nginx/ssl/cloudflare-authenticated-origin-pull-ca.pem
   sudo chmod 644 /etc/nginx/ssl/cloudflare-authenticated-origin-pull-ca.pem
   ```

4. In `nginx.conf.example`, uncomment the two `ssl_client_certificate` / `ssl_verify_client` lines in the :443 block, re-run substitution, `nginx -t`, reload.

After this, only Cloudflare can hit your origin on :443. Direct hits (e.g. `curl https://<server-ip>`) will be rejected at TLS handshake.

---

## 5. Edge settings — turn on the obvious wins

Cloudflare dashboard → **SSL/TLS → Edge Certificates**:

- **Always Use HTTPS** → On (302s plain HTTP at the edge so origin barely sees :80).
- **Automatic HTTPS Rewrites** → On (rewrites mixed-content `http://` references inside HTML).
- **Minimum TLS Version** → 1.2 (or 1.3 if you don't need legacy clients).

---

## 6. (Optional) Cache static assets at the edge

Cloudflare dashboard → **Caching → Cache Rules → Create rule**.

- **Match**: `(http.request.uri.path contains "/_next/static/") or (http.request.uri.path.extension in {"jpg" "jpeg" "png" "webp" "avif" "woff2"})`
- **Then**: Cache eligibility = Eligible for cache; Edge TTL = "Override origin" → 1 month.

The nginx config already emits `Cache-Control` headers Cloudflare honors by default, so this rule is belt-and-braces. Skip if you'd rather not.

(Page Rules also work, but Cloudflare is sunsetting them in favor of Cache Rules.)

---

## 7. Verification

```bash
# DNS resolves to a Cloudflare IP (104.x.x.x / 172.x.x.x), not your server
dig +short jacobhagan.com

# HTTPS works, no cert warnings
curl -sI https://jacobhagan.com/ | head -3

# Cloudflare is in the path
curl -sI https://jacobhagan.com/ | grep -i cf-ray

# Origin really is using TLS (not Flexible mode)
curl -sI https://jacobhagan.com/cdn-cgi/trace
# Look for `tls=on` in the body of /cdn-cgi/trace
```

If `cf-ray` is present and `cdn-cgi/trace` shows `tls=on`, you're on Full (strict) end-to-end.

---

## Appendix: cloudflared tunnel (alternative path)

If the server is behind CGNAT or has no static public IP, skip nginx + DNS and use a Cloudflare Tunnel:

```bash
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 \
  -o cloudflared
sudo install cloudflared /usr/local/bin/cloudflared

cloudflared tunnel login                                # opens a browser
cloudflared tunnel create jh-photo
cloudflared tunnel route dns jh-photo jacobhagan.com

sudo mkdir -p /etc/cloudflared
sudo tee /etc/cloudflared/config.yml >/dev/null <<'EOF'
tunnel: jh-photo
credentials-file: /root/.cloudflared/<TUNNEL_UUID>.json
ingress:
  - hostname: jacobhagan.com
    service: http://127.0.0.1:3000
  - service: http_status:404
EOF

sudo cloudflared service install
sudo systemctl enable --now cloudflared
```

With a tunnel, nginx and the Origin Certificate aren't needed — `cloudflared` connects to `127.0.0.1:3000` directly and Cloudflare takes care of TLS at the edge. Trade-off: extra process, extra hop. Use only if a public IP isn't an option.
