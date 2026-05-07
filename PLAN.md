# JH · Jacob Hagan Photography — Portfolio Site Plan

## Context

Photography portfolio website for Jacob Hagan, built to satisfy **Assignment #6 (Wedding or Special Event Website Creation)** in his photography class.

- **Due**: Friday 2026-05-08 by 8:30am (≈2 days from 2026-05-06)
- **Submission**: Live URL + 250-word reflection PDF
- **Live review**: Instructor pulls site up in class, clicks every link, sends test email via contact form

Goals:
- Showcase Jacob's wedding/event/portrait work professionally
- Live on public internet, no login required
- Cohesive brand (modern editorial), mobile-friendly
- Pass instructor's hands-on review

## Brand Identity

- **Name**: JH · Jacob Hagan Photography
- **Mark**: `JH` monogram lockup
- **Service area**: Orange County, CA
- **Subject matter**: Weddings, events, portraits
- **Aesthetic**: Modern editorial — crisp off-white background, bold sans-serif display, asymmetric layouts, strong photography focus, b/w with warm whisper

## Information Architecture

```
/                          home (TSX)
/portfolio                 curated grid of 10-20 best images (TSX)
/portfolio/[shoot-slug]    individual shoot stories (loaded from /content)
/about                     about + photo of Jacob (MDX)
/packages                  wedding/event + portrait packages (MDX)
/contact                   info + mailto: (MDX)
/faq                       4-6 FAQ items (MDX)
```

**Navigation:**
- Sticky top header: `JH` monogram (links home) on left · text nav on right (`work · about · packages · faq · say hi`)
- Mobile: monogram + hamburger overlay
- Footer on every page: brand mark + email + copyright + quick nav links (NO socials)

## Aesthetic System

### Colors

| Token    | Value     | Use                              |
|----------|-----------|----------------------------------|
| `bg`     | `#fafaf9` | Page background (warm off-white) |
| `ink`    | `#0a0a0a` | Headings, key text               |
| `muted`  | `#525252` | Body text, captions              |
| `subtle` | `#a8a29e` | Dividers, hover states           |
| `paper`  | `#f4f4f0` | Subtle section banding           |

### Typography

- **Display**: Bricolage Grotesque (Google Fonts, variable)
- **Body**: Inter (Google Fonts)
- Inter italic for inline accent
- Loaded via `next/font/google` with `display: swap`

### Layout principles

- Asymmetric hero on home (off-center text, image right or below)
- 3-col masonry grid desktop / 2-col tablet / 1-col mobile for portfolio
- Generous whitespace; full-viewport hero
- Sticky header with backdrop-blur on scroll
- Hairline 1px subtle dividers between sections

### Imagery

- `next/image` with photos from `/public/portfolio/`
- Subtle hover: `translate-y-[-2px]` + slight saturation boost
- Pre-resized JPEGs (~2400px wide) before commit

## Technical Stack

- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS
- **Content**: MDX via `@next/mdx` for static MDX pages, `next-mdx-remote` for filesystem-loaded shoot stories
- **Fonts**: `next/font/google` for Inter + Bricolage Grotesque
- **Images**: `next/image` for optimization (full Node runtime supports it)
- **Language**: TypeScript

## Project Structure

```
portfolio-site/
├── app/
│   ├── layout.tsx                   root layout (header + footer)
│   ├── page.tsx                     home (TSX)
│   ├── portfolio/
│   │   ├── page.tsx                 grid (TSX)
│   │   └── [slug]/page.tsx          dynamic shoot story (loads from /content)
│   ├── about/page.mdx
│   ├── packages/page.mdx
│   ├── contact/page.mdx
│   ├── faq/page.mdx
│   ├── globals.css                  Tailwind base + design tokens
│   └── mdx-components.tsx           custom MDX components
├── components/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── Hero.tsx                     home hero (asymmetric)
│   ├── Gallery.tsx                  portfolio grid
│   ├── ShootStory.tsx               wraps shoot MDX render
│   └── Monogram.tsx                 JH lockup (used as logo + standalone)
├── content/
│   └── shoots/                      shoot MDX files (sarah-and-tom.mdx, etc.)
├── public/
│   └── portfolio/                   photo assets
├── lib/
│   ├── mdx.ts                       MDX loader for shoots
│   └── shoots.ts                    shoots metadata index
├── tailwind.config.ts
├── next.config.mjs                  @next/mdx + remark/rehype config
├── tsconfig.json
├── package.json
└── PLAN.md                          (this file)
```

## Content Plan

- **Home hero**: "weddings, portraits, & events." + brand mark + featured image, off-center
- **Portfolio**: 10–20 of Jacob's best, mixed across subjects
- **About**: 200–300 words + photo of Jacob (+ optional BTS)
- **Packages**: 2–3 wedding/event tiers, additional portrait packages, hours/photographers/delivery details. **No prices** — closes with "Starting investment shared upon inquiry"
- **Contact**: email only (mailto:jacobhagan@outlook.com). No Instagram, phone, or other socials anywhere on the site.
- **FAQ**: 4–6 items — turnaround time, what to wear, how to book, travel/fees, etc.

## Deployment

**User self-deploys.** Team's `ops` teammate authors templates and docs only — does not SSH or run commands on the server.

- **Target**: User's Linux server, Node runtime + nginx reverse proxy + Cloudflare proxy SSL
- **Build**: `next build` (default Node output)
- **Run**: `next start` on port 3000 (env-configurable)
- **Process manager**: PM2 — `pm2 start npm --name jh-photo -- start`
- **nginx**: reverse proxy `https://${DOMAIN} → http://127.0.0.1:3000` (DOMAIN as env var, user substitutes)
- **SSL**: Cloudflare Full (strict) — Cloudflare edge cert + CF origin cert at the server
- **Deploy flow**: rsync src → server → `npm ci` → `npm run build` → `pm2 restart jh-photo`

## Verification

Pre-submission checklist:
- [ ] All 7 page types load on localhost (incl. at least one `/portfolio/[slug]`)
- [ ] All header + footer links work
- [ ] mailto: opens email client with `to:` prefilled
- [ ] Mobile-responsive (DevTools 375px viewport)
- [ ] All photos load fast and crisp
- [ ] Site deployed live, reachable from incognito browser
- [ ] Site reachable from a *different device* (instructor verifies this way)

## Out of scope (assignment-only)

- Real contact form with email backend (mailto: only)
- E-commerce / print sales
- Client galleries
- Booking/calendar
- CMS
- Studio info (no studio)
- Testimonials
- Full gallery (beyond curated portfolio)

## Stretch (only if time permits before deadline)

- Real contact form via Resend or similar
- One sample `/portfolio/[shoot-slug]` story page populated
- Open Graph metadata + favicon
- Robots.txt + sitemap.xml
