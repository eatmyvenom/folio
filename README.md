# JH · Jacob Hagan Photography

Modern editorial portfolio site for Jacob Hagan — wedding, portrait, and event photographer based in Orange County, CA. Live at **<https://jacobh.photos>**. Built as Assignment #6 for his photography class; self-hosted on a Linux box behind nginx + Cloudflare.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Hot-reload is on; edits to TSX, MDX, and CSS rebuild instantly.

## Production build

```bash
npm run build         # compile for production
npm run start         # serve the build at :3000
npm run lint          # eslint
```

## Editing content

See **[CONTENT_GUIDE.md](CONTENT_GUIDE.md)** — written for Jacob, also the canonical reference for any content edits. Covers adding photos to the curated portfolio grid, swapping the hero, editing About / Packages / FAQ / Contact, and photo prep tips.

## Deploying

The runbook for the live deployment is **[DEPLOYMENT.md](DEPLOYMENT.md)** (PM2 + nginx + Cloudflare; reflects what's actually running). The script `scripts/deploy.sh` rsyncs the project to the server, runs `npm ci && npm run build`, and restarts the PM2 process. Recovery details and persistence: **[deploy/persistence.md](deploy/persistence.md)**.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack, RSC) |
| UI | React 19, TypeScript 5 |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) — design tokens in `app/globals.css` `@theme` |
| Content | MDX via [`@next/mdx`](https://www.npmjs.com/package/@next/mdx) for static pages; [`next-mdx-remote`](https://www.npmjs.com/package/next-mdx-remote) for filesystem-loaded shoot stories |
| Photo gallery | [`react-photo-album`](https://www.npmjs.com/package/react-photo-album) for the home strip mosaic |
| Fonts | `next/font/google` — Inter (body) + Bricolage Grotesque (display) |
| Process manager | [PM2](https://pm2.keymetrics.io/) |
| Reverse proxy + SSL | nginx + Cloudflare proxy mode |

## Directory tour

```
app/                  Next.js App Router routes
  page.tsx            Home — Hero, justified-mosaic strip, closing CTA
  portfolio/          Curated grid + filter pills; dynamic shoot story route
  about|packages|
    contact|faq/      MDX content pages
  layout.tsx          Root layout (fonts + Header + Footer + metadata)
  globals.css         Tailwind 4 @theme tokens + base styles

components/           Reusable UI: Hero, FeatureStrip, Lightbox, Gallery,
                      PortfolioFilter, Header, Footer, Monogram, MailtoButton,
                      PhotoSlot, ShootStory

content/              Source content
  copy/               Voice + draft copy (research)
  shoots/             Shoot story MDX (currently empty)

lib/                  Server-only helpers (MDX loader, shoots metadata)

public/
  portfolio/          27 resized JPGs + _manifest.json mapping originals
  about/              jacob.jpg

deploy/               nginx config, Cloudflare notes, persistence + recovery
scripts/              deploy.sh + start.sh
```

## Brand decisions (locked)

- **Email is the only contact channel** anywhere on the site (no Instagram, no phone).
- **No pricing on packages** — every tier reads "Inquire for pricing." Final quote happens via email after a planning call.
- **Title Case** for nav, headlines, and UI labels. Sentence case in body. Small uppercase tracking labels (e.g. `PORTFOLIO · 2024–2026`) are intentional editorial chrome.

## Project docs

- **[CLAUDE.md](CLAUDE.md)** — bootstrap doc for AI/dev sessions resuming the project
- **[CONTENT_GUIDE.md](CONTENT_GUIDE.md)** — content-editing workflow (Jacob-facing)
- **[TODO.md](TODO.md)** — pending work
- **[PLAN.md](PLAN.md)** — original architecture/plan (mostly historical)
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — operational runbook for the live deploy
- **[deploy/persistence.md](deploy/persistence.md)** — production recovery & uptime
- **[deploy/cloudflare.md](deploy/cloudflare.md)** — DNS + SSL setup
- **[deploy/README.md](deploy/README.md)** — supporting deploy notes

## License

Private project. © Jacob Hagan. All photographs © Jacob Hagan, all rights reserved.
