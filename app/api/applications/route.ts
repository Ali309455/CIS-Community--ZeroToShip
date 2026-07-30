import { NextRequest, NextResponse } from "next/server";
import { getSentApplications, getReceivedApplications, applyToProject } from "@/server/services/application.service";
import { getUserIdFromRequest } from "@/app/appwrite/auth.server";

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const direction = searchParams.get("direction") ?? "sent";

    if (direction === "received") {
      const applications = await getReceivedApplications(userId);
      return NextResponse.json(applications);
    }

    const applications = await getSentApplications(userId);
    return NextResponse.json(applications);
  } catch (error) {
    console.error("GET /api/applications error:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const { projectId, skillId } = body;

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 },
      );
    }

    const application = await applyToProject({
      projectId,
      applicantId: userId,
      skillId: skillId ?? "",
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("POST /api/applications error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 },
    );
  }
}
