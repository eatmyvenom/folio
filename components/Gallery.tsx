import Link from "next/link";
import { PhotoSlot } from "./PhotoSlot";

/*
 * Portfolio gallery.
 *
 * Layout: CSS multi-column masonry — 1 col mobile, 2 cols tablet, 3
 * cols desktop. Items keep their natural aspect ratio inside each
 * column so the wall feels editorial rather than gridded.
 *
 * Items with a `slug` link to the corresponding `/portfolio/[slug]`
 * shoot story. Items without a slug are static — a click is harmless
 * (no link wrapper).
 *
 * Hover: subtle -2px lift + saturation boost (PLAN.md, "Imagery").
 */

export interface GalleryItem {
  /** Path under /public, e.g. "/portfolio/sarah-tom-01.jpg". Optional
   *  while assets are pending — falls back to a paper placeholder. */
  src?: string;
  alt: string;
  /** CSS aspect-ratio. Mix ratios for editorial feel. */
  ratio: string;
  /** Subject label shown faintly on placeholders. */
  label?: string;
  /** When set, the item links to /portfolio/[slug]. */
  slug?: string;
}

interface GalleryProps {
  items: ReadonlyArray<GalleryItem>;
}

export function Gallery({ items }: GalleryProps) {
  return (
    <ul className="columns-1 gap-4 sm:columns-2 sm:gap-6 lg:columns-3">
      {items.map((item, i) => {
        const tile = (
          <PhotoSlot
            src={item.src}
            alt={item.alt}
            ratio={item.ratio}
            label={item.label}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        );

        const wrapperClass =
          "mb-4 sm:mb-6 break-inside-avoid block transition-transform duration-300 ease-out hover:-translate-y-0.5";

        return (
          <li key={i} className="break-inside-avoid">
            {item.slug ? (
              <Link
                href={`/portfolio/${item.slug}`}
                className={wrapperClass}
                aria-label={`View shoot story: ${item.alt}`}
              >
                {tile}
              </Link>
            ) : (
              <div className={wrapperClass}>{tile}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
