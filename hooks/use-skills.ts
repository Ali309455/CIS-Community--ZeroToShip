"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import type { SkillOption } from "@/lib/models";

export function useSkills() {
  return useQuery({
    queryKey: queryKeys.skills.all,
    queryFn: () => apiClient<SkillOption[]>("/api/skills", { skipAuth: true }),
    staleTime: 5 * 60_000,
  });
}
