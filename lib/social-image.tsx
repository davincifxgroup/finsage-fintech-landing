import { ImageResponse } from "next/og";

export const socialImageSize = { width: 1200, height: 630 };

/** Social preview in the brand's colours. No performance figures: previews are cached by
 *  other sites and would go out of date. */
export function socialImage(eyebrow: string, title: string, line: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 76,
          background: "linear-gradient(115deg, #ffeaf4 0%, #ffffff 38%, #e4efff 100%)", color: "#000",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30 }}>
          <div style={{ width: 16, height: 16, borderRadius: 16, background: "#1d4fd7" }} />
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize: title.length > 34 ? 76 : 96, lineHeight: 1.02, letterSpacing: -3 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30, color: "#444" }}>
          <div style={{ display: "flex" }}>{line}</div>
          <div style={{ width: 180, height: 10, borderRadius: 10, background: "linear-gradient(90deg, #1d4fd7, #0a78ad)" }} />
        </div>
      </div>
    ),
    socialImageSize,
  );
}
