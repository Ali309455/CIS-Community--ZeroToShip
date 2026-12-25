import { getTables, databaseId, tableIds, Query, ID, listAll } from "../client";
import type { ProjectRow, ProjectMemberRow, WorkHistoryRow } from "@/app/types";

export type HistoryWriteResult = "created" | "updated" | "unchanged";

function historyFields(
  project: ProjectRow,
  userId: string,
  role: string,
  startedAt: string,
  active: boolean,
  endedAt: string,
) {
  return {
    userId,
    projectId: project.$id,
    projectTitle: project.title,
    role,
    ownerId: project.ownerId,
    ownerName: project.ownerName,
    startedAt,
    endedAt,
    active,
  };
}

export async function findWorkHistory(projectId: string, userId: string): Promise<WorkHistoryRow | null> {
  const rows = await listAll<WorkHistoryRow>(tableIds.workHistory, [
    Query.equal("projectId", projectId),
    Query.equal("userId", userId),
  ]);
  return rows[0] ?? null;
}

/** Creates or reactivates the single history row for a user on a project. */
export async function recordWorkStart(
  project: ProjectRow,
  userId: string,
  role: string,
  startedAt: string = new Date().toISOString(),
): Promise<HistoryWriteResult> {
  const existing = await findWorkHistory(project.$id, userId);
  const data = historyFields(project, userId, role, startedAt, true, "");

  if (!existing) {
    await getTables().createRow({
      databaseId,
      tableId: tableIds.workHistory,
      rowId: ID.unique(),
      data,
    });
    return "created";
  }

  const unchanged =
    existing.active &&
    existing.projectTitle === project.title &&
    existing.role === role &&
    existing.ownerId === project.ownerId &&
    existing.ownerName === project.ownerName &&
    existing.startedAt === startedAt &&
    !existing.endedAt;
  if (unchanged) return "unchanged";

  await getTables().updateRow({ databaseId, tableId: tableIds.workHistory, rowId: existing.$id, data });
  return "updated";
}

/** Best-effort version for non-destructive flows; backfill can repair a missed write. */
export async function tryRecordWorkStart(
  project: ProjectRow,
  userId: string,
  role: string,
  startedAt: string = new Date().toISOString(),
): Promise<HistoryWriteResult | "failed"> {
  try {
    return await recordWorkStart(project, userId, role, startedAt);
  } catch (error) {
    console.error("Failed to record work history:", error);
    return "failed";
  }
}

/** Marks a member's history as ended, creating a past row if the old membership had none. */
export async function recordWorkEnd(
  project: ProjectRow,
  userId: string,
  role: string,
  startedAt?: string,
  endedAt: string = new Date().toISOString(),
): Promise<HistoryWriteResult> {
  const existing = await findWorkHistory(project.$id, userId);
  const data = historyFields(project, userId, role, startedAt ?? project.$createdAt, false, endedAt);

  if (!existing) {
    await getTables().createRow({
      databaseId,
      tableId: tableIds.workHistory,
      rowId: ID.unique(),
      data,
    });
    return "created";
  }

  const unchanged =
    !existing.active &&
    !!existing.endedAt &&
    existing.projectTitle === project.title &&
    existing.role === role &&
    existing.ownerId === project.ownerId &&
    existing.ownerName === project.ownerName;
  if (unchanged) return "unchanged";

  await getTables().updateRow({
    databaseId,
    tableId: tableIds.workHistory,
    rowId: existing.$id,
    data: {
      projectTitle: project.title,
      role,
      ownerId: project.ownerId,
      ownerName: project.ownerName,
      active: false,
      endedAt,
    },
  });
  return "updated";
}

/** Keeps title/owner snapshots current after project edits. */
export async function syncProjectHistory(project: ProjectRow): Promise<number> {
  const rows = await listAll<WorkHistoryRow>(tableIds.workHistory, [Query.equal("projectId", project.$id)]);
  let updated = 0;
  for (const row of rows) {
    if (row.projectTitle === project.title && row.ownerId === project.ownerId && row.ownerName === project.ownerName) {
      continue;
    }
    await getTables().updateRow({
      databaseId,
      tableId: tableIds.workHistory,
      rowId: row.$id,
      data: { projectTitle: project.title, ownerId: project.ownerId, ownerName: project.ownerName },
    });
    updated++;
  }
  return updated;
}

export async function trySyncProjectHistory(project: ProjectRow): Promise<void> {
  try {
    await syncProjectHistory(project);
  } catch (error) {
    console.error("Failed to update work history snapshots:", error);
  }
}

/** Ends every history row before a project is deleted. Rows are kept for profiles. */
export async function recordProjectEnded(project: ProjectRow): Promise<{ created: number; updated: number }> {
  const now = new Date().toISOString();
  // Refresh snapshots for every past and current member before the project disappears.
  await syncProjectHistory(project);
  const [historyRows, memberRows] = await Promise.all([
    listAll<WorkHistoryRow>(tableIds.workHistory, [Query.equal("projectId", project.$id)]),
    listAll<ProjectMemberRow>(tableIds.projectMembers, [Query.equal("projectId", project.$id)]),
  ]);
  const byUser = new Map(historyRows.map((row) => [row.userId, row]));
  const memberIds = new Set(memberRows.map((member) => member.userId));
  let created = 0;
  let updated = 0;

  const ensureEnded = async (userId: string, role: string, startedAt: string) => {
    const existing = byUser.get(userId);
    if (!existing) {
      await getTables().createRow({
        databaseId,
        tableId: tableIds.workHistory,
        rowId: ID.unique(),
        data: historyFields(project, userId, role, startedAt, false, now),
      });
      created++;
      return;
    }
    if (!existing.active) return;
    await getTables().updateRow({
      databaseId,
      tableId: tableIds.workHistory,
      rowId: existing.$id,
      data: {
        projectTitle: project.title,
        role: existing.role || role,
        ownerId: project.ownerId,
        ownerName: project.ownerName,
        active: false,
        endedAt: now,
      },
    });
    updated++;
  };

  await ensureEnded(project.ownerId, "Owner", project.$createdAt);
  for (const member of memberRows) {
    if (member.userId === project.ownerId) continue;
    await ensureEnded(member.userId, member.role, member.$createdAt);
  }
  for (const row of historyRows) {
    if (row.userId === project.ownerId || memberIds.has(row.userId) || !row.active) continue;
    await ensureEnded(row.userId, row.role, row.startedAt);
  }

  return { created, updated };
}

/** Idempotently rebuilds history for current projects, owners and members. */
export async function backfillWorkHistory() {
  const [projects, members] = await Promise.all([
    listAll<ProjectRow>(tableIds.projects),
    listAll<ProjectMemberRow>(tableIds.projectMembers),
  ]);
  const membersByProject = new Map<string, ProjectMemberRow[]>();
  for (const member of members) {
    const list = membersByProject.get(member.projectId) ?? [];
    list.push(member);
    membersByProject.set(member.projectId, list);
  }

  const summary = { projects: projects.length, created: 0, updated: 0, unchanged: 0 };
  const count = (result: HistoryWriteResult) => {
    summary[result]++;
  };

  for (const project of projects) {
    count(await recordWorkStart(project, project.ownerId, "Owner", project.$createdAt));
    for (const member of membersByProject.get(project.$id) ?? []) {
      if (member.userId === project.ownerId) continue;
      count(await recordWorkStart(project, member.userId, member.role, member.$createdAt));
    }
  }
  return summary;
}
