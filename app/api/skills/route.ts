import { NextResponse } from "next/server";
import { getTables, databaseId, tableIds, Query } from "@/server/client";
import type { SkillRow } from "@/app/types";

export async function GET() {
  try {
    const result = await getTables().listRows<SkillRow>({
      databaseId,
      tableId: tableIds.skills,
      queries: [Query.limit(200)],
    });

    const skills = result.rows.map((row) => ({
      id: row.$id,
      name: row.name,
      category: row.category,
    }));

    return NextResponse.json(skills);
  } catch (error) {
    console.error("GET /api/skills error:", error);
    return NextResponse.json(
      { error: "Failed to fetch skills" },
      { status: 500 },
    );
  }
}
