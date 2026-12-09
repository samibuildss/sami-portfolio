import { ImageResponse } from "next/og";

export const alt =
  "Sami Houtsonen – portfolio för AI-verktyg, GARVIS och egna projekt";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px 80px",
          background:
            "linear-gradient(150deg, #0b0b12 0%, #08080c 45%, #0d0b1a 100%)",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -120,
            width: 620,
            height: 620,
            borderRadius: 999,
            background: "rgba(99,102,241,0.22)",
            filter: "blur(120px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -220,
            left: -100,
            width: 520,
            height: 520,
            borderRadius: 999,
            background: "rgba(16,185,129,0.12)",
            filter: "blur(120px)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "#6366f1",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            S
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 600 }}>
              Sami Houtsonen
            </div>
            <div style={{ fontSize: 17, color: "#a1a1aa" }}>samidev.se</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div
            style={{
              fontSize: 62,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              maxWidth: 900,
            }}
          >
            Jag bygger verktyg för problem jag själv stöter på.
          </div>
          <div
            style={{
              fontSize: 24,
              color: "#c4c4cc",
              maxWidth: 780,
              lineHeight: 1.4,
            }}
          >
            GARVIS under utveckling · egna verktyg · demos av webbappar
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 18,
            color: "#818cf8",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          Öppen för samarbete
        </div>
      </div>
    ),
    size,
  );
}
