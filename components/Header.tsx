"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Monogram } from "./Monogram";

/*
 * Sticky site header.
 *
 * Desktop: monogram (link home) on the left, inline nav on the right.
 * Backdrop-blur kicks in once the user scrolls past ~24px so the
 * header doesn't fight the home hero on first paint.
 *
 * Mobile: same monogram on the left, hamburger icon on the right that
 * opens a full-viewport overlay with the same nav links stacked
 * editorially. The overlay closes on link click, Escape, or pressing
 * the close icon.
 *
 * Nav copy comes from the brand voice doc:
 *   work · about · packages · faq · say hi
 */

const NAV_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/portfolio", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/packages", label: "Packages" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Say Hi" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Backdrop-blur trigger.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile overlay on Escape; lock body scroll while it's open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Close overlay on route change. We derive the close-on-navigate
  // behavior during render rather than in an effect to avoid the
  // cascading-render warning React 19 flags. setState during render
  // is the recommended pattern for "reset state when prop changes."
  const [pathnameSnapshot, setPathnameSnapshot] = useState(pathname);
  if (pathnameSnapshot !== pathname) {
    setPathnameSnapshot(pathname);
    if (open) setOpen(false);
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-[background-color,backdrop-filter,border-color] duration-200 ${
          scrolled
            ? "bg-bg/75 backdrop-blur-md border-b border-subtle/30"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4 sm:px-8 sm:py-5">
          <Monogram variant="mark" />

          {/* Desktop nav */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm tracking-wide transition-colors ${
                  isActive(link.href)
                    ? "text-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center text-ink"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(true)}
          >
            <span className="sr-only">Menu</span>
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 7h16M3 15h16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`fixed inset-0 z-50 bg-bg transition-opacity duration-200 md:hidden ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-4">
          <Monogram variant="mark" />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center text-ink"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 5l12 12M17 5L5 17"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <nav
          aria-label="Primary mobile"
          className="px-8 pt-12 flex flex-col gap-6"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`font-display text-3xl tracking-tight transition-colors ${
                isActive(link.href) ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="absolute bottom-8 left-8 text-xs uppercase tracking-[0.25em] text-subtle">
          JH · Orange County, CA
        </p>
      </div>
    </>
  );
}
