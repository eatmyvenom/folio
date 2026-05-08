"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/*
 * Lightbox — fullscreen modal preview for a list of photos.
 *
 * Implementation notes:
 *
 * - Uses the native HTML <dialog> element. With `showModal()` the
 *   browser provides:
 *     - top-layer rendering (above everything, no portal needed)
 *     - automatic focus trap inside the dialog
 *     - automatic focus return to the trigger element on close
 *     - native ESC handling
 *     - inert background
 *   so we don't have to reimplement those by hand.
 *
 * - Backdrop click: clicking the dialog element itself (rather than
 *   its child content) means the user clicked the ::backdrop area.
 *   We detect with target === dialogRef.current and call .close().
 *
 * - Arrow keys cycle prev/next within the photo set. Wraps at the
 *   ends. Numeric index is held in local state so the dialog can stay
 *   open while the user pages through.
 *
 * - We use object-contain so the full uncropped photo fits inside the
 *   viewport regardless of aspect ratio. No fixed dimensions —
 *   max-w/max-h relative to viewport.
 *
 * Reusable: only depends on `photos` + `openIndex` + `onClose`. Any
 * page can drop this in.
 */

export interface LightboxPhoto {
  src: string;
  alt: string;
}

interface LightboxProps {
  photos: ReadonlyArray<LightboxPhoto>;
  /** Current photo index. Pass `null` to keep the dialog closed. */
  openIndex: number | null;
  onClose: () => void;
}

export function Lightbox({ photos, openIndex, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number>(openIndex ?? 0);

  // Reset the visible index whenever the parent opens the lightbox
  // at a different starting tile. Done during render via the
  // "snapshot" pattern so we don't trigger a cascading effect.
  const [openIndexSnapshot, setOpenIndexSnapshot] = useState(openIndex);
  if (openIndexSnapshot !== openIndex) {
    setOpenIndexSnapshot(openIndex);
    if (openIndex !== null) setIndex(openIndex);
  }

  // Imperatively drive the dialog's top-layer state. The dialog
  // element isn't React-controlled — we have to call .showModal() /
  // .close() on the DOM node ourselves.
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (openIndex !== null) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [openIndex]);

  // Arrow keys advance the photo. ESC is handled by the browser via
  // the dialog's `cancel` event, which then fires `close` — see below.
  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setIndex((i) => (i + 1) % photos.length);
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => (i - 1 + photos.length) % photos.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openIndex, photos.length]);

  if (photos.length === 0) return null;
  const current = photos[index] ?? photos[0];

  return (
    <dialog
      ref={dialogRef}
      // Fires when the browser closes the dialog by any means (ESC,
      // .close() call, form submission). Bubbles back to React state.
      onClose={onClose}
      // Backdrop click — `e.target === dialog` means the click landed
      // on the dialog's ::backdrop pseudo, not on its child content.
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          dialogRef.current?.close();
        }
      }}
      className={[
        // Reset default <dialog> styling and lift to fullscreen.
        "fixed inset-0 m-0 max-h-none max-w-none w-screen h-screen",
        "bg-transparent p-0 text-bg",
        // The ::backdrop is styled below in <style jsx> via Tailwind's
        // arbitrary variant — but it doesn't apply through Tailwind v4
        // ::backdrop yet, so we set it inline in globals via dialog::backdrop.
        "backdrop:bg-ink/90",
      ].join(" ")}
      aria-label="Photo preview"
    >
      {/* Close button — top right. Lives outside the image-clickbox
          so its click doesn't bubble to the backdrop handler. */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dialogRef.current?.close();
        }}
        aria-label="Close preview"
        className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full text-bg hover:bg-bg/10 transition-colors"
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

      {/* Prev / next nav — visible on hover, always present for
          keyboard / touch. Stop propagation so they don't trigger the
          backdrop click. */}
      {photos.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((i) => (i - 1 + photos.length) % photos.length);
            }}
            aria-label="Previous photo"
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full text-bg hover:bg-bg/10 transition-colors"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M14 4l-8 7 8 7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((i) => (i + 1) % photos.length);
            }}
            aria-label="Next photo"
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full text-bg hover:bg-bg/10 transition-colors"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M8 4l8 7-8 7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </>
      )}

      {/* Image container. `relative` + sized parent lets next/image
          fill responsively. Object-contain keeps the full frame. */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="relative w-full max-w-5xl flex-1 min-h-0">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="(max-width: 768px) 100vw, 80vw"
            className="object-contain"
            priority
          />
        </div>
        {/* Caption */}
        <p className="mt-4 max-w-2xl text-center text-xs sm:text-sm text-bg/70">
          {current.alt}
          {photos.length > 1 && (
            <span className="ml-3 text-bg/40">
              {index + 1} / {photos.length}
            </span>
          )}
        </p>
      </div>
    </dialog>
  );
}
