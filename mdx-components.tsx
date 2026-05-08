import type { MDXComponents } from "mdx/types";
import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import type { AnchorHTMLAttributes, ImgHTMLAttributes } from "react";

/*
 * Global MDX component overrides. Required for @next/mdx with App
 * Router — Next.js looks up `useMDXComponents` from this exact path.
 *
 * Style philosophy: keep editorial typography. Display faces for
 * headings, generous leading on body, ink dividers between sections.
 * Internal links use next/link; images use next/image.
 */

/**
 * Static map of MDX overrides. Importable directly from server
 * components without going through the `useMDXComponents` hook —
 * useful for routes that pass the components prop to next-mdx-remote.
 */
export const mdxComponents: MDXComponents = {
  h1: ({ children, ...props }) => (
    <h1
      className="font-display text-4xl sm:text-5xl md:text-6xl tracking-tight text-ink leading-[1.05] mb-8 mt-2"
      {...props}
    >
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2
      className="font-display text-2xl sm:text-3xl tracking-tight text-ink mt-14 mb-4"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3
      className="font-display text-xl sm:text-2xl tracking-tight text-ink mt-10 mb-3"
      {...props}
    >
      {children}
    </h3>
  ),
  p: ({ children, ...props }) => (
    <p
      className="text-muted leading-relaxed text-base sm:text-lg my-5 max-w-prose"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul
      className="list-disc pl-6 text-muted leading-relaxed text-base sm:text-lg my-5 max-w-prose space-y-1"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol
      className="list-decimal pl-6 text-muted leading-relaxed text-base sm:text-lg my-5 max-w-prose space-y-1"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => <li {...props}>{children}</li>,
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="border-l-2 border-ink pl-6 italic text-ink my-8 max-w-prose"
      {...props}
    >
      {children}
    </blockquote>
  ),
  hr: (props) => <hr className="my-12 border-subtle/40" {...props} />,
  strong: ({ children, ...props }) => (
    <strong className="font-semibold text-ink" {...props}>
      {children}
    </strong>
  ),
  em: ({ children, ...props }) => (
    <em className="italic text-ink" {...props}>
      {children}
    </em>
  ),

  // Internal links route through next/link; external links open in a
  // new tab with safe rel attributes. mailto: stays inline.
  // Consumer-provided className wins over the default editorial link style.
  a: ({
    href,
    children,
    className: customClassName,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const url = href ?? "";
    const isExternal = /^https?:\/\//i.test(url);
    const isMailto = url.startsWith("mailto:");
    const defaultClassName =
      "text-ink underline decoration-subtle decoration-1 underline-offset-4 hover:decoration-ink transition";
    const finalClassName = customClassName || defaultClassName;

    if (isExternal) {
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={finalClassName}
          {...props}
        >
          {children}
        </a>
      );
    }

    if (isMailto) {
      return (
        <a href={url} className={finalClassName} {...props}>
          {children}
        </a>
      );
    }

    return (
      <Link href={url} className={finalClassName}>
        {children}
      </Link>
    );
  },

  // MDX `<img>` tags route through next/image when we have width/height.
  // Without dimensions we fall back to a plain img so RSC doesn't crash.
  img: ({
    src,
    alt,
    width,
    height,
    ...props
  }: ImgHTMLAttributes<HTMLImageElement>) => {
    if (!src || typeof src !== "string") return null;
    if (width && height) {
      return (
        <Image
          src={src}
          alt={alt ?? ""}
          width={Number(width)}
          height={Number(height)}
          className="my-8 rounded-sm"
          {...(props as Partial<ImageProps>)}
        />
      );
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ""} className="my-8 rounded-sm" />;
  },
};

export function useMDXComponents(): MDXComponents {
  return mdxComponents;
}
