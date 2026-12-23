"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/shared/confirm";
import { Skeleton, SpinnerIcon, UserAvatar } from "@/components/shared/ui";
import { useDeleteMessage, useSendMessage, useWorkspaceMessages } from "@/hooks/use-workspace";
import { formatRelativeTime } from "@/lib/format";

export function WorkspaceChat({
  projectId,
  currentUserId,
  isOwner,
}: {
  projectId: string;
  currentUserId: string;
  isOwner: boolean;
}) {
  const { data: messages = [], isLoading, isError, refetch } = useWorkspaceMessages(projectId);
  const send = useSendMessage(projectId);
  const remove = useDeleteMessage(projectId);
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const submit = () => {
    const body = draft.trim();
    if (!body || send.isPending) return;
    send.mutate(body, { onSuccess: () => setDraft("") });
  };

  return (
    <section className="border bg-surface flex flex-col min-w-0" aria-label="Team chat">
      <header className="flex items-center gap-2 px-5 py-4 border-b">
        <MessageSquare size={18} style={{ color: "var(--signal-text)" }} />
        <div>
          <h2 className="text-lg font-extrabold leading-tight">Team chat</h2>
          <p className="text-xs text-muted-text mt-0.5">Only this project&apos;s team can read it.</p>
        </div>
      </header>

      <div ref={listRef} className="max-h-[28rem] min-h-[14rem] overflow-y-auto px-4 sm:px-5 py-4">
        {isLoading ? (
          <div className="space-y-5" aria-label="Loading messages">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="w-9 h-9 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : isError && messages.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-bold mb-1">Couldn&apos;t load messages</p>
            <p className="text-sm text-muted-text mb-4">Check your connection and try again.</p>
            <button type="button" className="pb-btn pb-btn-line" onClick={() => void refetch()}>
              Try again
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="py-12 text-center">
            <MessageSquare size={26} className="mx-auto mb-3 text-muted-text" />
            <p className="font-bold">No messages yet</p>
            <p className="text-sm text-muted-text mt-1">Say hello and share what the team is working on first.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((message) => (
              <div key={message.id} className="flex items-start gap-3">
                <UserAvatar name={message.authorName} src={message.authorAvatar} className="w-9 h-9 text-xs" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-bold text-sm">{message.authorName}</span>
                    <span className="text-xs text-muted-text">{message.authorRole}</span>
                    <span className="text-xs text-muted-text">{formatRelativeTime(message.createdAt)}</span>
                    {(message.authorId === currentUserId || isOwner) && (
                      <ConfirmButton
                        title="Delete this message?"
                        description="It will be removed for everyone on the team."
                        action="Delete"
                        disabled={remove.isPending}
                        onConfirm={() => remove.mutate(message.id)}
                        className="ml-auto shrink-0 p-1 text-muted-text hover:text-[var(--alert)]"
                      >
                        <Trash2 size={13} />
                        <span className="sr-only">Delete message</span>
                      </ConfirmButton>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words mt-1">{message.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form
        className="border-t px-4 sm:px-5 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            rows={2}
            maxLength={2000}
            placeholder="Write a message..."
            aria-label="Message"
            className="pb-control flex-1 min-w-0 px-3 py-2.5 text-sm leading-relaxed resize-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || send.isPending}
            aria-label={send.isPending ? "Sending message" : "Send message"}
            className="pb-btn pb-btn-signal h-12 px-4 shrink-0"
          >
            {send.isPending ? (
              <>
                <SpinnerIcon size={15} /> <span className="hidden sm:inline">Sending...</span>
              </>
            ) : (
              <>
                <Send size={15} /> <span className="hidden sm:inline">Send</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-muted-text mt-1.5">Enter sends, Shift+Enter adds a new line.</p>
      </form>
    </section>
  );
}
