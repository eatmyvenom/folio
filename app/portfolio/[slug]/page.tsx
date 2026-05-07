import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ShootStory } from "@/components/ShootStory";
import { loadShoot } from "@/lib/mdx";
import { getShootSlugs } from "@/lib/shoots";
import { mdxComponents } from "@/mdx-components";

/*
 * Dynamic shoot story route.
 *
 * Reads `content/shoots/<slug>.mdx`, parses frontmatter via gray-matter
 * (in lib/mdx.ts), and renders the MDX body through next-mdx-remote's
 * RSC entry inside the editorial <ShootStory/> shell.
 *
 * Static generation:
 *   - generateStaticParams enumerates every .mdx in content/shoots/.
 *   - dynamicParams = false makes unknown slugs 404 at request time
 *     instead of falling back to dynamic rendering. Cleaner for a
 *     curated portfolio.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getShootSlugs();
  return slugs.map((slug) => ({ slug }));
}

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const shoot = await loadShoot(slug);
  if (!shoot) return {};
  return {
    title: shoot.frontmatter.title,
    description:
      shoot.frontmatter.summary ??
      `${shoot.frontmatter.title} — photographed by Jacob Hagan.`,
  };
}

export default async function ShootPage({ params }: RouteParams) {
  const { slug } = await params;
  const shoot = await loadShoot(slug);
  if (!shoot) notFound();

  return (
    <ShootStory frontmatter={shoot.frontmatter}>
      <MDXRemote
        source={shoot.source}
        components={mdxComponents}
        options={{
          // Frontmatter is already parsed in lib/mdx.ts — disable here
          // so MDXRemote doesn't re-emit it as a child node.
          parseFrontmatter: false,
          mdxOptions: {
            remarkPlugins: [],
            rehypePlugins: [],
          },
        }}
      />
    </ShootStory>
  );
}
