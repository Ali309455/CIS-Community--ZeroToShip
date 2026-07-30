"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import dbservice from "@/app/appwrite/dbservice";
import type { SkillOption } from "@/lib/models";

async function fetchSkills(): Promise<SkillOption[]> {
  const result = await dbservice.listSkills();
  if (!result) return [];
  return result.rows.map((row) => ({
    id: row.$id,
    name: row.name,
    category: row.category,
  }));
}

export function useSkills() {
  return useQuery({
    queryKey: queryKeys.skills.all,
    queryFn: fetchSkills,
    staleTime: 5 * 60_000,
  });
}
