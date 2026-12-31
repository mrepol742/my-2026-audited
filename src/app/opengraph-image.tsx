import { ImageResponse } from "next/og";

export const alt = "My 2026, Audited. Qualified this year.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#ffd21e",
        color: "#0d0d12",
        padding: 64,
      }}
    >
      <div style={{ display: "flex", fontSize: 38 }}>My 2026, Audited</div>
      <div
        style={{
          display: "flex",
          fontSize: 150,
          lineHeight: 1,
          letterSpacing: -7,
          width: 900,
        }}
      >
        Qualified this year.
      </div>
      <div style={{ display: "flex", fontSize: 32 }}>
        Melvin Jones Repol. A story, not a real audit.
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: -190,
          top: 95,
          width: 440,
          height: 440,
          borderRadius: 440,
          border: "80px solid #2340ff",
        }}
      />
    </div>,
    size,
  );
}
