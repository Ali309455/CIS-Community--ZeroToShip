import { NextRequest, NextResponse } from "next/server";
import { acceptApplication, rejectApplication } from "@/server/services/application.service";
import { getProjectById } from "@/server/services/project.service";
import { getUserIdFromRequest } from "@/app/appwrite/auth.server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { status, role } = body;

    if (status === "accepted") {
      const result = await acceptApplication(id, role ?? "Member");
      if (!result) {
        return NextResponse.json(
          { error: "Application not found" },
          { status: 404 },
        );
      }

      const project = await getProjectById(result.projectId);
      if (!project || project.owner !== userId) {
        return NextResponse.json(
          { error: "Only the project owner can accept applications" },
          { status: 403 },
        );
      }

      return NextResponse.json(result);
    }

    if (status === "rejected") {
      const result = await rejectApplication(id);
      if (!result) {
        return NextResponse.json(
          { error: "Application not found" },
          { status: 404 },
        );
      }
      return NextResponse.json(result);
    }

    return NextResponse.json(
      { error: "Invalid status" },
      { status: 400 },
    );
  } catch (error) {
    console.error("PATCH /api/applications/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update application" },
      { status: 500 },
    );
  }
}
