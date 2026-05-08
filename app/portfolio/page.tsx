import type { Metadata } from "next";
import { type GalleryItem } from "@/components/Gallery";
import { PortfolioFilter } from "@/components/PortfolioFilter";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected wedding, portrait, and event photography by Jacob Hagan — Orange County, CA.",
};

/*
 * Curated portfolio grid.
 *
 * 18 selections from Jacob's working archive. Ratios match each
 * file's native orientation so next/image fills the masonry tile
 * without unwanted crops. Order is set for editorial rhythm — the
 * first three tiles open the wall hard, then the rest mix subjects
 * and ratios so no two adjacent frames repeat themselves.
 *
 * To swap a tile, drop the new file into /public/portfolio/ and
 * update its `src` and `alt`. To re-order, move the entry. To add
 * one, paste a new object and put a matching JPG under /public/portfolio/.
 *
 * Filenames map to Jacob's archive via /public/portfolio/_manifest.json.
 */
const CURATED: ReadonlyArray<GalleryItem> = [
  {
    src: "/portfolio/couple-04.jpg",
    alt: "Couple kissing in golden-hour sun flare on the beach",
    ratio: "3/2",
    label: "couple",
  },
  {
    src: "/portfolio/portrait-09.jpg",
    alt: "Editorial street portrait at night, downtown Orange County",
    ratio: "4/5",
    label: "portrait",
  },
  {
    src: "/portfolio/engagement-02.jpg",
    alt: "Proposal — ring presentation on the cliffs",
    ratio: "3/2",
    label: "engagement",
  },
  {
    src: "/portfolio/creative-portrait-02.jpg",
    alt: "Silhouette portrait with projected light tattoo",
    ratio: "4/5",
    label: "creative",
  },
  {
    src: "/portfolio/couple-09.jpg",
    alt: "Couple kissing on a stone wall",
    ratio: "2/3",
    label: "couple",
  },
  {
    src: "/portfolio/portrait-08.jpg",
    alt: "Golden-hour portrait on the rocks with film camera",
    ratio: "5/4",
    label: "portrait",
  },
  {
    src: "/portfolio/couple-01.jpg",
    alt: "Forehead kiss at the shoreline, Crystal Cove",
    ratio: "3/2",
    label: "couple",
  },
  {
    src: "/portfolio/couple-10.jpg",
    alt: "Editorial portrait, navy dress at the café",
    ratio: "4/5",
    label: "portrait",
  },
  {
    src: "/portfolio/portrait-03.jpg",
    alt: "Subject on the rocks, sunset over the Pacific",
    ratio: "3/2",
    label: "portrait",
  },
  {
    src: "/portfolio/creative-portrait-01.jpg",
    alt: "Multi-exposure window portrait, downtown",
    ratio: "1/1",
    label: "creative",
  },
  {
    src: "/portfolio/couple-03.jpg",
    alt: "Couple laughing, lift at the shoreline",
    ratio: "3/2",
    label: "couple",
  },
  {
    src: "/portfolio/portrait-01.jpg",
    alt: "Beach portrait at pastel-pink sunset",
    ratio: "2/3",
    label: "portrait",
  },
  {
    src: "/portfolio/couple-05.jpg",
    alt: "Couple on a green-iron balcony",
    ratio: "5/4",
    label: "couple",
  },
  {
    src: "/portfolio/grad-02.jpg",
    alt: "Grad celebrating under the Cal State Fullerton arch",
    ratio: "5/7",
    label: "grad",
  },
  {
    src: "/portfolio/portrait-04.jpg",
    alt: "Portrait by the tide pool, sunset reflection",
    ratio: "3/2",
    label: "portrait",
  },
  {
    src: "/portfolio/couple-02.jpg",
    alt: "Golden-hour couple, ocean behind",
    ratio: "2/3",
    label: "couple",
  },
  {
    src: "/portfolio/headshot-01.jpg",
    alt: "Outdoor headshot, natural light",
    ratio: "2/3",
    label: "headshot",
  },
  {
    src: "/portfolio/engagement-01.jpg",
    alt: "Proposal — kiss after the ring, ocean cliffs",
    ratio: "5/4",
    label: "engagement",
  },
];

export default function PortfolioPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 pt-12 sm:pt-20 pb-20 sm:pb-28">
      <header className="mb-12 sm:mb-16 max-w-2xl">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-subtle">
          portfolio
        </p>
        <h1 className="mt-4 font-display font-semibold text-ink leading-[1.05] tracking-tight text-[clamp(2.25rem,6vw,3.75rem)]">
          Weddings, Portraits,
          <br />
          &amp; Events.
        </h1>
        <p className="mt-6 text-muted leading-relaxed">
          A selection of recent shoots, across Orange County, the LA area,
          and the occasional travel day.
        </p>
      </header>

      <PortfolioFilter items={CURATED} />

      <p className="mt-16 text-xs uppercase tracking-[0.25em] text-subtle">
        more soon.
      </p>
    </div>
  );
}
