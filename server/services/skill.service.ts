import { getTables, databaseId, tableIds, ID, listAll } from "../client";
import type { SkillRow } from "@/app/types";

/** Turns skill names into IDs (ignoring case), adding any that don't exist yet. */
export async function skillIdsByName(names: string[]): Promise<Map<string, string>> {
  const rows = await listAll<SkillRow>(tableIds.skills);
  const ids = new Map(rows.map((s) => [s.name.toLowerCase(), s.$id]));
  for (const name of names) {
    if (ids.has(name.toLowerCase())) continue;
    const created = await getTables().createRow({
      databaseId,
      tableId: tableIds.skills,
      rowId: ID.unique(),
      data: { name, category: "Other" },
    });
    ids.set(name.toLowerCase(), created.$id);
  }
  return ids;
}
