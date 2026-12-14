"use client";

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

/** Changes that touch teams, applications and stats at once, so refresh everything. */
function useWrite<T>(run: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => void queryClient.invalidateQueries(),
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteProject(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient(`/api/projects/${projectId}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Project deleted");
      queryClient.removeQueries({ queryKey: ["projects", "detail", projectId] });
      void queryClient.invalidateQueries();
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useAddMember(projectId: string) {
  return useWrite((input: { email: string; role: string }) =>
    apiClient(`/api/projects/${projectId}/members`, { method: "POST", body: JSON.stringify(input) }),
  );
}

export function useRemoveMember(projectId: string) {
  return useWrite((userId: string) =>
    apiClient(`/api/projects/${projectId}/members/${userId}`, { method: "DELETE" }),
  );
}

export function useWithdrawApplication() {
  return useWrite((id: string) => apiClient(`/api/applications/${id}`, { method: "DELETE" }));
}
