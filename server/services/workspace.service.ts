import { getTables, databaseId, tableIds, Query, ID, listAll, listIn, findRow } from "../client";
import { HttpError, text } from "../http";
import { checkRateLimit } from "../rate-limit";
import { isMockProjectId } from "@/mocks/ids";
import { initials } from "@/lib/format";
import { isValidDateKey } from "@/lib/task-dates";
import { notify } from "./notification.service";
import { listProjectReviews } from "./review.service";
import type {
  ProjectRow,
  ProjectMemberRow,
  ProjectMessageRow,
  ProjectTaskRow,
  ProjectLinkRow,
  UserRow,
} from "@/app/types";
import type {
  TaskStatus,
  TeamMember,
  Workspace,
  WorkspaceLink,
  WorkspaceMessage,
  WorkspaceTask,
} from "@/lib/models";

type UserMap = Map<string, UserRow>;

const TASK_STATUSES: TaskStatus[] = ["todo", "doing", "done"];
const MESSAGE_LIMIT = 50;
const MAX_LINKS = 20;

interface Access {
  project: ProjectRow;
  isOwner: boolean;
  myRole: string;
  members: ProjectMemberRow[];
  memberIds: Set<string>;
}

async function getAccess(projectId: string, userId: string): Promise<Access> {
  if (isMockProjectId(projectId)) throw new HttpError(404, "Sample projects don't have a team workspace");
  const project = await findRow<ProjectRow>(tableIds.projects, projectId);
  if (!project) throw new HttpError(404, "Project not found");

  const members = await listAll<ProjectMemberRow>(tableIds.projectMembers, [
    Query.equal("projectId", projectId),
  ]);
  const isOwner = project.ownerId === userId;
  const mine = members.find((m) => m.userId === userId);
  if (!isOwner && !mine) throw new HttpError(403, "Only the project team can open this workspace");

  return {
    project,
    isOwner,
    myRole: isOwner ? "Owner" : mine?.role ?? "Member",
    members,
    memberIds: new Set(members.map((m) => m.userId)),
  };
}

function enforceLimit(key: string, limit: number, windowMs: number, message: string) {
  const result = checkRateLimit(key, limit, windowMs);
  if (!result.allowed) {
    throw new HttpError(429, `${message} Try again in ${result.retryAfterSeconds}s.`);
  }
}

async function loadUsers(ids: string[]): Promise<UserMap> {
  const rows = await listIn<UserRow>(tableIds.users, "$id", ids);
  return new Map(rows.map((u) => [u.$id, u]));
}

function toTeamMember(userId: string, name: string, role: string, users: UserMap): TeamMember {
  const avatar = users.get(userId)?.avatar;
  return { userId, name, role, initials: initials(name), ...(avatar ? { avatar } : {}) };
}

function roleFor(access: Access, userId: string): string {
  if (userId === access.project.ownerId) return "Owner";
  return access.members.find((m) => m.userId === userId)?.role ?? "Former member";
}

function toMessage(row: ProjectMessageRow, access: Access, users: UserMap): WorkspaceMessage {
  const user = users.get(row.authorId);
  return {
    id: row.$id,
    projectId: row.projectId,
    authorId: row.authorId,
    authorName: user?.name ?? "Former member",
    authorRole: roleFor(access, row.authorId),
    ...(user?.avatar ? { authorAvatar: user.avatar } : {}),
    body: row.body,
    createdAt: row.$createdAt,
  };
}

function toTask(row: ProjectTaskRow, users: UserMap): WorkspaceTask {
  const assigneeId = row.assigneeId?.trim() || null;
  return {
    id: row.$id,
    projectId: row.projectId,
    title: row.title,
    status: row.status,
    assigneeId,
    assigneeName: assigneeId ? users.get(assigneeId)?.name ?? "Former member" : "",
    createdBy: row.createdBy,
    createdByName: users.get(row.createdBy)?.name ?? "Former member",
    dueDate: row.dueDate?.trim() || null,
    createdAt: row.$createdAt,
  };
}

function toLink(row: ProjectLinkRow, users: UserMap): WorkspaceLink {
  return {
    id: row.$id,
    projectId: row.projectId,
    label: row.label,
    url: row.url,
    addedBy: row.addedBy,
    addedByName: users.get(row.addedBy)?.name ?? "Former member",
    createdAt: row.$createdAt,
  };
}

async function hydrateMessages(rows: ProjectMessageRow[], access: Access): Promise<WorkspaceMessage[]> {
  if (rows.length === 0) return [];
  const users = await loadUsers(rows.map((r) => r.authorId));
  return rows.map((row) => toMessage(row, access, users));
}

