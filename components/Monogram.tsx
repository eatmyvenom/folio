import Link from "next/link";

/*
 * JH monogram. Two variants:
 *
 * - "lockup" (default) — large `JH` mark + small wordmark on a second
 *   line. Used as the home-page brand mark and inside the footer.
 *
 * - "mark" — just the `JH` initials. Used as the link-home logo in
 *   the sticky header where horizontal space is tight.
 *
 * Both variants are wrapped in a Link to "/" by default. Pass
 * `asLink={false}` when rendering somewhere that already provides
 * the home link (e.g. inside a hero already linked).
 */

interface MonogramProps {
  variant?: "lockup" | "mark";
  className?: string;
  asLink?: boolean;
}

export function Monogram({
  variant = "lockup",
  className = "",
  asLink = true,
}: MonogramProps) {
  const content =
    variant === "mark" ? (
      <span className="font-display font-semibold tracking-tight text-ink text-2xl leading-none">
        JH
      </span>
    ) : (
      <span className="inline-flex flex-col gap-1 leading-none">
        <span className="font-display font-bold tracking-tight text-ink text-5xl">
          JH
        </span>
        <span className="font-display text-[0.7rem] uppercase tracking-[0.25em] text-muted">
          Jacob Hagan Photography
        </span>
      </span>
    );

  if (!asLink) {
    return <span className={className}>{content}</span>;
  }

  return (
    <Link
      href="/"
      aria-label="JH · Jacob Hagan Photography — home"
      className={`inline-flex items-center transition-opacity hover:opacity-80 ${className}`}
    >
      {content}
    </Link>
  );
}
