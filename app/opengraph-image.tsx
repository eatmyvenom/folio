import { ImageResponse } from "next/og";

/*
 * Default OG image, served at /opengraph-image. Stays in sync with the
 * brand by being generated rather than authored. Individual pages can
 * override by adding their own opengraph-image.tsx in their segment.
 *
 * 1200×630 is the canonical OG ratio (Twitter, Facebook, iMessage).
 */

export const alt = "JH · Jacob Hagan Photography";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#fafaf9",
          color: "#0a0a0a",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 96px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: "0.3em",
            color: "#525252",
            textTransform: "uppercase",
          }}
        >
          JH · Jacob Hagan Photography
        </div>
        <div
          style={{
            fontSize: 132,
            lineHeight: 1,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <span>Weddings,</span>
          <span>Portraits, &amp;</span>
          <span>Events.</span>
        </div>
        <div
          style={{
            fontSize: 26,
            color: "#525252",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Orange County, CA</span>
          <span>jacobhaganphoto.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
