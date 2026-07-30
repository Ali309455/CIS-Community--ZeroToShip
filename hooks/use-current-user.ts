"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import type { UserProfile } from "@/lib/models";

async function fetchCurrentUser(): Promise<UserProfile> {
  return apiClient<UserProfile>("/api/users/me");
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.users.me(),
    queryFn: fetchCurrentUser,
    retry: false,
  });
}
