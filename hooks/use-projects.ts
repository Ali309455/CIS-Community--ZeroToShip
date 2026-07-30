"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import type { Project } from "@/lib/models";

async function fetchProjects(params?: Record<string, string>): Promise<Project[]> {
  const search = params ? "?" + new URLSearchParams(params).toString() : "";
  return apiClient<Project[]>(`/api/projects${search}`, { skipAuth: true });
}

async function fetchProject(id: string): Promise<Project> {
  return apiClient<Project>(`/api/projects/${id}`, { skipAuth: true });
}

async function createProjectApi(data: {
  title: string;
  description: string;
  status: string;
  scale: string;
  needs: { skillId: string; roleTitle: string; spotsOpen: number }[];
}): Promise<Project> {
  return apiClient<Project>("/api/projects", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

async function updateProjectApi(id: string, data: Partial<{
  title: string;
  description: string;
  status: string;
  scale: string;
}>): Promise<Project> {
  return apiClient<Project>(`/api/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function useProjects(filters?: Record<string, string>) {
  return useQuery({
    queryKey: queryKeys.projects.list(filters),
    queryFn: () => fetchProjects(filters),
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => fetchProject(id),
    enabled: !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProjectApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me() });
    },
  });
}

export function useUpdateProject(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof updateProjectApi>[1]) => updateProjectApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.lists() });
    },
  });
}
