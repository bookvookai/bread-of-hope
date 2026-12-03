import { ImageResponse } from "next/og";
import { OgMark, ogFonts } from "@/lib/og";

export const alt = "Bread of Hope: feeding the body, soul, and spirit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Default social share card for every page without its own image.
 * Placeholder until real photography exists (P9 can add a photo variant).
 */
export default async function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "linear-gradient(135deg, #144047 0%, #0C2A2F 100%)",
        color: "white",
        fontFamily: "Manrope",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -140,
          bottom: -220,
          width: 620,
          height: 620,
          borderRadius: 9999,
          border: "64px solid rgba(19,137,153,0.35)",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <OgMark size={72} />
        <div
          style={{
            display: "flex",
            fontSize: 40,
            fontWeight: 800,
            letterSpacing: -1,
          }}
        >
          Bread <span style={{ color: "#F0AB24", margin: "0 12px" }}>of</span>{" "}
          Hope
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          maxWidth: 900,
        }}
      >
        <div
          style={{
            fontSize: 76,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -2.5,
          }}
        >
          Feeding the body, soul, and spirit.
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 600,
            color: "rgba(255,255,255,0.8)",
          }}
        >
          Brightening futures, one child at a time.
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 24,
          fontWeight: 600,
        }}
      >
        <div
          style={{
            width: 48,
            height: 4,
            borderRadius: 4,
            background: "#E93624",
          }}
        />
        breadhopelife.org
      </div>
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
