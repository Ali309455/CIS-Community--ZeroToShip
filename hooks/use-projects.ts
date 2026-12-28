"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import { useHideSamples } from "@/hooks/use-hide-samples";
import { isMockProjectId } from "@/mocks/ids";
import type { Project } from "@/lib/models";
import type { ProjectFormValues } from "@/components/projects/project-form";

async function fetchProjects(params?: Record<string, string>): Promise<Project[]> {
  const search = params ? "?" + new URLSearchParams(params).toString() : "";
  return apiClient<Project[]>(`/api/projects${search}`, { skipAuth: true });
}

async function fetchProject(id: string): Promise<Project> {
  return apiClient<Project>(`/api/projects/${id}`, { skipAuth: true });
}

function createProjectApi(data: ProjectFormValues): Promise<Project> {
  return apiClient<Project>("/api/projects", { method: "POST", body: JSON.stringify(data) });
}

function updateProjectApi(id: string, data: ProjectFormValues): Promise<Project> {
  return apiClient<Project>(`/api/projects/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

const withoutSamples = (projects: Project[]) => projects.filter((p) => !isMockProjectId(p.id));

export function useProjects(filters?: Record<string, string>) {
  const hideSamples = useHideSamples();
  return useQuery({
    queryKey: queryKeys.projects.list(filters),
    queryFn: () => fetchProjects(filters),
    select: hideSamples ? withoutSamples : undefined,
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
      queryClient.invalidateQueries({ queryKey: queryKeys.skills.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me() });
    },
  });
}

export function useUpdateProject(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ProjectFormValues) => updateProjectApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.skills.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.lists() });
    },
  });
}
