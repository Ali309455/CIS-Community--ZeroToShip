"use client";

import { useState } from "react";
import Link from "next/link";
import * as Popover from "@radix-ui/react-popover";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { NotificationItem } from "@/components/notifications/notification-item";
import { Skeleton } from "@/components/shared/ui";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/hooks/use-notifications";
import { useAuth } from "@/providers/auth-provider";
import type { Notification } from "@/lib/models";

export function NotificationBell() {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useNotifications(!!profile);
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const unread = data?.unreadCount ?? 0;
  const items = data?.notifications.slice(0, 8) ?? [];

  const handleMarkAll = () => {
    markAll.mutate(undefined, { onError: (error) => toast.error(error.message) });
  };

  const handleSelect = (notification: Notification) => {
    setOpen(false);
    if (!notification.read) markRead.mutate(notification.id);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          className="relative w-10 h-10 shrink-0 flex items-center justify-center text-ink hover:bg-raise"
        >
          <Bell size={18} />
          {unread > 0 && (
            <span
              className="absolute top-1 right-0.5 min-w-4 h-4 px-1 flex items-center justify-center rounded-full text-[10px] font-extrabold leading-none"
              style={{ background: "var(--signal)", color: "var(--on-signal)" }}
              aria-hidden="true"
            >
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="pb-pop z-[60] w-[min(22rem,calc(100vw-1.5rem))] border bg-surface text-ink shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b">
            <p className="text-base font-extrabold">Notifications</p>
            <button
              type="button"
              onClick={handleMarkAll}
              disabled={unread === 0 || markAll.isPending}
              className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline disabled:opacity-40"
              style={{ color: "var(--signal-text)" }}
            >
              <CheckCheck size={14} /> Mark all as read
            </button>
          </div>

          {isLoading ? (
            <div className="p-4 space-y-4" aria-label="Loading notifications">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="w-9 h-9 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-2/3" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="px-6 py-9 text-center">
              <Bell size={24} className="mx-auto mb-3 text-muted-text" />
              <p className="font-bold">You&apos;re all caught up</p>
              <p className="text-sm text-muted-text mt-1">Applications and team updates will show up here.</p>
            </div>
          ) : (
            <div className="max-h-[22rem] overflow-y-auto divide-y">
              {items.map((notification) => (
                <NotificationItem key={notification.id} notification={notification} onSelect={handleSelect} compact />
              ))}
            </div>
          )}

          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center border-t px-4 py-3 text-sm font-bold hover:bg-raise"
          >
            View all notifications
          </Link>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
