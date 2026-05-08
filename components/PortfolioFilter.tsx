"use client";

import { useMemo, useState } from "react";
import { Gallery, type GalleryItem } from "./Gallery";

/*
 * Client-side category filter for /portfolio.
 *
 * Pills: All · Couples · Portraits · Engagements · Creative
 *
 * Each pill maps to one or more `label` values on the underlying
 * curated grid. Headshots and grad portraits roll up into Portraits
 * — they don't have enough volume to deserve their own pill yet, and
 * they read as portrait work editorially.
 *
 * State is in-memory; no URL query param. Switching is instantaneous
 * because the entire grid is already in the DOM (we just hide the
 * non-matching tiles by filtering before render).
 */

type FilterId = "all" | "couples" | "portraits" | "engagements" | "creative";

interface FilterDef {
  id: FilterId;
  label: string;
  /** Item is included when its `label` is in this set. `null` = all. */
  match: ReadonlySet<string> | null;
}

const FILTERS: ReadonlyArray<FilterDef> = [
  { id: "all", label: "All", match: null },
  { id: "couples", label: "Couples", match: new Set(["couple"]) },
  {
    id: "portraits",
    label: "Portraits",
    match: new Set(["portrait", "headshot", "grad"]),
  },
  { id: "engagements", label: "Engagements", match: new Set(["engagement"]) },
  { id: "creative", label: "Creative", match: new Set(["creative"]) },
];

interface PortfolioFilterProps {
  items: ReadonlyArray<GalleryItem>;
}

export function PortfolioFilter({ items }: PortfolioFilterProps) {
  const [active, setActive] = useState<FilterId>("all");

  // Per-filter counts, computed once. Mirrors `FILTERS` shape.
  const counts = useMemo(() => {
    const out: Record<FilterId, number> = {
      all: items.length,
      couples: 0,
      portraits: 0,
      engagements: 0,
      creative: 0,
    };
    for (const item of items) {
      const label = item.label ?? "";
      for (const f of FILTERS) {
        if (f.id === "all") continue;
        if (f.match?.has(label)) out[f.id] += 1;
      }
    }
    return out;
  }, [items]);

  const filtered = useMemo(() => {
    const f = FILTERS.find((x) => x.id === active);
    if (!f || f.match === null) return items;
    return items.filter((item) => f.match!.has(item.label ?? ""));
  }, [items, active]);

  return (
    <>
      {/* Pill row — toggle buttons (not tabs; there's no panel switch). */}
      <div
        role="group"
        aria-label="Filter portfolio by subject"
        className="mb-10 -mx-1 flex flex-wrap gap-2 sm:gap-3 overflow-x-auto"
      >
        {FILTERS.map((f) => {
          const isActive = f.id === active;
          const count = counts[f.id];
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(f.id)}
              className={[
                "inline-flex items-center gap-2 whitespace-nowrap rounded-full",
                "px-4 py-2 text-sm tracking-wide",
                "transition-colors duration-200 ease-out",
                isActive
                  ? "bg-ink text-bg"
                  : "border border-subtle/60 text-muted hover:border-ink hover:text-ink",
              ].join(" ")}
            >
              <span>{f.label}</span>
              <span
                className={[
                  "text-xs tabular-nums",
                  isActive ? "text-bg/70" : "text-subtle",
                ].join(" ")}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtered gallery (or empty state). */}
      {filtered.length === 0 ? (
        <p className="py-16 text-sm text-subtle italic">
          No work yet in this series.
        </p>
      ) : (
        <Gallery items={filtered} />
      )}
    </>
  );
}
