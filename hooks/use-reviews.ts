"use client";

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { Review } from "@/lib/models";

function useInvalidateReviews(projectId: string) {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.workspace.detail(projectId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
  };
}

export function useSaveReview(projectId: string) {
  const invalidate = useInvalidateReviews(projectId);
  return useMutation({
    mutationFn: ({
      reviewId,
      revieweeId,
      body,
      skills,
    }: {
      reviewId?: string;
      revieweeId: string;
      body: string;
      skills: string[];
    }) =>
      reviewId
        ? apiClient<Review>(`/api/projects/${projectId}/reviews/${reviewId}`, {
            method: "PATCH",
            body: JSON.stringify({ body, skills }),
          })
        : apiClient<Review>(`/api/projects/${projectId}/reviews`, {
            method: "POST",
            body: JSON.stringify({ revieweeId, body, skills }),
          }),
    onSuccess: (_review, variables) => {
      invalidate();
      toast.success(variables.reviewId ? "Review updated" : "Review published");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, reviewId }: { projectId: string; reviewId: string }) =>
      apiClient(`/api/projects/${projectId}/reviews/${reviewId}`, { method: "DELETE" }),
    onSuccess: (_data, { projectId }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.workspace.detail(projectId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      toast.success("Review removed");
    },
    onError: (error: Error) => toast.error(error.message),
  });
}
