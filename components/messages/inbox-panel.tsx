"use client";

import Link from "next/link";
import { InboxList, InboxSkeleton } from "./inbox";
import { useConversations, usePrefetchConversation } from "@/hooks/use-messages";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api-client";

export function InboxPanel({ activePeerId }: { activePeerId: string }) {
  const { profile } = useAuth();
  const { data, isLoading, isError, error, refetch } = useConversations();
  const prefetchConversation = usePrefetchConversation();
  const currentUserId = profile?.id ?? "";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 items-start justify-between gap-3 border-b px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--signal-text)" }}>
            Inbox
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold leading-tight">Messages</h1>
        </div>
        {data && data.unreadCount > 0 && (
          <span
            className="mt-1 shrink-0 px-2 py-1 text-xs font-bold"
            style={{ background: "var(--tint)", color: "var(--signal-text)" }}
          >
            {data.unreadCount} unread
          </span>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <InboxSkeleton />
        ) : isError && !data ? (
          <div className="px-6 py-10 text-center">
            <p className="mb-1 font-bold">Couldn&apos;t load messages</p>
            <p className="mb-4 text-sm text-muted-text">
              {error instanceof Error ? error.message : "Check your connection and try again."}
            </p>
            {error instanceof ApiError && error.status === 401 ? (
              <Link href="/sign-in" className="pb-btn pb-btn-signal">
                Sign in
              </Link>
            ) : (
              <button type="button" className="pb-btn pb-btn-line" onClick={() => void refetch()}>
                Try again
              </button>
            )}
          </div>
        ) : data ? (
          <InboxList
            conversations={data.conversations}
            currentUserId={currentUserId}
            activePeerId={activePeerId}
            onPrefetch={prefetchConversation}
          />
        ) : null}
      </div>
    </div>
  );
}
