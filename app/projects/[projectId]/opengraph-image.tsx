import { ImageResponse } from "next/og";
import { getProjectById } from "@/server/services/project.service";

export const alt = "Student project on PeerBuild";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProjectOpengraphImage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  let title = "A student project on PeerBuild";
  let owner = "Built by students, for students.";
  let roles = "";

  try {
    const project = await getProjectById(projectId);
    title = project.title;
    owner = `by ${project.ownerName}`;
    roles = project.needs
      .filter((need) => need.spotsOpen > 0)
      .slice(0, 4)
      .map((need) => need.skill)
      .join("  ·  ");
  } catch {
    // Generic card for a missing project.
  }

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
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>PeerBuild</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: title.length > 48 ? 58 : 76,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: -2,
              maxWidth: 980,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 28, color: "rgba(244,245,247,0.72)" }}>{owner}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#f87808" }}>
          {roles || "Student projects  ·  Open roles  ·  Campus teams"}
        </div>
      </div>
    ),
    size,
  );
}
