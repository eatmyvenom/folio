import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import type { ShootFrontmatter } from "./shoots";

/*
 * MDX loader for filesystem-stored shoot stories.
 *
 * The dynamic route at app/portfolio/[slug]/page.tsx (task #5) calls
 * `loadShoot(slug)` to get the frontmatter + raw MDX source. The route
 * passes the source to <MDXRemote/> from next-mdx-remote/rsc and
 * renders inside a <ShootStory/> shell.
 *
 * Returning the raw source (instead of pre-rendering) keeps this lib
 * cheap to call from `generateStaticParams` + `generateMetadata` +
 * the page itself without re-doing MDX compilation.
 */

const SHOOTS_DIR = path.join(process.cwd(), "content", "shoots");

export interface LoadedShoot {
  slug: string;
  frontmatter: ShootFrontmatter;
  source: string;
}

export async function loadShoot(slug: string): Promise<LoadedShoot | null> {
  const file = path.join(SHOOTS_DIR, `${slug}.mdx`);
  try {
    const raw = await fs.readFile(file, "utf8");
    const { data, content } = matter(raw);
    return {
      slug,
      frontmatter: data as ShootFrontmatter,
      source: content,
    };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}
