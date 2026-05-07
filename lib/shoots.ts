import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

/*
 * Shoots metadata index.
 *
 * Each shoot lives at `content/shoots/<slug>.mdx` with YAML frontmatter:
 *
 *   ---
 *   title: "Sarah & Tom"
 *   date: "2026-04-12"
 *   cover: "/portfolio/sarah-and-tom-cover.jpg"
 *   summary: "An afternoon ceremony at Crystal Cove."
 *   subject: "wedding"        # wedding | portrait | event
 *   featured: true            # optional — show on home/portfolio grid
 *   ---
 *
 * The portfolio grid (task #4) and the dynamic shoot route (task #5)
 * both consume this module. Keep the public surface stable.
 */

const SHOOTS_DIR = path.join(process.cwd(), "content", "shoots");

export interface ShootGalleryItem {
  src: string;
  alt: string;
  /** CSS aspect-ratio, e.g. "4/5". Defaults handled by the renderer. */
  ratio?: string;
}

export interface ShootFrontmatter {
  title: string;
  date: string;
  /** Square-ish thumbnail for the portfolio index / grid. */
  cover: string;
  /** Large editorial image at the top of the shoot story. Falls back
   *  to `cover` when omitted. */
  hero?: string;
  location?: string;
  summary?: string;
  subject?: "wedding" | "portrait" | "event";
  featured?: boolean;
  /** Optional in-story gallery, rendered after the narrative. */
  gallery?: ShootGalleryItem[];
}

export interface ShootIndexEntry extends ShootFrontmatter {
  slug: string;
}

async function listShootFiles(): Promise<string[]> {
  try {
    const entries = await fs.readdir(SHOOTS_DIR);
    return entries.filter((e) => e.endsWith(".mdx"));
  } catch (err) {
    // Directory may not exist yet during early scaffolding.
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

/**
 * Returns every shoot's frontmatter + slug, sorted newest first.
 */
export async function getAllShoots(): Promise<ShootIndexEntry[]> {
  const files = await listShootFiles();
  const entries = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.mdx$/, "");
      const raw = await fs.readFile(path.join(SHOOTS_DIR, file), "utf8");
      const { data } = matter(raw);
      return { slug, ...(data as ShootFrontmatter) };
    }),
  );
  return entries.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/**
 * Returns just the slugs — used by `generateStaticParams`.
 */
export async function getShootSlugs(): Promise<string[]> {
  const files = await listShootFiles();
  return files.map((f) => f.replace(/\.mdx$/, ""));
}
