import { ImageResponse } from "next/og";

/*
 * Generated favicon — Next.js auto-discovers `app/icon.tsx` and serves
 * it at /icon. We render a 32×32 monogram in the brand palette so the
 * favicon matches the site without shipping a separate asset.
 */

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0a",
          color: "#fafaf9",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        JH
      </div>
    ),
    { ...size },
  );
}
