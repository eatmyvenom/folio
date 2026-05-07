import type { Metadata } from "next";
import { Gallery, type GalleryItem } from "@/components/Gallery";
import { getAllShoots } from "@/lib/shoots";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected wedding, portrait, and event photography by Jacob Hagan — Orange County, CA.",
};

/*
 * Curated portfolio grid — 12 placeholder slots (3×4 reads as
 * confident editorial). Real photos drop into /public/portfolio/
 * with descriptive filenames; flip the corresponding `src` field
 * to wire them in.
 *
 * Items that match a shoot story (by slug match against
 * content/shoots/*.mdx) get a `slug` so clicks open the story page.
 * Everything else is decorative.
 */
const CURATED: ReadonlyArray<GalleryItem> = [
  // src: "/portfolio/01-wedding-sarah-tom.jpg"
  { alt: "Wedding ceremony at Crystal Cove", ratio: "3/4", label: "wedding", slug: "sample" },
  // src: "/portfolio/02-portrait-bride-golden-hour.jpg"
  { alt: "Bride portrait, golden hour", ratio: "4/5", label: "wedding" },
  // src: "/portfolio/03-wedding-reception-toast.jpg"
  { alt: "Reception toast", ratio: "3/2", label: "wedding" },
  // src: "/portfolio/04-portrait-editorial-studio.jpg"
  { alt: "Editorial portrait, studio", ratio: "4/5", label: "portrait" },
  // src: "/portfolio/05-portrait-family-newport.jpg"
  { alt: "Family on the beach in Newport", ratio: "3/4", label: "portrait" },
  // src: "/portfolio/06-event-keynote.jpg"
  { alt: "Event keynote, off-camera flash", ratio: "3/2", label: "event" },
  // src: "/portfolio/07-wedding-first-dance.jpg"
  { alt: "First dance, low-light", ratio: "4/5", label: "wedding" },
  // src: "/portfolio/08-portrait-couple-laguna.jpg"
  { alt: "Couple, Laguna cliffs", ratio: "1/1", label: "portrait" },
  // src: "/portfolio/09-wedding-detail-rings.jpg"
  { alt: "Detail — rings on linen", ratio: "1/1", label: "wedding" },
  // src: "/portfolio/10-portrait-headshot.jpg"
  { alt: "Headshot, natural light", ratio: "4/5", label: "portrait" },
  // src: "/portfolio/11-wedding-processional.jpg"
  { alt: "Ceremony processional", ratio: "3/2", label: "wedding" },
  // src: "/portfolio/12-portrait-engagement-joshua-tree.jpg"
  { alt: "Engagement, Joshua Tree", ratio: "4/5", label: "portrait" },
];

export default async function PortfolioPage() {
  // If a shoot story exists with a matching slug, the curated entry's
  // `slug` field already points at it; otherwise that link falls
  // through to a 404 from the dynamic route. Pull the live shoot
  // index so we can flag missing slugs at build time later if needed.
  const shoots = await getAllShoots();
  const knownSlugs = new Set(shoots.map((s) => s.slug));

  // Strip slugs that don't actually have a story file yet — keeps
  // the grid working even if `sample.mdx` hasn't been authored.
  const items: GalleryItem[] = CURATED.map((item) =>
    item.slug && !knownSlugs.has(item.slug) ? { ...item, slug: undefined } : item,
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 pt-12 sm:pt-20 pb-20 sm:pb-28">
      <header className="mb-12 sm:mb-16 max-w-2xl">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-subtle">
          selected work
        </p>
        <h1 className="mt-4 font-display font-semibold text-ink leading-[1.05] tracking-tight text-[clamp(2.25rem,6vw,3.75rem)]">
          Weddings, Portraits,
          <br />
          &amp; Events.
        </h1>
        <p className="mt-6 text-muted leading-relaxed">
          A working sample of recent shoots — across Orange County, the LA
          area, and the occasional travel day. Click a frame for the full
          story when one&apos;s available.
        </p>
      </header>

      <Gallery items={items} />

      <p className="mt-16 text-xs uppercase tracking-[0.25em] text-subtle">
        more soon.
      </p>
    </div>
  );
}
