import { tableIds, Query, listAll } from "@/server/client";
import { cached } from "@/server/cache";
import { handle } from "@/server/http";
import type { SkillRow } from "@/app/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    return cached("skills", 60_000, async () => {
      const rows = await listAll<SkillRow>(tableIds.skills, [Query.orderAsc("name")]);
      return rows.map((row) => ({ id: row.$id, name: row.name, category: row.category }));
    });
  });
}
