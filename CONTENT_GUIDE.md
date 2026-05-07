# CONTENT_GUIDE.md

Hey Jacob — this file is the cheat sheet for editing the site. Skim the table, jump to the section you need.

## Quick reference

| I want to… | Edit this file |
|---|---|
| Change the home headline / subhead / hero photo | `components/Hero.tsx` |
| Add or swap a photo in the curated portfolio grid | `public/portfolio/` + `app/portfolio/page.tsx` |
| Add a new shoot story (`/portfolio/<slug>`) | `content/shoots/<slug>.mdx` + `public/shoots/<slug>/` |
| Edit the About page | `app/about/page.mdx` |
| Edit the Packages page | `app/packages/page.mdx` |
| Edit the FAQ page | `app/faq/page.mdx` |
| Edit the Contact page | `app/contact/page.mdx` |
| Swap your About photo | `public/about/jacob.jpg` |
| Update the footer email or copyright | `components/Footer.tsx` |
| Update the nav labels | `components/Header.tsx` |

When the dev server is running (`npm run dev`), file saves hot-reload — open [http://localhost:3000](http://localhost:3000) and you'll see changes instantly.

---

## 1. Photo prep (do this first)

Before any photo goes into the site:

- **Format:** JPG (use PNG only for graphics with hard edges).
- **Size:** ~2400px on the long edge. Bigger than that is wasted bandwidth; `next/image` resizes down on the fly.
- **Color space:** sRGB.
- **Strip metadata:** removes location data and shrinks the file.

**Lightroom export preset:**
- File Settings → JPEG, Quality 80, Color Space sRGB, Limit File Size off
- Image Sizing → Resize to Fit, Long Edge **2400** px
- Metadata → "Copyright Only" (or "All Except Camera & Camera Raw Info")
- Output Sharpening → Standard, Screen

**Or from the command line** (one file):
```bash
sips -Z 2400 photo.jpg --out resized.jpg
exiftool -all= resized.jpg
```

**Naming:** lowercase, hyphens, descriptive. Examples:
- `01-wedding-sarah-tom.jpg`
- `engagement-mike-laguna-cliffs.jpg`
- `headshot-amy-studio.jpg`

---

## 2. Add a photo to the curated portfolio grid

The grid on `/portfolio` is 12 tiles defined in **`app/portfolio/page.tsx`** in a list called `CURATED`.

**Step 1.** Drop the photo into `public/portfolio/`:
```
public/portfolio/01-wedding-sarah-tom.jpg
```

**Step 2.** Open `app/portfolio/page.tsx`. Find the `CURATED` array near the top. Each tile is one object. Add a `src` field pointing at your file:

**Before:**
```tsx
// src: "/portfolio/01-wedding-sarah-tom.jpg"
{ alt: "Wedding ceremony at Crystal Cove", ratio: "3/4", label: "wedding", slug: "sample" },
```

**After:**
```tsx
{ src: "/portfolio/01-wedding-sarah-tom.jpg", alt: "Wedding ceremony at Crystal Cove", ratio: "3/4", label: "wedding", slug: "sample" },
```

**Field reference:**
- `src` — path under `public/`. Always starts with `/portfolio/...`.
- `alt` — short caption-style description. Used by screen readers and SEO.
- `ratio` — CSS aspect ratio. Mix `"3/4"`, `"4/5"`, `"3/2"`, `"1/1"` to keep the wall editorial.
- `label` — `wedding`, `portrait`, or `event`. Shows faintly on the tile.
- `slug` *(optional)* — if the photo links to a shoot story, set this to the shoot file name (without `.mdx`). Skip it for standalone tiles.

Save. Refresh.

---

## 3. Add a new shoot story (`/portfolio/<slug>`)

A shoot story is a single MDX file at `content/shoots/<slug>.mdx`. The `<slug>` becomes the URL — so `content/shoots/sarah-and-tom.mdx` lives at `/portfolio/sarah-and-tom`.

**Step 1.** Make a folder for the photos:
```
public/shoots/sarah-and-tom/
  hero.jpg
  cover.jpg
  01-first-look.jpg
  02-ceremony.jpg
  03-toast.jpg
  ...
```

**Step 2.** Copy the existing `content/shoots/sample.mdx` to a new file with your slug:
```bash
cp content/shoots/sample.mdx content/shoots/sarah-and-tom.mdx
```

**Step 3.** Edit the frontmatter and body. Frontmatter is the bit between the `---` lines at the top — that's structured data the site reads.

**Frontmatter schema:**
```yaml
---
title: "Sarah & Tom"                    # display title
date: "2026-04-12"                      # YYYY-MM-DD; sorts the index
subject: "wedding"                      # wedding | portrait | event
location: "Crystal Cove, CA"            # optional, shown next to date
cover: "/shoots/sarah-and-tom/cover.jpg"  # square-ish thumbnail
hero:  "/shoots/sarah-and-tom/hero.jpg"   # large image at top of story
summary: "An afternoon ceremony on the bluff."  # optional, shown under title
featured: true                          # optional flag
gallery:                                # optional supporting grid
  - src: "/shoots/sarah-and-tom/01-first-look.jpg"
    alt: "First look at the cliffs"
    ratio: "4/5"
  - src: "/shoots/sarah-and-tom/02-ceremony.jpg"
    alt: "Ceremony processional"
    ratio: "3/2"
---
```

**Body:** anything below the second `---` is the narrative. It's MDX (Markdown with optional JSX), so:
- `## Heading` for section headings
- `**bold**`, `*italic*`
- Bullet lists with `-`
- A blank line between paragraphs

**Step 4.** Link the shoot from the curated grid. In `app/portfolio/page.tsx`, find the tile you want and set its `slug` to your new file name (without `.mdx`):

```tsx
{ src: "/portfolio/01-wedding-sarah-tom.jpg", ..., slug: "sarah-and-tom" },
```

Save. The URL becomes `/portfolio/sarah-and-tom`.

---

## 4. Edit the About / Packages / FAQ / Contact pages

These are MDX files. Open them, edit text, save. Refresh the browser.

| Page | File |
|---|---|
| About | `app/about/page.mdx` |
| Packages | `app/packages/page.mdx` |
| FAQ | `app/faq/page.mdx` |
| Contact | `app/contact/page.mdx` |

Editing rules:
- **Don't touch the lines wrapped in `<div>` or `<p className="...">`** unless you mean to — those carry the layout.
- Body paragraphs and bullet lists are plain Markdown.
- Headings use `#`, `##`, `###`.
- Title Case headlines (e.g. `## Weddings & Events`). Sentence case body.
- Save and the page rebuilds.

**Email and links:** the site has the email hard-coded as `jacobhagan@outlook.com`. If you need to change it, see *§ 7 Updating the email address*.

---

## 5. Update the home hero

The home hero — headline, subhead, photo — lives in **`components/Hero.tsx`**.

- **Headline:** look for the `<h1>` block — the lines reading `Weddings,` / `Portraits, &` / `Events.` Edit those.
- **Subhead:** the `<p>` immediately under the `<h1>`.
- **Hero photo:** find the `<PhotoSlot>` block. Drop your photo into `public/portfolio/hero.jpg` (or any name) and change `src={undefined}` to `src="/portfolio/hero.jpg"`.

Example, before:
```tsx
<PhotoSlot
  src={undefined /* swap in /portfolio/hero.jpg when ready */}
  alt="Featured wedding photograph by Jacob Hagan"
  ...
/>
```

After:
```tsx
<PhotoSlot
  src="/portfolio/hero.jpg"
  alt="Featured wedding photograph by Jacob Hagan"
  ...
/>
```

The "Selected work · 2024–2026" tag above the headline is a small uppercase chrome label — change the year range if you'd like.

---

## 6. Add your About photo

Drop your photo at:
```
public/about/jacob.jpg
```

That's it — `app/about/page.mdx` already references that exact path on the line:

```mdx
<PhotoSlot src="/about/jacob.jpg" alt="Jacob Hagan" ratio="4/5" label="jacob" />
```

If you want a different filename or path, edit that line.

---

## 7. Updating the email address

Email is the only contact channel and it's hard-coded in a few places. To change it, do a project-wide find/replace from `jacobhagan@outlook.com` to the new address.

From the project root:
```bash
grep -rl 'jacobhagan@outlook.com' . --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git
```

That lists every file containing the email. Edit each one (or use sed/your editor's project-wide replace).

---

## 8. Common pitfalls

**Image not showing?**
1. Is the file actually in `public/...`? Check the path.
2. Does the `src` in your code start with `/`? It should. `"/portfolio/foo.jpg"`, not `"portfolio/foo.jpg"`.
3. Check for typos in the filename — it's case-sensitive on the deployed server even if your Mac is forgiving.
4. Hard-refresh the browser (Cmd-Shift-R).

**Shoot story 404s after I add it?**
1. The slug must match the file name. `sarah-and-tom.mdx` → `/portfolio/sarah-and-tom`.
2. No spaces in the file name. Hyphens only.
3. The site needs to rebuild. If running `npm run dev` it's automatic; if you're on the live server, redeploy.

**Frontmatter looks weird (page renders the YAML as text)?**
1. The `---` lines at top and bottom of the frontmatter must be on their own line.
2. No tabs — only spaces (2 spaces per indent level).
3. Quote any value that has a colon in it: `title: "Sarah & Tom: A Story"`.

**Build fails after I edit MDX?**
1. Read the error in the terminal — it tells you the file and line.
2. Most often: an unclosed `<div>` or a stray `<` character that needs `&lt;`.
3. Worst case, revert your edit and try a smaller change.

**Mailto button doesn't open my mail app?**
That's a browser/OS setting, not the site. Make sure your default mail handler is set in System Settings → Internet Accounts (Mac).

---

## Running the site locally

```bash
npm install              # once, after pulling
npm run dev              # dev server on localhost:3000, hot-reload
npm run build            # production build (run before deploying)
npm run start            # run the production build locally on :3000
```

If anything breaks and you don't know why, drop me (or whoever's helping) the exact error from the terminal — that's almost always the answer.
