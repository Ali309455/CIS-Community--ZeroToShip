"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import type { UserProfile } from "@/lib/models";

async function fetchUserProfile(username: string): Promise<UserProfile> {
  return apiClient<UserProfile>(`/api/users/${username}`, { skipAuth: true });
}

export function useUserProfile(username: string) {
  return useQuery({
    queryKey: queryKeys.users.profile(username),
    queryFn: () => fetchUserProfile(username),
    enabled: !!username,
  });
}
