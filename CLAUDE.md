# CLAUDE.md

Bootstrap doc for future Claude Code sessions resuming this project. Skim it, jump to the section you need.

## Project

Modern editorial Next.js portfolio site for **Jacob Hagan** (photographer, Orange County, CA). Deployed live at <https://jacobh.photos>. Self-hosted on Jacob's Linux box behind nginx + Cloudflare, with managed mirrors on Vercel and Netlify. Aesthetic: warm off-white background, bold display type, asymmetric editorial layouts, photo-forward.

## Current state

What's actually shipped as of last commit:

- **Live URL**: <https://jacobh.photos> (Cloudflare + nginx + PM2; see `DEPLOYMENT.md`)
- **Fallback deploys**: <https://portfolio-site-beige-gamma.vercel.app> · <https://jh-photo-mirror.netlify.app>
- **Pages live**: home, `/portfolio` (curated grid + filter pills), `/about`, `/packages`, `/contact`, `/faq`. The `/portfolio/[slug]` dynamic route exists in code but currently 0 shoots are published.
- **Photos**: 27 of Jacob's photos in `public/portfolio/` at 2400px long edge. 18 wired into the curated grid. 4 on the home Selected Work strip. 1 personal photo at `public/about/jacob.jpg`.
- **Repo**: pushed to `git@github.com:eatmyvenom/folio.git`.
- **Brand decisions locked**: email-only contact, "inquire for pricing" (no numbers), Title Case headlines.

## Tech stack

- **Framework:** Next.js 16.2.6 (App Router, Turbopack, RSC)
- **React:** 19.2.6
- **TypeScript:** 6.x
- **Styling:** Tailwind CSS **v4** via `@tailwindcss/postcss`. Design tokens live in `app/globals.css` inside an `@theme` block — there is **no `tailwind.config.ts`** and that's intentional. Don't add one; use `@theme` directives.
- **MDX:** `@next/mdx` for static MDX page files (`app/<route>/page.mdx`); `next-mdx-remote` ^6 (Vercel rejects v5 at preflight) for filesystem-loaded shoot stories
- **Photo gallery:** `react-photo-album` 3.6.0 (`RowsPhotoAlbum`) — home Selected Work strip uses it for justified-row mosaic
- **Fonts:** `next/font/google` — Inter (body) + Bricolage Grotesque (display), CSS variables `--font-body` / `--font-display-family`
- **Frontmatter:** `gray-matter` for shoot MDX
- **Lightbox:** native `<dialog>` element, no third-party
- **Lint:** ESLint 10 (flat config in `eslint.config.mjs`)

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
- **Title Case** for nav, headlines, UI chrome. Lowercase-as-style ("editorial lowercase") was tried and rejected — Jacob feels it reads unprofessional. Tracking-uppercase chrome labels (e.g. `PORTFOLIO · 2024–2026`, `TIER 01`, `MORE SOON`) stay all-caps via CSS.
- **Em-dashes are removed from prose.** Both Jacob and a friend who reviewed multiple drafts flagged em-dashes as the AI-tell. Use periods, commas, colons, or parentheses instead. **Em-dashes ARE allowed where they serve as formatting** (list separators in markdown bullets like `**term** — value`, footer chrome separators). The rule is mid-sentence prose, not structural punctuation.
- **Anti-AI-tone rules.** Jacob and his friends catch AI patterns immediately. Avoid: "Shorthand:" / "TL;DR:" lead-ins · balanced "I'd rather X than Y" parallelisms · clever metaphors that feel constructed · empty polished phrases ("captures your story", "cherished moments") · three-adjective brand descriptions · explicit self-praise ("my biggest strength is X"). Do: use Jacob's actual phrases when he gives them ("true to life with a punch", "I shoot for the moment"), shorter direct sentences, frame copy around the client's experience instead of his strengths, no gatekeeping ("the clients I work best with…"), acknowledge that being photographed is intimidating.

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
- **ESLint config has a workaround in `eslint.config.mjs`.** It pins `settings.react.version = "19.2"`. Don't remove that pin. Reason: ESLint 10 dropped `RuleContext.getFilename()`, but `eslint-config-next@16.2.6` vendors `eslint-plugin-react@7.37.5` whose `detectReactVersion` codepath still calls the removed API and crashes every rule load. Pinning the version short-circuits detection. The pin can be deleted once `eslint-config-next` ships with a fixed `eslint-plugin-react`.
- **Don't write `<p className="…">` JSX in MDX.** The `p` component override in `mdx-components.tsx` wraps children in a real `<p>`. When MDX compiles a JSX `<p>`, the resulting tree ends up `<p><p><p>…</p></p></p>` — Next's hydration overlay flags it as "3 Issues". Use `<div className="…">` instead; same visual result, no override clash. Plain markdown paragraphs (no JSX wrapper) work fine because they go through the override exactly once.