export async function getWorkspace(projectId: string, userId: string): Promise<Workspace> {
  const access = await getAccess(projectId, userId);
  const [taskRows, linkRows, reviews] = await Promise.all([
    listAll<ProjectTaskRow>(tableIds.projectTasks, [
      Query.equal("projectId", projectId),
      Query.orderAsc("$createdAt"),
    ]),
    listAll<ProjectLinkRow>(tableIds.projectLinks, [
      Query.equal("projectId", projectId),
      Query.orderAsc("$createdAt"),
    ]),
    listProjectReviews(access.project),
  ]);

  const ids = new Set<string>([access.project.ownerId, ...access.members.map((m) => m.userId)]);
  for (const task of taskRows) {
    ids.add(task.createdBy);
    if (task.assigneeId) ids.add(task.assigneeId);
  }
  for (const link of linkRows) ids.add(link.addedBy);

  const users = await loadUsers([...ids]);
  const owner = users.get(access.project.ownerId);
  const ownerName = owner?.name ?? access.project.ownerName;

  const members: TeamMember[] = [
    toTeamMember(access.project.ownerId, ownerName, "Owner", users),
    ...access.members
      .filter((m) => m.userId !== access.project.ownerId)
      .map((m) => toTeamMember(m.userId, users.get(m.userId)?.name ?? "Member", m.role, users)),
  ];

  return {
    project: {
      id: access.project.$id,
      title: access.project.title,
      description: access.project.description,
      status: access.project.status,
      ownerId: access.project.ownerId,
      ownerName,
    },
    isOwner: access.isOwner,
    myRole: access.myRole,
    note: access.project.workspaceNote ?? "",
    members,
    tasks: taskRows.map((task) => toTask(task, users)),
    links: linkRows.map((link) => toLink(link, users)),
    reviews,
  };
}

export async function updateWorkspaceNote(projectId: string, userId: string, body: Record<string, unknown>) {
  const access = await getAccess(projectId, userId);
  if (!access.isOwner) throw new HttpError(403, "Only the project owner can edit the briefing");
  const note = text(body.note, "Briefing", 2000, false);
  await getTables().updateRow({
    databaseId,
    tableId: tableIds.projects,
    rowId: projectId,
    data: { workspaceNote: note },
  });
  return { note };
}

export async function listMessages(projectId: string, userId: string): Promise<WorkspaceMessage[]> {
  const access = await getAccess(projectId, userId);
  const page = await getTables().listRows<ProjectMessageRow>({
    databaseId,
    tableId: tableIds.projectMessages,
    queries: [
      Query.equal("projectId", projectId),
      Query.orderDesc("$createdAt"),
      Query.limit(MESSAGE_LIMIT),
    ],
  });
  return hydrateMessages([...page.rows].reverse(), access);
}

export async function postMessage(
  projectId: string,
  userId: string,
  body: Record<string, unknown>,
): Promise<WorkspaceMessage> {
  const access = await getAccess(projectId, userId);
  const message = text(body.body, "Message", 2000);
  enforceLimit(`workspace:message:${userId}`, 20, 60_000, "You're sending messages too quickly.");

  const row = await getTables().createRow<ProjectMessageRow>({
    databaseId,
    tableId: tableIds.projectMessages,
    rowId: ID.unique(),
    data: { projectId, authorId: userId, body: message },
  });
  const [hydrated] = await hydrateMessages([row], access);
  return hydrated;
}

export async function deleteMessage(projectId: string, messageId: string, userId: string) {
  const access = await getAccess(projectId, userId);
  const row = await findRow<ProjectMessageRow>(tableIds.projectMessages, messageId);
  if (!row || row.projectId !== projectId) throw new HttpError(404, "Message not found");
  if (row.authorId !== userId && !access.isOwner) {
    throw new HttpError(403, "You can't delete this message");
  }
  await getTables().deleteRow({ databaseId, tableId: tableIds.projectMessages, rowId: messageId });
}

function parseTaskStatus(value: unknown): TaskStatus {
  if (typeof value !== "string" || !TASK_STATUSES.includes(value as TaskStatus)) {
    throw new HttpError(400, "Invalid task status");
  }
  return value as TaskStatus;
}

function parseDueDate(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value !== "string") throw new HttpError(400, "Enter a valid due date");
  const dueDate = value.trim();
  if (!dueDate) return "";
  if (!isValidDateKey(dueDate)) throw new HttpError(400, "Enter a valid due date");
  return dueDate;
}

function parseAssignee(access: Access, value: unknown): string {
  const assigneeId = text(value, "Assignee", 36, false);
  if (!assigneeId) return "";
  if (assigneeId !== access.project.ownerId && !access.memberIds.has(assigneeId)) {
    throw new HttpError(400, "That person isn't on this team");
  }
  return assigneeId;
}

async function notifyTaskAssigned(
  projectId: string,
  projectTitle: string,
  assigneeId: string,
  taskTitle: string,
  actorName: string,
) {
  await notify({
    userId: assigneeId,
    type: "task_assigned",
    title: `New task on ${projectTitle}`,
    body: `${actorName} assigned you "${taskTitle}".`,
    href: `/projects/${projectId}/workspace`,
  });
}

