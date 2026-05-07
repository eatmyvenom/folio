import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow .mdx files (e.g. app/about/page.mdx) to be treated as routes.
  pageExtensions: ["ts", "tsx", "md", "mdx"],

  // Photos live in /public/portfolio/. next/image will optimize them on
  // demand. Keep the formats list current; AVIF first, then WebP.
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

const withMDX = createMDX({
  // Static MDX pages run through @next/mdx. Filesystem-loaded shoot stories
  // use next-mdx-remote and are configured at the call site.
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