## Running locally

```bash
npm install
npm run dev          # localhost:3000, hot-reload
npm run build        # production build
npm run start        # serve the build at :3000
npm run lint         # eslint
```

## Commit messages

Commits are enforced as **Conventional Commits** via husky + commitlint. Format:

```
<type>(<scope>): <subject>
```

Types: `feat fix docs style refactor perf test build ci chore revert`. Scope is optional; common project scopes include `home portfolio about packages faq contact hero gallery lightbox filter header footer mdx deploy docs deps ops commits`.

The commit-msg git hook runs `commitlint --edit` and rejects malformed messages. If you see `husky - commit-msg script failed (code 1)`, fix the format and try again. Config lives in `commitlint.config.cjs` (header-max-length lifted to 120, subject-case disabled).

## Workflow conventions

A few patterns established during build, worth honoring on resume:

- **Major dependency bumps go through a worktree branch.** Patch and minor bumps land directly on `main`. Major bumps (e.g. `typescript 5 → 6`, `eslint 9 → 10`) get their own short-lived branch via `git worktree add ../portfolio-site-deps -b deps/<thing>`, where the bump + any compatibility fixes happen in isolation. Once `npm run build` and `npm run lint` are green, fast-forward merge into `main`. Keeps the main checkout deployable while the bump is being sorted.
- **Three deploy targets, all manual.** Server3 (canonical, via `scripts/deploy.sh`), Vercel (`npx vercel@latest deploy --prod --yes`), Netlify (`npx netlify-cli@latest deploy --build --prod`). The mirrors don't auto-sync from git — you have to run each CLI from the local repo. `.vercel/` and `.netlify/` are gitignored. After a meaningful change you usually want all three; trivial doc-only commits, just server3.
- **Don't push to remote without an explicit user OK.** Per Jacob's standing instruction, treat every `git push` as a separate authorization. The hook lets you commit; pushing is a separate decision.
- **History gets rewritten if it leaks identity.** Origin IP, hostname, and the `HAGAN_JACOB_` filename prefix were all retroactively scrubbed via `git filter-branch` after the leak was caught pre-push. If you commit something sensitive, fix it before push (post-push rewrites force-push, which is off-limits per Jacob's rules).
- **Photos belong in git.** `.git` is currently 17MB; assets fit comfortably. If volume grows past ~100MB consider Git LFS or external storage, but don't preempt the change.

## Deployment

Operational runbook for the live deploy: **[DEPLOYMENT.md](DEPLOYMENT.md)** — reflects the actual running stack (PM2 + nginx + Cloudflare, served from `127.0.0.1:8091` proxied by nginx :80, Cloudflare in flexible mode). Read this first if you're redeploying, debugging, or rolling back.

The deploy script `scripts/deploy.sh` does rsync → `npm ci` → `npm run build` → `pm2 restart jh-photo`.

**Two fallback deploys** also exist (managed hosting; deployed via CLI from the local repo):
- Vercel: <https://portfolio-site-beige-gamma.vercel.app> — `npx vercel@latest deploy --prod --yes`
- Netlify: <https://jh-photo-mirror.netlify.app> — `npx netlify-cli@latest deploy --build --prod`

Neither is git-remote-wired — manual CLI deploys only. Both reflect whichever version was last pushed via CLI.

Supporting docs:
- **[deploy/persistence.md](deploy/persistence.md)** — recovery + uptime + log rotation
- **[deploy/cloudflare.md](deploy/cloudflare.md)** — DNS + SSL setup
- **[deploy/README.md](deploy/README.md)** — supporting deploy notes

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