export async function createTask(
  projectId: string,
  userId: string,
  body: Record<string, unknown>,
): Promise<WorkspaceTask> {
  const access = await getAccess(projectId, userId);
  if (!access.isOwner) throw new HttpError(403, "Only the project owner can add tasks");
  const title = text(body.title, "Task", 160);
  const assigneeId = parseAssignee(access, body.assigneeId);
  const dueDate = parseDueDate(body.dueDate);
  enforceLimit(`workspace:task:${userId}`, 20, 60_000, "You're adding tasks too quickly.");

  const row = await getTables().createRow<ProjectTaskRow>({
    databaseId,
    tableId: tableIds.projectTasks,
    rowId: ID.unique(),
    data: { projectId, title, status: "todo", assigneeId, createdBy: userId, dueDate },
  });

  const users = await loadUsers([row.createdBy, assigneeId].filter(Boolean));
  const task = toTask(row, users);
  if (assigneeId && assigneeId !== userId) {
    await notifyTaskAssigned(projectId, access.project.title, assigneeId, title, users.get(userId)?.name ?? "A teammate");
  }
  return task;
}

export async function updateTask(
  projectId: string,
  taskId: string,
  userId: string,
  body: Record<string, unknown>,
): Promise<WorkspaceTask> {
  const access = await getAccess(projectId, userId);
  const row = await findRow<ProjectTaskRow>(tableIds.projectTasks, taskId);
  if (!row || row.projectId !== projectId) throw new HttpError(404, "Task not found");

  const data: Record<string, unknown> = {};
  if (body.status !== undefined) data.status = parseTaskStatus(body.status);
  if (body.assigneeId !== undefined) {
    const assigneeId = parseAssignee(access, body.assigneeId);
    data.assigneeId = assigneeId;
    if (assigneeId !== (row.assigneeId?.trim() || "")) {
      data.reminderTwoDaysFor = "";
      data.reminderOneDayFor = "";
    }
  }
  if (body.dueDate !== undefined) {
    const dueDate = parseDueDate(body.dueDate);
    data.dueDate = dueDate;
    if (dueDate !== (row.dueDate?.trim() || "")) {
      data.reminderTwoDaysFor = "";
      data.reminderOneDayFor = "";
    }
  }
  if (body.title !== undefined) {
    if (row.createdBy !== userId && !access.isOwner) {
      throw new HttpError(403, "Only the person who added this task or the owner can rename it");
    }
    data.title = text(body.title, "Task", 160);
  }
  if (Object.keys(data).length === 0) throw new HttpError(400, "Nothing to update");

  const updated = await getTables().updateRow<ProjectTaskRow>({
    databaseId,
    tableId: tableIds.projectTasks,
    rowId: taskId,
    data,
  });

  const users = await loadUsers([updated.createdBy, updated.assigneeId?.trim() || "", userId].filter(Boolean));
  const task = toTask(updated, users);
  const previousAssignee = row.assigneeId?.trim() || "";
  const nextAssignee = updated.assigneeId?.trim() || "";
  if (nextAssignee && nextAssignee !== previousAssignee && nextAssignee !== userId) {
    await notifyTaskAssigned(
      projectId,
      access.project.title,
      nextAssignee,
      updated.title,
      users.get(userId)?.name ?? "A teammate",
    );
  }
  return task;
}

export async function deleteTask(projectId: string, taskId: string, userId: string) {
  const access = await getAccess(projectId, userId);
  const row = await findRow<ProjectTaskRow>(tableIds.projectTasks, taskId);
  if (!row || row.projectId !== projectId) throw new HttpError(404, "Task not found");
  if (row.createdBy !== userId && !access.isOwner) {
    throw new HttpError(403, "Only the person who added this task or the owner can delete it");
  }
  await getTables().deleteRow({ databaseId, tableId: tableIds.projectTasks, rowId: taskId });
}

export async function addLink(
  projectId: string,
  userId: string,
  body: Record<string, unknown>,
): Promise<WorkspaceLink> {
  await getAccess(projectId, userId);
  const label = text(body.label, "Label", 80);
  const rawUrl = text(body.url, "Link", 512);

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new HttpError(400, "Enter a full link starting with http:// or https://");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new HttpError(400, "Only http:// and https:// links are allowed");
  }
  enforceLimit(`workspace:link:${userId}`, 10, 60_000, "You're adding links too quickly.");

  const existing = await listAll<ProjectLinkRow>(tableIds.projectLinks, [
    Query.equal("projectId", projectId),
  ]);
  if (existing.length >= MAX_LINKS) {
    throw new HttpError(400, `A workspace can have at most ${MAX_LINKS} links`);
  }

  const row = await getTables().createRow<ProjectLinkRow>({
    databaseId,
    tableId: tableIds.projectLinks,
    rowId: ID.unique(),
    data: { projectId, label, url: parsed.toString(), addedBy: userId },
  });
  const users = await loadUsers([userId]);
  return toLink(row, users);
}

export async function deleteLink(projectId: string, linkId: string, userId: string) {
  const access = await getAccess(projectId, userId);
  const row = await findRow<ProjectLinkRow>(tableIds.projectLinks, linkId);
  if (!row || row.projectId !== projectId) throw new HttpError(404, "Link not found");
  if (row.addedBy !== userId && !access.isOwner) {
    throw new HttpError(403, "You can't remove this link");
  }
  await getTables().deleteRow({ databaseId, tableId: tableIds.projectLinks, rowId: linkId });
}
