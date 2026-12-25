import { getTables, databaseId, tableIds, Query, ID, listAll } from "../client";
import { findRow } from "../client";
import { HttpError, text } from "../http";
import { notify } from "./notification.service";
import { recordWorkEnd, tryRecordWorkStart } from "./history.service";
import type { ProjectRow, ProjectMemberRow, ProjectSkillNeedRow, ApplicationRow, UserRow } from "@/app/types";

async function getProject(id: string) {
  const project = await findRow<ProjectRow>(tableIds.projects, id);
  if (!project) throw new HttpError(404, "Project not found");
  return project;
}

const membership = (projectId: string, userId: string) =>
  listAll<ProjectMemberRow>(tableIds.projectMembers, [
    Query.equal("projectId", projectId),
    Query.equal("userId", userId),
  ]);

const applicationsFrom = (projectId: string, applicantId: string) =>
  listAll<ApplicationRow>(tableIds.applications, [
    Query.equal("projectId", projectId),
    Query.equal("applicantId", applicantId),
  ]);

/** The owner adds an existing user to the team by their account email. */
export async function addMember(projectId: string, ownerId: string, body: Record<string, unknown>) {
  const email = text(body.email, "Email", 254).toLowerCase();
  const role = text(body.role, "Role", 64);

  const project = await getProject(projectId);
  if (project.ownerId !== ownerId) throw new HttpError(403, "Only the project owner can add people");

  const [user] = await listAll<UserRow>(tableIds.users, [Query.equal("email", email)]);
  if (!user) throw new HttpError(404, "No account uses that email. Ask them to sign up first.");
  if (user.$id === project.ownerId) throw new HttpError(400, "You're already the owner");
  if ((await membership(projectId, user.$id)).length) throw new HttpError(409, "They're already on the team");

  const member = await getTables().createRow<ProjectMemberRow>({
    databaseId,
    tableId: tableIds.projectMembers,
    rowId: ID.unique(),
    data: { projectId, userId: user.$id, role },
  });
  await tryRecordWorkStart(project, user.$id, role, member.$createdAt);
  // They're in, so a pending application from them is now settled.
  for (const app of await applicationsFrom(projectId, user.$id)) {
    if (app.status === "pending") {
      await getTables().updateRow({
        databaseId,
        tableId: tableIds.applications,
        rowId: app.$id,
        data: { status: "accepted" },
      });
    }
  }
  await notify({
    userId: user.$id,
    type: "member_added",
    title: `Added to ${project.title}`,
    body: `${project.ownerName} added you as ${role}. Meet the team in the workspace.`,
    href: `/projects/${projectId}/workspace`,
  });
}

/** A member leaves, or the owner removes them. Their role opens up again. */
export async function removeMember(projectId: string, memberId: string, actorId: string) {
  const project = await getProject(projectId);
  if (actorId !== memberId && actorId !== project.ownerId) {
    throw new HttpError(403, "You can't remove this person");
  }
  const removedByOwner = actorId !== memberId;
  if (memberId === project.ownerId) {
    throw new HttpError(400, "The owner can't leave. Delete the project instead.");
  }
  const rows = await membership(projectId, memberId);
  if (!rows.length) throw new HttpError(404, "They're not on this team");

  // Save the past role/dates before the membership row disappears.
  await recordWorkEnd(project, memberId, rows[0].role, rows[0].$createdAt);

  for (const row of rows) {
    await getTables().deleteRow({ databaseId, tableId: tableIds.projectMembers, rowId: row.$id });
  }

  // A spot was only used up if they joined by applying (same role title).
  const apps = (await applicationsFrom(projectId, memberId)).filter((a) => a.status === "accepted");
  for (const app of apps) {
    const need = app.needId
      ? await findRow<ProjectSkillNeedRow>(tableIds.projectSkillNeeds, app.needId)
      : null;
    if (need && rows.some((r) => r.role === need.roleTitle)) {
      await getTables().updateRow({
        databaseId,
        tableId: tableIds.projectSkillNeeds,
        rowId: need.$id,
        data: { spotsOpen: Math.min(need.spotsOpen + 1, 10) },
      });
    }
    await getTables().deleteRow({ databaseId, tableId: tableIds.applications, rowId: app.$id });
  }

  if (removedByOwner) {
    await notify({
      userId: memberId,
      type: "member_removed",
      title: `Removed from ${project.title}`,
      body: `${project.ownerName} removed you from the team.`,
      href: `/projects/${projectId}`,
    });
  }
}
