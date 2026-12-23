import { createHash } from "node:crypto";
import { getTables, databaseId, tableIds, Query, ID, listAll, listIn, findRow } from "../client";
import { HttpError, text } from "../http";
import { checkRateLimit } from "../rate-limit";
import { initials } from "@/lib/format";
import { notify } from "./notification.service";
import type {
  DirectConversationRow,
  DirectMessageRow,
  ProjectMemberRow,
  ProjectRow,
  UserRow,
} from "@/app/types";
import type {
  ChatPeer,
  ConversationSummary,
  ConversationThread,
  DirectMessage,
  MessagesInbox,
} from "@/lib/models";

const THREAD_LIMIT = 50;
const INBOX_LIMIT = 50;
const PREVIEW_LIMIT = 200;

function enforceLimit(key: string, limit: number, windowMs: number, message: string) {
  const result = checkRateLimit(key, limit, windowMs);
  if (!result.allowed) {
    throw new HttpError(429, `${message} Try again in ${result.retryAfterSeconds}s.`);
  }
}

function conversationIdFor(a: string, b: string) {
  const [userA, userB] = a < b ? [a, b] : [b, a];
  const id = createHash("sha256").update(`${userA}:${userB}`).digest("hex").slice(0, 32);
  return { id, userA, userB };
}

function peerIdOf(conversation: DirectConversationRow, userId: string) {
  return conversation.userA === userId ? conversation.userB : conversation.userA;
}

async function teammateIds(userId: string): Promise<Set<string>> {
  const [owned, memberships] = await Promise.all([
    listAll<ProjectRow>(tableIds.projects, [Query.equal("ownerId", userId)]),
    listAll<ProjectMemberRow>(tableIds.projectMembers, [Query.equal("userId", userId)]),
  ]);
  const projectIds = [...new Set([...owned.map((p) => p.$id), ...memberships.map((m) => m.projectId)])];
  if (projectIds.length === 0) return new Set();

  const [projects, coMembers] = await Promise.all([
    listIn<ProjectRow>(tableIds.projects, "$id", projectIds),
    listIn<ProjectMemberRow>(tableIds.projectMembers, "projectId", projectIds),
  ]);
  const ids = new Set<string>();
  for (const project of projects) {
    if (project.ownerId !== userId) ids.add(project.ownerId);
  }
  for (const member of coMembers) {
    if (member.userId !== userId) ids.add(member.userId);
  }
  return ids;
}

async function requireTeammate(userId: string, peerId: string): Promise<void> {
  if (!peerId || peerId === userId) throw new HttpError(400, "You can't message yourself");
  const teammates = await teammateIds(userId);
  if (!teammates.has(peerId)) {
    throw new HttpError(403, "You can only message people you share a project with");
  }
}

function toPeer(user: UserRow): ChatPeer {
  return {
    id: user.$id,
    name: user.name,
    initials: initials(user.name),
    ...(user.avatar ? { avatar: user.avatar } : {}),
  };
}

function toMessage(row: DirectMessageRow): DirectMessage {
  return {
    id: row.$id,
    senderId: row.senderId,
    body: row.body,
    createdAt: row.$createdAt,
  };
}

async function unreadMessagesFor(userId: string): Promise<DirectMessageRow[]> {
  return listAll<DirectMessageRow>(tableIds.directMessages, [
    Query.equal("recipientId", userId),
    Query.equal("read", false),
  ]);
}

export async function listConversations(userId: string): Promise<MessagesInbox> {
  const [teammates, asA, asB] = await Promise.all([
    teammateIds(userId),
    listAll<DirectConversationRow>(tableIds.directConversations, [Query.equal("userA", userId)]),
    listAll<DirectConversationRow>(tableIds.directConversations, [Query.equal("userB", userId)]),
  ]);

  const conversations = [...asA, ...asB]
    .filter((conversation) => teammates.has(peerIdOf(conversation, userId)))
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
    .slice(0, INBOX_LIMIT);

  const unread = await unreadMessagesFor(userId);
  const unreadByConversation = new Map<string, number>();
  let unreadCount = 0;
  for (const message of unread) {
    if (!teammates.has(message.senderId)) continue;
    unreadCount += 1;
    unreadByConversation.set(message.conversationId, (unreadByConversation.get(message.conversationId) ?? 0) + 1);
  }

  if (conversations.length === 0) return { conversations: [], unreadCount };

  const peerIds = [...new Set(conversations.map((conversation) => peerIdOf(conversation, userId)))];
  const users = await listIn<UserRow>(tableIds.users, "$id", peerIds);
  const userMap = new Map(users.map((user) => [user.$id, user]));
  const summaries: ConversationSummary[] = [];
  for (const conversation of conversations) {
    const peerId = peerIdOf(conversation, userId);
    const user = userMap.get(peerId);
    if (!user) continue;
    summaries.push({
      peer: toPeer(user),
      lastMessage: {
        body: conversation.lastMessagePreview,
        senderId: conversation.lastSenderId,
        createdAt: conversation.lastMessageAt,
      },
      unreadCount: unreadByConversation.get(conversation.$id) ?? 0,
      updatedAt: conversation.lastMessageAt,
    });
  }
  return { conversations: summaries, unreadCount };
}

export async function getUnreadCount(userId: string): Promise<{ unread: number }> {
  const [teammates, unread] = await Promise.all([teammateIds(userId), unreadMessagesFor(userId)]);
  let count = 0;
  for (const message of unread) {
    if (teammates.has(message.senderId)) count += 1;
  }
  return { unread: count };
}

