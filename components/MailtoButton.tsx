import type { ReactNode } from "react";

/*
 * Solid-fill primary CTA used on /contact and anywhere we want a clear
 * "click here to email" affordance. Living as its own TSX component
 * keeps the styling out of MDX's `a` override and guarantees Tailwind
 * picks up its classes.
 */
type MailtoButtonProps = {
  email: string;
  subject?: string;
  children?: ReactNode;
};

export function MailtoButton({
  email,
  subject = "Photography enquiry",
  children,
}: MailtoButtonProps) {
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 bg-ink text-bg px-6 py-3 font-display text-base tracking-wide no-underline hover:bg-muted transition-colors"
    >
      {children ?? (
        <>
          {email} <span aria-hidden>→</span>
        </>
      )}
    </a>
  );
}
