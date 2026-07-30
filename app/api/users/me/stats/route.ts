import { NextRequest, NextResponse } from "next/server";
import { getDashboardStats } from "@/server/services/stats.service";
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

    const stats = await getDashboardStats(userId);
    return NextResponse.json(stats);
  } catch (error) {
    console.error("GET /api/users/me/stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 },
    );
  }
}
