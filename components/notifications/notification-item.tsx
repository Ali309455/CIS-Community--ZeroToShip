"use client";

import Link from "next/link";
import { Award, CircleCheck, CircleX, FileText, ListTodo, MessageSquare, UserMinus, UserPlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import type { Notification, NotificationType } from "@/lib/models";

const TYPE_META: Record<NotificationType, { icon: LucideIcon; color: string; bg: string }> = {
  application_received: { icon: FileText, color: "var(--signal-text)", bg: "var(--tint)" },
  application_accepted: {
    icon: CircleCheck,
    color: "var(--growth)",
    bg: "color-mix(in srgb, var(--growth) 14%, transparent)",
  },
  application_rejected: {
    icon: CircleX,
    color: "var(--alert)",
    bg: "color-mix(in srgb, var(--alert) 12%, transparent)",
  },
  member_added: {
    icon: UserPlus,
    color: "var(--growth)",
    bg: "color-mix(in srgb, var(--growth) 14%, transparent)",
  },
  member_removed: {
    icon: UserMinus,
    color: "var(--alert)",
    bg: "color-mix(in srgb, var(--alert) 12%, transparent)",
  },
  task_assigned: {
    icon: ListTodo,
    color: "var(--signal-text)",
    bg: "var(--tint)",
  },
  direct_message: {
    icon: MessageSquare,
    color: "var(--signal-text)",
    bg: "var(--tint)",
  },
  review_received: {
    icon: Award,
    color: "var(--growth)",
    bg: "color-mix(in srgb, var(--growth) 14%, transparent)",
  },
};

export function NotificationItem({
  notification,
  onSelect,
  compact = false,
}: {
  notification: Notification;
  onSelect: (notification: Notification) => void;
  compact?: boolean;
}) {
  const meta = TYPE_META[notification.type] ?? TYPE_META.application_received;
  const Icon = meta.icon;

  const content = (
    <>
      <span
        className="w-9 h-9 shrink-0 flex items-center justify-center"
        style={{ background: meta.bg, color: meta.color }}
        aria-hidden="true"
      >
        <Icon size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start gap-2">
          <span className={`block text-sm leading-snug ${notification.read ? "font-bold" : "font-extrabold"}`}>
            {!notification.read && <span className="sr-only">Unread: </span>}
            {notification.title}
          </span>
          {!notification.read && (
            <span
              className="mt-1.5 w-2 h-2 rounded-full shrink-0"
              style={{ background: "var(--signal)" }}
              aria-hidden="true"
            />
          )}
        </span>
        <span className="block text-sm text-muted-text leading-snug mt-0.5 break-words">{notification.body}</span>
        <span className="block text-xs text-muted-text mt-1">{formatRelativeTime(notification.createdAt)}</span>
      </span>
    </>
  );

  const className = `flex w-full items-start gap-3 text-left transition-colors hover:bg-raise ${
    compact ? "px-3.5 py-3" : "px-4 sm:px-5 py-4"
  }`;

  if (notification.href) {
    return (
      <Link href={notification.href} onClick={() => onSelect(notification)} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={() => onSelect(notification)} className={className}>
      {content}
    </button>
  );
}
