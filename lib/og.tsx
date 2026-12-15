import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Plain branded share card for LinkedIn and other link previews. */
export function ogCard(eyebrow: string, title: string, foot: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F8FAFC",
          padding: "72px 80px",
          borderTop: "14px solid #A37F3D",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#A37F3D", textTransform: "uppercase", fontFamily: "monospace" }}>
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize: title.length > 60 ? 62 : 76, lineHeight: 1.05, color: "#0B1B3D", letterSpacing: -2, maxWidth: 1000 }}>
          {title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#4A5568", fontFamily: "sans-serif" }}>
          <span>{foot}</span>
          <span style={{ color: "#0B1B3D", fontWeight: 700 }}>HorizonsAI</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
