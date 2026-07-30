"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import type { DashboardStats } from "@/lib/models";

async function fetchDashboardStats(): Promise<DashboardStats> {
  return apiClient<DashboardStats>("/api/users/me/stats");
}

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.users.stats(),
    queryFn: fetchDashboardStats,
  });
}
