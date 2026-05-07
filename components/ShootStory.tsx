import Link from "next/link";
import type { ReactNode } from "react";
import type { ShootFrontmatter } from "@/lib/shoots";
import { PhotoSlot } from "./PhotoSlot";

/*
 * ShootStory — visual shell for an individual shoot page.
 *
 * Frame:
 *   - Editorial header: subject label + title + date · location
 *   - Hero image (full-bleed within content max-width)
 *   - Narrative (the MDX body) rendered in the center column
 *   - Gallery — multi-column masonry of supporting frames
 *   - Footer link back to /portfolio
 *
 * Frontmatter drives copy and imagery. The MDX body is passed in as
 * `children` so the route can render <MDXRemote/> directly here.
 */

interface ShootStoryProps {
  frontmatter: ShootFrontmatter;
  children: ReactNode;
}

function formatDate(iso: string) {
  // Render dates like "April 12, 2026" — read better in body copy than
  // "2026-04-12". Falls back to the raw string if parsing fails.
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function ShootStory({ frontmatter, children }: ShootStoryProps) {
  const heroSrc = frontmatter.hero ?? frontmatter.cover;
  const subjectLabel = frontmatter.subject ?? "shoot";

  return (
    <article className="w-full">
      {/* Editorial header */}
      <header className="mx-auto w-full max-w-4xl px-6 sm:px-8 pt-12 sm:pt-20 pb-8 sm:pb-10">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-subtle">
          {subjectLabel}
        </p>
        <h1 className="mt-4 font-display font-semibold text-ink leading-[1.05] tracking-tight text-[clamp(2.25rem,6vw,4rem)]">
          {frontmatter.title}
        </h1>
        <p className="mt-5 text-sm text-muted">
          {formatDate(frontmatter.date)}
          {frontmatter.location ? ` · ${frontmatter.location}` : ""}
        </p>
        {frontmatter.summary && (
          <p className="mt-6 max-w-2xl text-lg text-muted leading-relaxed">
            {frontmatter.summary}
          </p>
        )}
      </header>

      {/* Hero */}
      <div className="mx-auto w-full max-w-5xl px-6 sm:px-8">
        <PhotoSlot
          src={heroSrc || undefined}
          alt={`${frontmatter.title} — hero photograph`}
          ratio="3/2"
          label="hero"
          priority
          sizes="(max-width: 768px) 100vw, 80vw"
        />
      </div>

      {/* Narrative (MDX body) */}
      <div className="mx-auto w-full max-w-2xl px-6 sm:px-8 py-12 sm:py-16">
        {children}
      </div>

      {/* Gallery */}
      {frontmatter.gallery && frontmatter.gallery.length > 0 && (
        <div className="mx-auto w-full max-w-5xl px-6 sm:px-8 pb-16 sm:pb-24">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-subtle mb-8">
            from the day
          </p>
          <ul className="columns-1 gap-4 sm:columns-2 sm:gap-6 lg:columns-3">
            {frontmatter.gallery.map((item, i) => (
              <li key={i} className="break-inside-avoid mb-4 sm:mb-6">
                <PhotoSlot
                  src={item.src || undefined}
                  alt={item.alt}
                  ratio={item.ratio ?? "4/5"}
                  label={subjectLabel}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Back to portfolio */}
      <div className="mx-auto w-full max-w-4xl px-6 sm:px-8 pb-20 sm:pb-28">
        <hr className="mb-10 border-subtle/30" />
        <Link
          href="/portfolio"
          className="text-sm text-muted hover:text-ink transition-colors"
        >
          ← Back to All Work
        </Link>
      </div>
    </article>
  );
}
