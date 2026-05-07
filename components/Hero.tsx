import Link from "next/link";
import { PhotoSlot } from "./PhotoSlot";

/*
 * Asymmetric home hero.
 *
 * Desktop: a 12-col grid. Headline + subhead + CTAs sit in the left
 * 7 cols, off-center vertically; the featured photograph sits in the
 * right 5 cols extending edge-to-edge of the column. Generous
 * vertical whitespace top + bottom — full viewport height on large
 * screens.
 *
 * Mobile: single column. Headline first, photo second, subhead +
 * CTAs below. Keeps the brand mark and the photo as the first two
 * things you see when the page loads.
 *
 * Copy comes from content/copy/brand.md (research).
 */

export function Hero() {
  return (
    <section className="relative w-full">
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 pt-10 sm:pt-16 pb-16 sm:pb-24 md:min-h-[calc(100vh-5rem)] md:flex md:items-center">
        <div className="grid w-full grid-cols-1 gap-10 md:grid-cols-12 md:gap-12">
          {/* Text column */}
          <div className="md:col-span-7 md:pt-8">
            <p className="font-display text-xs uppercase tracking-[0.3em] text-subtle">
              Selected work · 2024–2026
            </p>
            <h1 className="mt-6 font-display font-semibold text-ink leading-[0.98] tracking-tight text-[clamp(2.75rem,8vw,5.75rem)]">
              Weddings,
              <br />
              Portraits, &amp;
              <br />
              Events.
            </h1>
            <p className="mt-8 max-w-md text-lg text-muted leading-relaxed">
              Modern editorial photography in Orange County and wherever the
              work goes.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
              <Link
                href="/portfolio"
                className="text-ink underline decoration-subtle decoration-1 underline-offset-[6px] hover:decoration-ink transition"
              >
                See the Work →
              </Link>
              <Link
                href="/contact"
                className="text-muted hover:text-ink transition-colors"
              >
                Say Hi →
              </Link>
            </div>
          </div>

          {/* Photo column */}
          <div className="md:col-span-5 md:pt-0">
            <PhotoSlot
              src={undefined /* swap in /portfolio/hero.jpg when ready */}
              alt="Featured wedding photograph by Jacob Hagan"
              ratio="4/5"
              label="hero photo"
              priority
              sizes="(max-width: 768px) 100vw, 40vw"
              className="md:translate-y-6"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