export async function getThread(userId: string, peerId: string): Promise<ConversationThread> {
  await requireTeammate(userId, peerId);
  const peer = await findRow<UserRow>(tableIds.users, peerId);
  if (!peer) throw new HttpError(404, "Person not found");

  const pair = conversationIdFor(userId, peerId);
  const conversation = await findRow<DirectConversationRow>(tableIds.directConversations, pair.id);
  if (!conversation) return { peer: toPeer(peer), messages: [] };

  const page = await getTables().listRows<DirectMessageRow>({
    databaseId,
    tableId: tableIds.directMessages,
    queries: [
      Query.equal("conversationId", conversation.$id),
      Query.orderDesc("$createdAt"),
      Query.limit(THREAD_LIMIT),
    ],
  });

  return {
    peer: toPeer(peer),
    messages: [...page.rows].reverse().map(toMessage),
  };
}

export async function markThreadRead(userId: string, peerId: string): Promise<{ ok: true }> {
  await requireTeammate(userId, peerId);
  const peer = await findRow<UserRow>(tableIds.users, peerId);
  if (!peer) throw new HttpError(404, "Person not found");

  const pair = conversationIdFor(userId, peerId);
  const conversation = await findRow<DirectConversationRow>(tableIds.directConversations, pair.id);
  if (!conversation) return { ok: true };

  const unread = await listAll<DirectMessageRow>(tableIds.directMessages, [
    Query.equal("conversationId", conversation.$id),
    Query.equal("recipientId", userId),
    Query.equal("read", false),
  ]);

  for (let i = 0; i < unread.length; i += 20) {
    await Promise.all(
      unread.slice(i, i + 20).map((message) =>
        getTables().updateRow({
          databaseId,
          tableId: tableIds.directMessages,
          rowId: message.$id,
          data: { read: true },
        }),
      ),
    );
  }

  return { ok: true };
}

export async function sendMessage(
  userId: string,
  peerId: string,
  body: Record<string, unknown>,
): Promise<DirectMessage> {
  if (!peerId || peerId === userId) throw new HttpError(400, "You can't message yourself");
  const message = text(body.body, "Message", 2000);
  await requireTeammate(userId, peerId);

  const [peer, sender] = await Promise.all([
    findRow<UserRow>(tableIds.users, peerId),
    findRow<UserRow>(tableIds.users, userId),
  ]);
  if (!peer) throw new HttpError(404, "Person not found");

  enforceLimit(`direct:message:${userId}`, 30, 60_000, "You're sending messages too quickly.");

  const pair = conversationIdFor(userId, peerId);
  let conversation = await findRow<DirectConversationRow>(tableIds.directConversations, pair.id);
  let created = false;
  if (!conversation) {
    enforceLimit(`direct:new:${userId}`, 10, 3_600_000, "You're starting too many new conversations.");
    const now = new Date().toISOString();
    try {
      conversation = await getTables().createRow<DirectConversationRow>({
        databaseId,
        tableId: tableIds.directConversations,
        rowId: pair.id,
        data: {
          userA: pair.userA,
          userB: pair.userB,
          lastMessageAt: now,
          lastMessagePreview: message.slice(0, PREVIEW_LIMIT),
          lastSenderId: userId,
        },
      });
      created = true;
    } catch (error) {
      if ((error as { code?: number }).code !== 409) throw error;
      conversation = await findRow<DirectConversationRow>(tableIds.directConversations, pair.id);
      if (!conversation) throw new HttpError(500, "Couldn't open this conversation. Try again.");
    }
  }

  const row = await getTables().createRow<DirectMessageRow>({
    databaseId,
    tableId: tableIds.directMessages,
    rowId: ID.unique(),
    data: {
      conversationId: conversation.$id,
      senderId: userId,
      recipientId: peerId,
      body: message,
      read: false,
    },
  });

  await getTables().updateRow({
    databaseId,
    tableId: tableIds.directConversations,
    rowId: conversation.$id,
    data: {
      lastMessageAt: row.$createdAt,
      lastMessagePreview: message.slice(0, PREVIEW_LIMIT),
      lastSenderId: userId,
    },
  });

  if (created) {
    await notify({
      userId: peerId,
      type: "direct_message",
      title: `New message from ${sender?.name ?? "a teammate"}`,
      body: message.slice(0, PREVIEW_LIMIT),
      href: `/messages/${userId}`,
    });
  }

  return toMessage(row);
}

export async function deleteMessage(userId: string, peerId: string, messageId: string) {
  if (!peerId || peerId === userId) throw new HttpError(400, "You can't message yourself");
  const pair = conversationIdFor(userId, peerId);
  const [conversation, row] = await Promise.all([
    findRow<DirectConversationRow>(tableIds.directConversations, pair.id),
    findRow<DirectMessageRow>(tableIds.directMessages, messageId),
  ]);
  if (!conversation || !row || row.conversationId !== conversation.$id) {
    throw new HttpError(404, "Message not found");
  }
  if (row.senderId !== userId) throw new HttpError(403, "You can only delete your own messages");

  await getTables().deleteRow({ databaseId, tableId: tableIds.directMessages, rowId: messageId });

  const latest = await getTables().listRows<DirectMessageRow>({
    databaseId,
    tableId: tableIds.directMessages,
    queries: [
      Query.equal("conversationId", conversation.$id),
      Query.orderDesc("$createdAt"),
      Query.limit(1),
    ],
  });

  if (latest.rows.length > 0) {
    const last = latest.rows[0];
    await getTables().updateRow({
      databaseId,
      tableId: tableIds.directConversations,
      rowId: conversation.$id,
      data: {
        lastMessageAt: last.$createdAt,
        lastMessagePreview: last.body.slice(0, PREVIEW_LIMIT),
        lastSenderId: last.senderId,
      },
    });
  } else {
    await getTables().deleteRow({
      databaseId,
      tableId: tableIds.directConversations,
      rowId: conversation.$id,
    });
  }
}
