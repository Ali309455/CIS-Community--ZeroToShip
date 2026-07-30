import { NextRequest, NextResponse } from "next/server";
import { listProjects, createProject } from "@/server/services/project.service";
import { getTables, databaseId, tableIds } from "@/server/client";
import { getUserIdFromRequest } from "@/app/appwrite/auth.server";
import type { UserRow } from "@/app/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, string> = {};
    const status = searchParams.get("status");
    const skill = searchParams.get("skill");
    const university = searchParams.get("university");
    const ownerId = searchParams.get("ownerId");
    const limit = searchParams.get("limit");

    if (status) params.status = status;
    if (skill) params.skill = skill;
    if (university) params.university = university;
    if (ownerId) params.ownerId = ownerId;
    if (limit) params.limit = limit;

    const projects = await listProjects(params);
    return NextResponse.json(projects);
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request);
    console.log(userId)
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const { title, description, status, scale, needs } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required" },
        { status: 400 },
      );
    }

    const userRow = await getTables().getRow<UserRow>({
      databaseId,
      tableId: tableIds.users,
      rowId: userId,
    });

    const project = await createProject({
      ownerId: userId,
      ownerName: userRow?.name ?? "Unknown",
      title,
      description,
      status: status ?? "recruiting",
      scale: scale ?? "personal",
      needs: needs ?? [],
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 },
    );
  }
}
