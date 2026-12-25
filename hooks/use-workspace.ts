"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
  TaskStatus,
  Workspace,
  WorkspaceLink,
  WorkspaceMessage,
  WorkspaceTask,
} from "@/lib/models";

function isAccessError(error: Error): boolean {
  return error instanceof ApiError && [401, 403, 404].includes(error.status);
}

function fetchWorkspace(projectId: string): Promise<Workspace> {
  return apiClient<Workspace>(`/api/projects/${projectId}/workspace`);
}

function fetchMessages(projectId: string): Promise<WorkspaceMessage[]> {
  return apiClient<WorkspaceMessage[]>(`/api/projects/${projectId}/messages`);
}

export function useWorkspace(projectId: string) {
  return useQuery({
    queryKey: queryKeys.workspace.detail(projectId),
    queryFn: () => fetchWorkspace(projectId),
    enabled: !!projectId,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
    retry: (failureCount, error) => !isAccessError(error) && failureCount < 2,
  });
}

export function useWorkspaceMessages(projectId: string) {
  return useQuery({
    queryKey: queryKeys.workspace.messages(projectId),
    queryFn: () => fetchMessages(projectId),
    enabled: !!projectId,
    refetchInterval: 8_000,
    refetchOnWindowFocus: true,
    staleTime: 4_000,
    retry: (failureCount, error) => !isAccessError(error) && failureCount < 2,
  });
}

function useInvalidateWorkspace(projectId: string) {
  const queryClient = useQueryClient();
  const detail = () => queryClient.invalidateQueries({ queryKey: queryKeys.workspace.detail(projectId) });
  const messages = () => queryClient.invalidateQueries({ queryKey: queryKeys.workspace.messages(projectId) });
  return { detail, messages };
}

const onError = (error: Error) => toast.error(error.message);

export function useSendMessage(projectId: string) {
  const { messages } = useInvalidateWorkspace(projectId);
  return useMutation({
    mutationFn: (body: string) =>
      apiClient<WorkspaceMessage>(`/api/projects/${projectId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body }),
      }),
    onSuccess: () => void messages(),
    onError,
  });
}

export function useDeleteMessage(projectId: string) {
  const { messages } = useInvalidateWorkspace(projectId);
  return useMutation({
    mutationFn: (messageId: string) =>
      apiClient(`/api/projects/${projectId}/messages/${messageId}`, { method: "DELETE" }),
    onSuccess: () => void messages(),
    onError,
  });
}

export function useCreateTask(projectId: string) {
  const { detail } = useInvalidateWorkspace(projectId);
  return useMutation({
    mutationFn: (input: { title: string; assigneeId?: string; dueDate?: string }) =>
      apiClient<WorkspaceTask>(`/api/projects/${projectId}/tasks`, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => void detail(),
    onError,
  });
}

export function useUpdateTask(projectId: string) {
  const { detail } = useInvalidateWorkspace(projectId);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      ...patch
    }: {
      taskId: string;
      title?: string;
      status?: TaskStatus;
      assigneeId?: string;
      dueDate?: string | null;
    }) =>
      apiClient<WorkspaceTask>(`/api/projects/${projectId}/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onMutate: async ({ taskId, ...patch }) => {
      const key = queryKeys.workspace.detail(projectId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Workspace>(key);
      if (previous) {
        queryClient.setQueryData<Workspace>(key, {
          ...previous,
          tasks: previous.tasks.map((task) => (task.id === taskId ? { ...task, ...patch } : task)),
        });
      }
      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.workspace.detail(projectId), context.previous);
      }
      onError(error);
    },
    onSettled: () => void detail(),
  });
}

export function useDeleteTask(projectId: string) {
  const { detail } = useInvalidateWorkspace(projectId);
  return useMutation({
    mutationFn: (taskId: string) =>
      apiClient(`/api/projects/${projectId}/tasks/${taskId}`, { method: "DELETE" }),
    onSuccess: () => void detail(),
    onError,
  });
}

export function useAddLink(projectId: string) {
  const { detail } = useInvalidateWorkspace(projectId);
  return useMutation({
    mutationFn: (input: { label: string; url: string }) =>
      apiClient<WorkspaceLink>(`/api/projects/${projectId}/links`, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => void detail(),
    onError,
  });
}

export function useDeleteLink(projectId: string) {
  const { detail } = useInvalidateWorkspace(projectId);
  return useMutation({
    mutationFn: (linkId: string) =>
      apiClient(`/api/projects/${projectId}/links/${linkId}`, { method: "DELETE" }),
    onSuccess: () => void detail(),
    onError,
  });
}

export function useSaveWorkspaceNote(projectId: string) {
  const { detail } = useInvalidateWorkspace(projectId);
  return useMutation({
    mutationFn: (note: string) =>
      apiClient<{ note: string }>(`/api/projects/${projectId}/workspace`, {
        method: "PATCH",
        body: JSON.stringify({ note }),
      }),
    onSuccess: () => void detail(),
    onError,
  });
}
