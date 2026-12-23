"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { ConversationThread, DirectMessage, MessagesInbox } from "@/lib/models";

function isAccessError(error: Error): boolean {
  return error instanceof ApiError && [401, 403, 404].includes(error.status);
}

export function useConversations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.messages.conversations(),
    queryFn: () => apiClient<MessagesInbox>("/api/messages"),
    enabled,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
    retry: (failureCount, error) => !isAccessError(error) && failureCount < 2,
  });
}

export function useUnreadMessages(enabled = true) {
  return useQuery({
    queryKey: queryKeys.messages.unread(),
    queryFn: () => apiClient<{ unread: number }>("/api/messages/unread"),
    enabled,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 10_000,
    retry: (failureCount, error) => !isAccessError(error) && failureCount < 2,
  });
}

function conversationQueryOptions(peerId: string) {
  return {
    queryKey: queryKeys.messages.thread(peerId),
    queryFn: () => apiClient<ConversationThread>(`/api/messages/${peerId}`),
    enabled: !!peerId,
    refetchInterval: 8_000,
    refetchOnWindowFocus: true,
    staleTime: 4_000,
    retry: (failureCount: number, error: Error) => !isAccessError(error) && failureCount < 2,
  };
}

export function useConversation(peerId: string) {
  return useQuery(conversationQueryOptions(peerId));
}

export function usePrefetchConversation() {
  const queryClient = useQueryClient();
  return useCallback(
    (peerId: string) => {
      if (!peerId) return;
      void queryClient.prefetchQuery(conversationQueryOptions(peerId));
    },
    [queryClient],
  );
}

export function useMarkConversationRead(peerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiClient<{ ok: true }>(`/api/messages/${peerId}/read`, {
        method: "POST",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.messages.conversations() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.messages.unread() });
    },
  });
}

function useInvalidateMessages(peerId: string) {
  const queryClient = useQueryClient();
  const conversations = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.messages.conversations() });
  const unread = () => queryClient.invalidateQueries({ queryKey: queryKeys.messages.unread() });
  const thread = () => queryClient.invalidateQueries({ queryKey: queryKeys.messages.thread(peerId) });
  return { conversations, unread, thread };
}

const onError = (error: Error) => toast.error(error.message);

export function useSendMessage(peerId: string) {
  const { conversations, unread, thread } = useInvalidateMessages(peerId);
  return useMutation({
    mutationFn: (body: string) =>
      apiClient<DirectMessage>(`/api/messages/${peerId}`, {
        method: "POST",
        body: JSON.stringify({ body }),
      }),
    onSuccess: () => {
      void thread();
      void conversations();
      void unread();
    },
    onError,
  });
}

export function useDeleteMessage(peerId: string) {
  const { conversations, unread, thread } = useInvalidateMessages(peerId);
  return useMutation({
    mutationFn: (messageId: string) =>
      apiClient(`/api/messages/${peerId}/${messageId}`, { method: "DELETE" }),
    onSuccess: () => {
      void thread();
      void conversations();
      void unread();
    },
    onError,
  });
}
