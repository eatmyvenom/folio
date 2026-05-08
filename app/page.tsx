import type { Metadata } from "next";
import Link from "next/link";
import { FeatureStrip } from "@/components/FeatureStrip";
import { Hero } from "@/components/Hero";

export const metadata: Metadata = {
  title: {
    absolute: "JH · Jacob Hagan Photography",
  },
  description:
    "Candid portraits, couples, and lifestyle photography in Orange County by Jacob Hagan. True to life, with a little punch.",
};

/*
 * Home page composition:
 *
 *   1. Hero — asymmetric, off-center text on the left, featured photo
 *      on the right (single column on mobile).
 *
 *   2. "Selected work" strip — four thumbnails linking to /portfolio.
 *      Mixes orientations so the strip feels editorial, not gridded.
 *
 *   3. Closing CTA — a hairline divider and a quiet line driving to
 *      /contact, since the brand voice resists hard sells.
 */

/*
 * Native pixel dimensions are required by react-photo-album to compute
 * the justified-row layout. Numbers come from `sips -g pixelWidth -g
 * pixelHeight` on the actual files in /public/portfolio/.
 */
const FEATURED = [
  {
    src: "/portfolio/couple-04.jpg",
    alt: "Couple kissing in golden-hour sun flare on the beach",
    width: 2400,
    height: 1642,
  },
  {
    src: "/portfolio/portrait-09.jpg",
    alt: "Editorial street portrait at night, downtown Orange County",
    width: 1920,
    height: 2400,
  },
  {
    src: "/portfolio/engagement-02.jpg",
    alt: "Proposal — ring presentation on the cliffs",
    width: 2400,
    height: 1600,
  },
  {
    src: "/portfolio/creative-portrait-02.jpg",
    alt: "Silhouette portrait with projected light tattoo",
    width: 1920,
    height: 2400,
  },
] as const;

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Selected work strip */}
      <section className="border-t border-subtle/30">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 py-16 sm:py-24">
          <div className="flex items-end justify-between gap-6 mb-10">
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-ink">
              Portfolio.
            </h2>
            <Link
              href="/portfolio"
              className="text-sm text-muted hover:text-ink transition-colors"
            >
              View All →
            </Link>
          </div>
          <FeatureStrip photos={FEATURED} />
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-subtle/30">
        <div className="mx-auto w-full max-w-3xl px-6 sm:px-8 py-20 sm:py-28 text-center">
          <p className="font-display text-3xl sm:text-4xl tracking-tight text-ink leading-tight">
            Planning Something?
          </p>
          <p className="mt-5 text-muted leading-relaxed">
            The fastest way to reach me is email.
          </p>
          <div className="mt-8">
            <Link
              href="/contact"
              className="inline-block text-ink underline decoration-subtle decoration-1 underline-offset-[6px] hover:decoration-ink transition"
            >
              Say Hi →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
