import Image from "next/image";

/*
 * PhotoSlot — renders a photo at a fixed aspect ratio, or a paper-toned
 * placeholder if `src` is missing. Useful while the portfolio assets
 * are still being collected: the layout reads correctly without 404s.
 *
 * When real photos land in /public/portfolio/, just pass `src` and
 * the placeholder disappears.
 */

interface PhotoSlotProps {
  src?: string;
  alt?: string;
  /** CSS aspect-ratio string, e.g. "4/5", "3/2", "1/1". Default 4/5. */
  ratio?: string;
  /** Optional label shown faintly in the placeholder (e.g. "wedding"). */
  label?: string;
  /** Sizes attr for next/image responsive sources. */
  sizes?: string;
  /** Set true for above-the-fold images. */
  priority?: boolean;
  className?: string;
}

export function PhotoSlot({
  src,
  alt = "",
  ratio = "4/5",
  label,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
  priority = false,
  className = "",
}: PhotoSlotProps) {
  return (
    <div
      className={`relative w-full overflow-hidden bg-paper ${className}`}
      style={{ aspectRatio: ratio }}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition duration-300 ease-out hover:saturate-110"
        />
      ) : (
        <>
          {/* Faint diagonal "pending photo" pattern using a CSS gradient. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, transparent 0 14px, rgba(168,162,158,0.18) 14px 15px)",
            }}
          />
          {label && (
            <span className="absolute bottom-3 left-4 font-display text-[0.7rem] uppercase tracking-[0.25em] text-subtle">
              {label}
            </span>
          )}
        </>
      )}
    </div>
  );
}
