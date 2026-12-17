"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { NotificationItem } from "@/components/notifications/notification-item";
import { PageHeader, Skeleton, SpinnerIcon } from "@/components/shared/ui";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/hooks/use-notifications";
import type { Notification } from "@/lib/models";

type Filter = "all" | "unread";

export default function NotificationsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading, isError, refetch } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;
  const shown = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  const handleMarkAll = () => {
    markAll.mutate(undefined, { onError: (error) => toast.error(error.message) });
  };

  const handleSelect = (notification: Notification) => {
    if (!notification.read) markRead.mutate(notification.id);
  };

  return (
    <main className="min-h-screen">
      <div className="pb-wrap max-w-3xl">
        <PageHeader
          title="Notifications"
          backTo="/dashboard"
          backLabel="Back to dashboard"
          action={
            unreadCount > 0 ? (
              <button
                type="button"
                className="pb-btn pb-btn-line"
                disabled={markAll.isPending}
                onClick={handleMarkAll}
              >
                {markAll.isPending ? (
                  <>
                    <SpinnerIcon size={14} /> Marking…
                  </>
                ) : (
                  <>
                    <CheckCheck size={16} /> Mark all as read
                  </>
                )}
              </button>
            ) : undefined
          }
        />

        <div className="pb-seg mb-6" role="group" aria-label="Filter notifications">
          {([
            { id: "all" as const, label: "All", count: 0 },
            { id: "unread" as const, label: "Unread", count: unreadCount },
          ]).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
            >
              {tab.label}
              {tab.count > 0 ? ` (${tab.count})` : ""}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="border bg-surface divide-y" aria-busy="true" aria-label="Loading notifications">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3 px-4 sm:px-5 py-4">
                <Skeleton className="w-9 h-9 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : isError && !data ? (
          <div className="pb-panel text-center py-12">
            <p className="text-lg font-bold mb-1">Couldn&apos;t load notifications</p>
            <p className="text-sm text-muted-text mb-5">Check your connection and try again.</p>
            <button type="button" className="pb-btn pb-btn-signal" onClick={() => void refetch()}>
              Try again
            </button>
          </div>
        ) : shown.length === 0 ? (
          <div className="pb-panel text-center py-14">
            <Bell size={28} className="mx-auto mb-3 text-muted-text" />
            <p className="text-lg font-bold mb-1">
              {filter === "unread" ? "No unread notifications" : "No notifications yet"}
            </p>
            <p className="text-sm text-muted-text">
              {filter === "unread"
                ? "You're all caught up."
                : "When someone applies to your project or your team changes, you'll see it here."}
            </p>
          </div>
        ) : (
          <div className="border bg-surface divide-y">
            {shown.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} onSelect={handleSelect} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
