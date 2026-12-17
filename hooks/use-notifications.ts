"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiClient } from "@/lib/api-client";
import type { NotificationSummary } from "@/lib/models";

function fetchNotifications(): Promise<NotificationSummary> {
  return apiClient<NotificationSummary>("/api/notifications");
}

function markRead(id: string) {
  return apiClient(`/api/notifications/${id}`, { method: "PATCH" });
}

function markAllRead() {
  return apiClient("/api/notifications/read-all", { method: "POST" });
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: fetchNotifications,
    enabled,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markRead,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all });
      const previous = queryClient.getQueryData<NotificationSummary>(queryKeys.notifications.all);
      if (previous) {
        const target = previous.notifications.find((n) => n.id === id);
        queryClient.setQueryData<NotificationSummary>(queryKeys.notifications.all, {
          notifications: previous.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          unreadCount: Math.max(0, previous.unreadCount - (target && !target.read ? 1 : 0)),
        });
      }
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.notifications.all, context.previous);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all });
      const previous = queryClient.getQueryData<NotificationSummary>(queryKeys.notifications.all);
      if (previous) {
        queryClient.setQueryData<NotificationSummary>(queryKeys.notifications.all, {
          notifications: previous.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        });
      }
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.notifications.all, context.previous);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}
