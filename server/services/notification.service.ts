import { getTables, databaseId, tableIds, Query, ID, listAll, findRow } from "../client";
import { HttpError } from "../http";
import type { NotificationRow, NotificationType } from "@/app/types";
import type { Notification, NotificationSummary } from "@/lib/models";

function toNotification(row: NotificationRow): Notification {
  return {
    id: row.$id,
    type: row.type,
    title: row.title,
    body: row.body,
    href: row.href ?? "",
    read: row.read,
    createdAt: row.$createdAt,
  };
}

export interface NotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  href?: string;
}

/** Best-effort: a notification failure must never undo the action that triggered it. */
export async function notify(input: NotificationInput) {
  try {
    await getTables().createRow<NotificationRow>({
      databaseId,
      tableId: tableIds.notifications,
      rowId: ID.unique(),
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title.slice(0, 200),
        body: input.body.slice(0, 4000),
        href: (input.href ?? "").slice(0, 256),
        read: false,
      },
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
}

export async function getNotifications(userId: string): Promise<NotificationSummary> {
  const [recent, unread] = await Promise.all([
    getTables().listRows<NotificationRow>({
      databaseId,
      tableId: tableIds.notifications,
      queries: [
        Query.equal("userId", userId),
        Query.orderDesc("$createdAt"),
        Query.limit(50),
      ],
    }),
    getTables().listRows<NotificationRow>({
      databaseId,
      tableId: tableIds.notifications,
      queries: [
        Query.equal("userId", userId),
        Query.equal("read", false),
        Query.limit(1),
      ],
    }),
  ]);

  return {
    notifications: recent.rows.map(toNotification),
    unreadCount: unread.total,
  };
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const row = await findRow<NotificationRow>(tableIds.notifications, notificationId);
  if (!row) throw new HttpError(404, "Notification not found");
  if (row.userId !== userId) throw new HttpError(403, "This isn't your notification");
  if (!row.read) {
    await getTables().updateRow({
      databaseId,
      tableId: tableIds.notifications,
      rowId: row.$id,
      data: { read: true },
    });
  }
  return { ok: true };
}

export async function markAllNotificationsRead(userId: string) {
  const unread = await listAll<NotificationRow>(tableIds.notifications, [
    Query.equal("userId", userId),
    Query.equal("read", false),
  ]);
  for (let i = 0; i < unread.length; i += 20) {
    await Promise.all(
      unread.slice(i, i + 20).map((row) =>
        getTables().updateRow({
          databaseId,
          tableId: tableIds.notifications,
          rowId: row.$id,
          data: { read: true },
        }),
      ),
    );
  }
  return { ok: true };
}
