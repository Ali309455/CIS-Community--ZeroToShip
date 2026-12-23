"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Send, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/shared/confirm";
import { SpinnerIcon, UserAvatar } from "@/components/shared/ui";
import { useDeleteMessage, useSendMessage } from "@/hooks/use-messages";
import { formatRelativeTime } from "@/lib/format";
import type { ChatPeer, DirectMessage } from "@/lib/models";

export function ThreadChat({
  peer,
  messages,
  currentUserId,
  currentUserName,
  currentUserAvatar,
}: {
  peer: ChatPeer;
  messages: DirectMessage[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
}) {
  const send = useSendMessage(peer.id);
  const remove = useDeleteMessage(peer.id);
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
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface" aria-label={`Conversation with ${peer.name}`}>
      <header className="flex shrink-0 items-center gap-2 border-b px-4 py-4 sm:gap-3 sm:px-5">
        <Link
          href="/messages"
          scroll={false}
          aria-label="Back to conversations"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center hover:bg-raise lg:hidden"
        >
          <ArrowLeft size={18} />
        </Link>
        <UserAvatar name={peer.name} src={peer.avatar} className="h-10 w-10 shrink-0 text-xs" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-extrabold leading-tight">
            <Link href={`/u/${peer.id}`} className="hover:underline">
              {peer.name}
            </Link>
          </h2>
          <p className="mt-0.5 truncate text-xs text-muted-text">Only you and {peer.name} can read this.</p>
        </div>
      </header>

      <div
        ref={listRef}
        className="min-h-0 max-h-[60dvh] flex-1 overflow-y-auto px-4 py-4 sm:px-5 lg:max-h-none"
      >
        {messages.length === 0 ? (
          <div className="flex min-h-[14rem] flex-col items-center justify-center py-10 text-center">
            <MessageSquare size={26} className="mb-3 text-muted-text" />
            <p className="font-bold">No messages yet</p>
            <p className="mt-1 text-sm text-muted-text">
              Say hello to {peer.name}. You&apos;re teammates on a project.
            </p>
          </div>
        ) : (
          <div>
            {messages.map((message, index) => {
              const mine = message.senderId === currentUserId;
              const grouped = messages[index - 1]?.senderId === message.senderId;
              return (
                <div
                  key={message.id}
                  className={`group flex items-start gap-2.5 ${mine ? "flex-row-reverse" : ""} ${
                    grouped ? "mt-1.5" : "mt-5 first:mt-0"
                  }`}
                >
                  {grouped ? (
                    <span className="w-8 shrink-0" aria-hidden="true" />
                  ) : (
                    <UserAvatar
                      name={mine ? currentUserName : peer.name}
                      src={mine ? currentUserAvatar : peer.avatar}
                      className="h-8 w-8 shrink-0 text-[10px]"
                    />
                  )}
                  <div className={`flex min-w-0 max-w-[85%] flex-col ${mine ? "items-end" : "items-start"}`}>
                    <p
                      className={`whitespace-pre-wrap break-words px-3.5 py-2 text-sm leading-relaxed ${
                        mine ? "bg-solid text-on-solid" : "border bg-raise"
                      }`}
                      style={mine ? undefined : { borderColor: "var(--line)" }}
                    >
                      {message.body}
                    </p>
                    <div
                      className={`mt-1 flex items-center gap-1.5 text-[11px] text-muted-text ${
                        mine ? "justify-end" : ""
                      }`}
                    >
                      <span>{formatRelativeTime(message.createdAt)}</span>
                      {mine && (
                        <ConfirmButton
                          title="Delete this message?"
                          description={`It will be removed for you and ${peer.name}.`}
                          action="Delete"
                          disabled={remove.isPending}
                          onConfirm={() => remove.mutate(message.id)}
                          className="shrink-0 p-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-[var(--alert)] [@media(hover:none)]:opacity-100"
                        >
                          <Trash2 size={12} />
                          <span className="sr-only">Delete message</span>
                        </ConfirmButton>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <form
        className="shrink-0 border-t px-4 py-3 sm:px-5"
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
            placeholder={`Message ${peer.name}...`}
            aria-label={`Message ${peer.name}`}
            className="pb-control min-w-0 flex-1 resize-none px-3 py-2.5 text-sm leading-relaxed"
          />
          <button
            type="submit"
            disabled={!draft.trim() || send.isPending}
            aria-label={send.isPending ? "Sending message" : "Send message"}
            className="pb-btn pb-btn-signal h-12 shrink-0 px-4"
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
        <p className="mt-1.5 text-xs text-muted-text">Enter sends, Shift+Enter adds a new line.</p>
      </form>
    </section>
  );
}
