import { tableIds, Query, listAll } from "@/server/client";
import { cached } from "@/server/cache";
import { handle } from "@/server/http";
import { MOCK_SKILLS } from "@/mocks";
import type { SkillRow } from "@/app/types";
import type { SkillOption } from "@/lib/models";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const skills = await cached("skills", 60_000, async () => {
      const rows = await listAll<SkillRow>(tableIds.skills, [Query.orderAsc("name")]);
      return rows.map((row) => ({ id: row.$id, name: row.name, category: row.category }));
    });
    const seen = new Set(skills.map((s) => s.name.toLowerCase()));
    const merged: SkillOption[] = [...skills];
    for (const skill of MOCK_SKILLS) {
      const key = skill.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(skill);
    }
    return merged.sort((a, b) => a.name.localeCompare(b.name));
  });
}
