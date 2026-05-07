import Link from "next/link";

/*
 * Site footer. Per team-lead policy: brand mark + email + copyright
 * only. No Instagram, no phone, no social handles anywhere.
 *
 * Layout:
 *   row 1 — tagline (display weight, lowercase)
 *   row 2 — email
 *   row 3 — quick nav: work · about · packages · faq · say hi
 *   row 4 — copyright
 */

const FOOTER_NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/portfolio", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/packages", label: "Packages" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Say Hi" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-subtle/30 bg-bg">
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 py-14 sm:py-16">
        {/* Tagline */}
        <p className="font-display text-2xl sm:text-3xl tracking-tight text-ink">
          JH ·{" "}
          <span className="text-muted">
            Weddings, Portraits, &amp; Events — Orange County, CA
          </span>
        </p>

        {/* Contact line — email only */}
        <p className="mt-6 text-sm text-muted leading-relaxed max-w-2xl">
          Booking &amp; hellos:{" "}
          <a
            href="mailto:jacobhagan@outlook.com"
            className="text-ink underline decoration-subtle decoration-1 underline-offset-4 hover:decoration-ink transition"
          >
            jacobhagan@outlook.com
          </a>
        </p>

        {/* Hairline */}
        <hr className="my-10 border-subtle/30" />

        {/* Quick nav */}
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted"
        >
          {FOOTER_NAV.map((link, i) => (
            <span key={link.href} className="inline-flex items-center gap-3">
              <Link
                href={link.href}
                className="hover:text-ink transition-colors"
              >
                {link.label}
              </Link>
              {i < FOOTER_NAV.length - 1 && (
                <span className="text-subtle" aria-hidden="true">
                  ·
                </span>
              )}
            </span>
          ))}
        </nav>

        {/* Copyright */}
        <p className="mt-8 text-xs uppercase tracking-[0.2em] text-subtle">
          © {year} Jacob Hagan Photography. All images shot by Jacob.
        </p>
      </div>
    </footer>
  );
}
