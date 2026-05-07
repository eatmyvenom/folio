import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { PhotoSlot } from "@/components/PhotoSlot";

export const metadata: Metadata = {
  title: {
    absolute: "JH · Jacob Hagan Photography",
  },
  description:
    "Modern editorial photography in Orange County and wherever the work goes — weddings, portraits, and events.",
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

const FEATURED: ReadonlyArray<{
  src?: string;
  label: string;
  ratio: string;
  alt: string;
}> = [
  { label: "wedding", ratio: "3/4", alt: "Wedding ceremony photograph" },
  { label: "portrait", ratio: "4/5", alt: "Editorial portrait" },
  { label: "event", ratio: "3/4", alt: "Event coverage photograph" },
  { label: "wedding", ratio: "4/5", alt: "Wedding reception photograph" },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Selected work strip */}
      <section className="border-t border-subtle/30">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 py-16 sm:py-24">
          <div className="flex items-end justify-between gap-6 mb-10">
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-ink">
              Selected Work
            </h2>
            <Link
              href="/portfolio"
              className="text-sm text-muted hover:text-ink transition-colors"
            >
              View All →
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {FEATURED.map((item, i) => (
              <li key={i}>
                <Link
                  href="/portfolio"
                  className="group block transition-transform duration-300 ease-out hover:-translate-y-0.5"
                >
                  <PhotoSlot
                    src={item.src}
                    alt={item.alt}
                    ratio={item.ratio}
                    label={item.label}
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-subtle/30">
        <div className="mx-auto w-full max-w-3xl px-6 sm:px-8 py-20 sm:py-28 text-center">
          <p className="font-display text-3xl sm:text-4xl tracking-tight text-ink leading-tight">
            Planning Something?
          </p>
          <p className="mt-5 text-muted leading-relaxed">
            The fastest way to reach me is email. I&apos;ll come back with
            availability and a quote.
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
