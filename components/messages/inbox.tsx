"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { Skeleton, UserAvatar } from "@/components/shared/ui";
import { formatRelativeTime } from "@/lib/format";
import type { ConversationSummary } from "@/lib/models";

export function InboxSkeleton() {
  return (
    <div className="divide-y" aria-label="Loading conversations" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4 sm:px-5">
          <Skeleton className="h-11 w-11 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function InboxEmpty() {
  return (
    <div className="px-6 py-12 text-center">
      <MessageSquare size={26} className="mx-auto mb-3 text-muted-text" />
      <p className="font-bold">No conversations yet</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-text">
        You can message people you share a project with. Open a teammate&apos;s profile or the team workspace to say
        hello.
      </p>
      <Link href="/dashboard" className="pb-btn pb-btn-line mt-5">
        Go to dashboard
      </Link>
    </div>
  );
}

export function InboxList({
  conversations,
  currentUserId,
  activePeerId,
  onPrefetch,
}: {
  conversations: ConversationSummary[];
  currentUserId: string;
  activePeerId: string;
  onPrefetch: (peerId: string) => void;
}) {
  if (conversations.length === 0) return <InboxEmpty />;

  return (
    <ul className="divide-y">
      {conversations.map((conversation) => {
        const active = conversation.peer.id === activePeerId;
        const prefetch = () => {
          if (!active) onPrefetch(conversation.peer.id);
        };
        return (
          <li key={conversation.peer.id}>
            <Link
              href={`/messages/${conversation.peer.id}`}
              scroll={false}
              aria-current={active ? "page" : undefined}
              onMouseEnter={prefetch}
              onFocus={prefetch}
              className="flex items-start gap-3 px-4 py-4 transition-colors hover:bg-raise sm:px-5"
              style={active ? { background: "var(--raise)", boxShadow: "inset 3px 0 0 var(--signal)" } : undefined}
            >
              <UserAvatar
                name={conversation.peer.name}
                src={conversation.peer.avatar}
                className="h-11 w-11 shrink-0 text-sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-3">
                  <span
                    className={`truncate text-sm ${conversation.unreadCount > 0 ? "font-extrabold" : "font-bold"}`}
                  >
                    {conversation.peer.name}
                  </span>
                  <span className="ml-auto shrink-0 text-xs text-muted-text">
                    {formatRelativeTime(conversation.lastMessage.createdAt)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <p
                    className={`min-w-0 flex-1 truncate text-sm ${
                      conversation.unreadCount > 0 ? "font-semibold text-ink" : "text-muted-text"
                    }`}
                  >
                    {conversation.lastMessage.senderId === currentUserId && (
                      <span className="text-muted-text">You: </span>
                    )}
                    {conversation.lastMessage.body}
                  </p>
                  {conversation.unreadCount > 0 && (
                    <span
                      className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold leading-none"
                      style={{ background: "var(--signal)", color: "var(--on-signal)" }}
                      aria-label={`${conversation.unreadCount} unread`}
                    >
                      {conversation.unreadCount > 9 ? "9+" : conversation.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
