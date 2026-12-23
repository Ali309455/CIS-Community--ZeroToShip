"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/shared/ui";
import { ThreadChat } from "./thread";
import { useConversation, useMarkConversationRead } from "@/hooks/use-messages";
import { useAuth } from "@/providers/auth-provider";
import { queryKeys } from "@/lib/query-keys";
import { ApiError } from "@/lib/api-client";

function ThreadPaneSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col" aria-label="Loading conversation" aria-busy="true">
      <div className="flex shrink-0 items-center gap-3 border-b px-4 py-4 sm:px-5">
        <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-hidden px-4 py-4 sm:px-5">
        <div className="flex items-start gap-2.5">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-10 w-48" />
          </div>
        </div>
        <div className="flex flex-row-reverse items-start gap-2.5">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="ml-auto h-3 w-16" />
            <Skeleton className="h-10 w-56" />
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-10 w-40" />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-end gap-2 border-t px-4 py-3 sm:px-5">
        <Skeleton className="h-12 flex-1" />
        <Skeleton className="h-12 w-16" />
      </div>
    </div>
  );
}

function PaneState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[18rem] flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <p className="text-xl font-extrabold">{title}</p>
      <p className="mt-2 max-w-sm text-sm text-muted-text">{message}</p>
      {action && <div className="mt-5">{action}</div>}
      <Link
        href="/messages"
        scroll={false}
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline lg:hidden"
      >
        <ArrowLeft size={15} /> Back to messages
      </Link>
    </div>
  );
}

export function ThreadPane({ peerId }: { peerId: string }) {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const { data: thread, isLoading, isError, error, refetch } = useConversation(peerId);
  const { mutate: markRead } = useMarkConversationRead(peerId);
  const handled403Peer = useRef<string | null>(null);

  const status = error instanceof ApiError ? error.status : 0;

  useEffect(() => {
    if (!isError || status !== 403 || handled403Peer.current === peerId) return;
    handled403Peer.current = peerId;
    void queryClient.invalidateQueries({ queryKey: queryKeys.messages.conversations() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.messages.unread() });
  }, [isError, status, peerId, queryClient]);

  useEffect(() => {
    if (!thread) return;
    markRead();
  }, [thread, markRead]);

  if (isError && status === 403) {
    return (
      <PaneState
        title="This conversation isn't available"
        message={
          error instanceof Error ? error.message : "You can only message people you share a project with."
        }
      />
    );
  }

  if (isError && status === 400) {
    return (
      <PaneState
        title="You can't message yourself"
        message="Open a teammate's profile or the team workspace to start a conversation."
      />
    );
  }

  if (isError && status === 404) {
    return <PaneState title="Person not found" message="This person may no longer have an account." />;
  }

  if (isError && status === 401) {
    return (
      <PaneState
        title="Please sign in again"
        message="Your session has expired, so this conversation couldn't be opened."
        action={
          <Link href="/sign-in" className="pb-btn pb-btn-signal">
            Sign in
          </Link>
        }
      />
    );
  }

  if (isLoading) return <ThreadPaneSkeleton />;

  if (!thread) {
    return (
      <PaneState
        title="Couldn't open this conversation"
        message={error instanceof Error ? error.message : "Check your connection and try again."}
        action={
          <button type="button" className="pb-btn pb-btn-signal" onClick={() => void refetch()}>
            Try again
          </button>
        }
      />
    );
  }

  return (
    <ThreadChat
      peer={thread.peer}
      messages={thread.messages}
      currentUserId={profile?.id ?? ""}
      currentUserName={profile?.name ?? "You"}
      currentUserAvatar={profile?.avatar || undefined}
    />
  );
}
