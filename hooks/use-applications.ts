"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import type { Application } from "@/lib/models";

async function fetchApplications(direction: "sent" | "received"): Promise<Application[]> {
  return apiClient<Application[]>(`/api/applications?direction=${direction}`);
}

async function applyToProject(data: {
  projectId: string;
  skillId: string;
}): Promise<Application> {
  return apiClient<Application>("/api/applications", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

async function updateApplicationStatus(id: string, status: "accepted" | "rejected", role?: string) {
  return apiClient(`/api/applications/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status, role }),
  });
}

export function useSentApplications() {
  return useQuery({
    queryKey: queryKeys.applications.sent(),
    queryFn: () => fetchApplications("sent"),
  });
}

export function useReceivedApplications() {
  return useQuery({
    queryKey: queryKeys.applications.received(),
    queryFn: () => fetchApplications("received"),
  });
}

export function useApply() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: applyToProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.applications.sent() });
    },
  });
}

export function useAcceptApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      updateApplicationStatus(id, "accepted", role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.applications.received() });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me() });
    },
  });
}

export function useRejectApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => updateApplicationStatus(id, "rejected"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.applications.received() });
    },
  });
}
