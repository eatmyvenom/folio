# CLAUDE.md

Bootstrap doc for future Claude Code sessions resuming this project. Skim it, jump to the section you need.

## Project

Modern editorial Next.js portfolio site for **Jacob Hagan** (photographer, Orange County, CA). Built for a photography-class assignment (Assignment #6) and deployed live at <https://jacobh.photos>. Self-hosted on Jacob's Linux box behind nginx + Cloudflare. Aesthetic: warm off-white background, bold display type, asymmetric editorial layouts, photo-forward.

## Tech stack

- **Framework:** Next.js 16.2.5 (App Router, Turbopack, RSC)
- **React:** 19.2.4
- **TypeScript:** 5.x
- **Styling:** Tailwind CSS **v4** via `@tailwindcss/postcss`. Design tokens live in `app/globals.css` inside an `@theme` block — there is **no `tailwind.config.ts`** and that's intentional. Don't add one; use `@theme` directives.
- **MDX:** `@next/mdx` for static MDX page files (`app/<route>/page.mdx`); `next-mdx-remote` for filesystem-loaded shoot stories
- **Photo gallery:** `react-photo-album` 3.6.0 (`RowsPhotoAlbum`) — used by the home page Selected Work strip for justified-row mosaic
- **Fonts:** `next/font/google` — Inter (body) + Bricolage Grotesque (display), CSS variables `--font-body` / `--font-display-family`
- **Frontmatter:** `gray-matter` for shoot MDX
- **Lightbox:** native `<dialog>` element, no third-party

## Repository layout

```
app/                  Next.js App Router routes
  layout.tsx          Root layout: fonts, Header, Footer, metadata
  page.tsx            Home (Hero + FeatureStrip + closing CTA)
  globals.css         Tailwind 4 @theme tokens + base styles + dialog::backdrop
  icon.tsx            Generated 32×32 favicon (ImageResponse)
  opengraph-image.tsx Generated 1200×630 OG image
  about/page.mdx      About — personal, first-person
  contact/page.mdx    Contact — mailto button + location + response time
  faq/page.mdx        FAQ — 6 Q&A
  packages/page.mdx   Packages — 3 wedding tiers + 4 portrait, "inquire for pricing"
  portfolio/
    page.tsx          Curated grid + filter pills (CURATED array of 18)
    [slug]/page.tsx   Dynamic shoot story (currently 0 shoots; route 404s)
components/           All TSX UI primitives (see Components below)
content/
  copy/               Research drafts (brand voice, about, packages, faq) — see Voice
  shoots/             Shoot story MDX files (currently empty after sample.mdx removal)
lib/
  mdx.ts              loadShoot(slug) — reads + parses MDX from filesystem
  shoots.ts           getAllShoots() / getShootSlugs() + ShootFrontmatter type
public/
  portfolio/          27 resized JPGs + _manifest.json mapping originals → web names
  about/              jacob.jpg
  shoots/<slug>/      (convention) per-shoot photo subfolders when shoots exist
deploy/               nginx.conf.example, cloudflare.md, persistence.md, README.md
scripts/              deploy.sh, start.sh, README.md
mdx-components.tsx    REQUIRED at project ROOT (not under app/) per Next.js convention
ecosystem.config.cjs  PM2 config for production runtime
next.config.ts        createMDX() + pageExtensions ['ts','tsx','md','mdx']
postcss.config.mjs    Tailwind 4 plugin
eslint.config.mjs     next/core-web-vitals + react-hooks
```

## Components

All under `components/`:

- **`Hero`** — asymmetric home hero. 12-col grid on desktop, single column mobile. Fluid `clamp()` headline. Photo on right (4:5 portrait slot). Photo source: `couple-02.jpg`.
- **`FeatureStrip`** *(client)* — home Selected Work strip. Wraps `RowsPhotoAlbum` from `react-photo-album` with `defaultContainerWidth={1120}` (required for SSR — without it the album renders empty until hydration). Owns `openIndex` state for the Lightbox. Auto-derives ARIA `label` per photo.
- **`Lightbox`** *(client)* — native `<dialog>` modal. Browser handles focus trap, focus return on close, ESC. We add backdrop click, close button, prev/next arrows + keyboard nav, caption with index. Reusable: `{ photos, openIndex, onClose }` API.
- **`Gallery`** — masonry grid (CSS `columns-1 sm:columns-2 lg:columns-3`). Used inside `PortfolioFilter`.
- **`PortfolioFilter`** *(client)* — 5 filter pills (`All / Couples / Portraits / Engagements / Creative`) above the gallery. Filters `CURATED` by `label` field. Counts in pill text. `Portraits` rolls up `portrait | headshot | grad` labels. `aria-pressed` reflects active state.
- **`Header`** *(client)* — sticky top nav. Scroll triggers `bg-bg/75 backdrop-blur-md`. Mobile hamburger opens a fullscreen overlay with body scroll lock + Esc-to-close. Route-change reset uses the snapshot pattern (no setState-in-effect cascade).
- **`Footer`** — brand mark, email only (no Instagram, no phone, no socials per locked decision), inline quick nav, copyright.
- **`MailtoButton`** *(client)* — clickable mailto button. Exists as a TSX component (not inline MDX `<a>`) because **Tailwind 4 doesn't reliably scan dynamic JSX inside MDX in this stack** — so the mailto styles weren't getting emitted for the contact page CTA. Components in `components/` are scanned correctly.
- **`Monogram`** — `JH` lockup, two variants (`mark` for header, `lockup` for hero/footer use).
- **`PhotoSlot`** — image container with paper-toned placeholder when `src` is absent. Used by Hero, Gallery tiles, and ShootStory.
- **`ShootStory`** — visual shell for `/portfolio/[slug]` shoot pages (currently unused — no shoots yet, but route + component intact for future use).

## MDX configuration

- Custom MDX components are configured in **`mdx-components.tsx` at the project root** (Next.js convention for App Router + `@next/mdx`). Don't move it under `app/`.
- The component overrides are exported as both `mdxComponents` (the static map) and `useMDXComponents()` (the hook the framework expects). Both reference the same object.
- The `<a>` override **honors a consumer-provided `className`** so MDX inline links can opt out of the default editorial underline style. Internal links route through `next/link`; external open in a new tab with safe rel.

## Design tokens

In `app/globals.css` `@theme` block — Tailwind 4 utilities derive from them:

| Token | Value | Utility |
|---|---|---|
| `--color-bg` | `#fafaf9` | `bg-bg`, `text-bg`, `border-bg` |
| `--color-ink` | `#0a0a0a` | `bg-ink`, `text-ink` |
| `--color-muted` | `#525252` | `text-muted` |
| `--color-subtle` | `#a8a29e` | `border-subtle/30`, `text-subtle` |
| `--color-paper` | `#f4f4f0` | `bg-paper` |
| `--font-sans` | Inter stack | `font-sans` |
| `--font-display` | Bricolage stack | `font-display` |

`dialog::backdrop` is set explicitly in the same file (Tailwind 4's `backdrop:` variant doesn't emit it in our setup).

## Voice / brand

`content/copy/brand.md` is the **research draft** — start there for tone, vocabulary, copy options. **The live MDX pages are authoritative now**, though, since we've been editing them directly during build. If brand.md and `app/<page>/page.mdx` disagree, trust the live page.

Locked-in decisions (don't undo without checking with the user):

- **Email only.** No Instagram, no phone, no socials anywhere on the site. Footer = brand mark + email + nav + copyright.
- **No pricing.** Packages page says `Inquire for pricing` per tier. No `$X` numbers, no `$/mile`, no retainer percentages anywhere.
- **Title Case** for nav, headlines, UI chrome. Tracking-uppercase chrome labels (e.g. `PORTFOLIO · 2024–2026`, `TIER 01`, `MORE SOON`) stay all-caps via CSS.
- **Em-dashes**: removed from prose where they read decorative. Kept where they're functional (list separators in markdown bullets, footer chrome). If the user asks for a sentence rewrite and you're tempted to use `—`, prefer a comma, period, or colon instead.

## Photo workflow

- All photos in `public/portfolio/` are 2400px on the long edge, sRGB, metadata stripped via `exiftool -all=`. See `CONTENT_GUIDE.md` §1 for the full prep recipe (Lightroom export preset + `sips`/`exiftool` one-liner).
- Filenames are descriptive lowercase-hyphenated (`couple-04.jpg`, `engagement-02.jpg`, `creative-portrait-01.jpg`). The `public/portfolio/_manifest.json` maps each web name back to Jacob's archive path.
- Curated grid has 18 of the 27 archive photos wired in. `app/portfolio/page.tsx` `CURATED` array is the single source of truth.
- Hero photo is `couple-02.jpg`. Featured strip: `couple-04`, `portrait-09`, `engagement-02`, `creative-portrait-02`.
- About photo is `public/about/jacob.jpg` (1920×2400).

## Layout gotchas

- **Hero** uses `text-[clamp(2.75rem,8vw,5.75rem)]` for the headline — fluid, scales with viewport. Don't replace with a fixed `text-6xl`.
- **About page** uses a 60/40 grid that stacks on portrait viewports; the photo is sticky-vertical-center on `md:` and above.
- **Filter pills** (`PortfolioFilter`) filter the CURATED array client-side using React state. No URL query param. Switching is instant.
- **Lightbox backdrop** dimming is via the explicit `dialog::backdrop` CSS rule in `globals.css`. If you find a way to make Tailwind 4's `backdrop:` variant emit, you can remove that.
- **Mailto styling.** If you need a mailto button on a page, use `<MailtoButton email="…" />`. Don't inline `<a className="bg-ink ...">` in MDX — Tailwind won't scan it reliably.
- **`react-photo-album` SSR.** `RowsPhotoAlbum` ships an empty `<div>` in SSR unless `defaultContainerWidth` is set. We use `1120` for the home strip. Match the actual container width of any new use.

## Running locally

```bash
npm install
npm run dev          # localhost:3000, hot-reload
npm run build        # production build
npm run start        # serve the build at :3000
npm run lint         # eslint
```

## Deployment

Operational runbook for the live deploy: **[DEPLOYMENT.md](DEPLOYMENT.md)** — reflects the actual running stack (PM2 + nginx + Cloudflare, served from `127.0.0.1:8091` proxied by nginx :80, Cloudflare in flexible mode). Read this first if you're redeploying, debugging, or rolling back.

Supporting docs:
- **[deploy/persistence.md](deploy/persistence.md)** — recovery + uptime + log rotation
- **[deploy/cloudflare.md](deploy/cloudflare.md)** — DNS + SSL setup
- **[deploy/README.md](deploy/README.md)** — supporting deploy notes

The deploy script `scripts/deploy.sh` does rsync → `npm ci` → `npm run build` → `pm2 restart jh-photo`.

## Adding content

End-user content workflow lives in **[CONTENT_GUIDE.md](CONTENT_GUIDE.md)** — that file is written for Jacob, but it's also the right reference for any content edits.

## Open work

See **[TODO.md](TODO.md)**. As of last update: more engagement + creative photos pending in the curated grid; assignment-submission steps (250-word reflection PDF, incognito test, file-naming) still open.

## Cross-references

- **[CONTENT_GUIDE.md](CONTENT_GUIDE.md)** — Jacob-facing content workflow
- **[TODO.md](TODO.md)** — pending work
- **[PLAN.md](PLAN.md)** — original architecture/plan doc (now mostly historical; site has diverged from a few details — TW4 + mdx-components root location are the main ones)
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — operational runbook
- **[deploy/persistence.md](deploy/persistence.md)** — production recovery
- **[README.md](README.md)** — human-readable project intro
