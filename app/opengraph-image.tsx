import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION } from "@/lib/seo";

export const alt = "PeerBuild — Find the team that needs your skill";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#002048",
          color: "#f4f5f7",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 20, height: 56, background: "#f87808" }} />
          <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1 }}>PeerBuild</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5, maxWidth: 940 }}>
            Find the team that needs your skill.
          </div>
          <div style={{ fontSize: 28, lineHeight: 1.4, color: "rgba(244,245,247,0.72)", maxWidth: 880 }}>
            {SITE_DESCRIPTION}
          </div>
        </div>
        <div style={{ display: "flex", gap: 20, fontSize: 24, color: "rgba(244,245,247,0.6)" }}>
          <span>Campus projects</span>
          <span>·</span>
          <span>Open roles</span>
          <span>·</span>
          <span>Student teams</span>
        </div>
      </div>
    ),
    size,
  );
}
