"use client";

import "react-photo-album/rows.css";

import Image from "next/image";
import { useState } from "react";
import {
  RowsPhotoAlbum,
  type RenderImageContext,
  type RenderImageProps,
} from "react-photo-album";
import { Lightbox, type LightboxPhoto } from "./Lightbox";

/*
 * FeatureStrip — justified mosaic of feature photos on the home page.
 *
 * Built on react-photo-album's RowsPhotoAlbum: each photo retains
 * its native aspect ratio, and the library packs them into rows that
 * fully justify the container width. The result reads like a magazine
 * row rather than a stack of squares.
 *
 * Click any photo → opens our existing <Lightbox/> at that index.
 *
 * Mobile: library reflows narrower row heights automatically. We
 * also tune `targetRowHeight` responsively so 4 photos don't crush
 * down too small below 640px.
 */

export interface FeatureStripPhoto extends LightboxPhoto {
  /** Native pixel width — required by react-photo-album to lay out. */
  width: number;
  /** Native pixel height — required by react-photo-album to lay out. */
  height: number;
}

interface FeatureStripProps {
  photos: ReadonlyArray<FeatureStripPhoto>;
}

export function FeatureStrip({ photos }: FeatureStripProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Auto-derive an ARIA label per photo so the library's auto-wrapped
  // buttons get a meaningful name. Without `label`, the buttons ship
  // unlabeled.
  const albumPhotos = photos.map((p) => ({
    ...p,
    label: `Open preview: ${p.alt}`,
  }));

  return (
    <>
      <RowsPhotoAlbum
        photos={albumPhotos as FeatureStripPhoto[]}
        // Tune row height per breakpoint. The library calls this with
        // the current container width and we return px.
        targetRowHeight={(containerWidth) => {
          if (containerWidth < 480) return 200;
          if (containerWidth < 768) return 260;
          return 320;
        }}
        spacing={(containerWidth) => (containerWidth < 768 ? 12 : 20)}
        // Without a default container width the SSR pass renders an
        // empty <div>; the library only paints once it measures the
        // DOM. Providing a sensible desktop fallback gives us SSR
        // markup and avoids a layout flash on hydration.
        defaultContainerWidth={1120}
        onClick={({ index }) => setOpenIndex(index)}
        render={{
          image: (
            _imgProps: RenderImageProps,
            context: RenderImageContext<FeatureStripPhoto>,
          ) => {
            const { photo, width, height } = context;
            return (
              <Image
                src={photo.src}
                alt={photo.alt ?? ""}
                width={width}
                height={height}
                sizes={`${Math.ceil(width)}px`}
                className="object-cover transition duration-300 ease-out hover:saturate-110"
              />
            );
          },
        }}
      />

      <Lightbox
        photos={photos}
        openIndex={openIndex}
        onClose={() => setOpenIndex(null)}
      />
    </>
  );
}
