import { getTables, databaseId, tableIds, Query, ID, listAll, listIn, findRow } from "../client";
import { HttpError, text } from "../http";
import { isMockProjectId } from "@/mocks/ids";
import { notify } from "./notification.service";
import { tryRecordWorkStart } from "./history.service";
import type {
  ApplicationRow,
  ProjectRow,
  ProjectSkillNeedRow,
  SkillRow,
  UserRow,
  ProjectMemberRow,
} from "@/app/types";
import type { Application } from "@/lib/models";

async function describe(apps: ApplicationRow[]): Promise<Application[]> {
  if (apps.length === 0) return [];
  const [projects, needs, skills, users] = await Promise.all([
    listIn<ProjectRow>(tableIds.projects, "$id", apps.map((a) => a.projectId)),
    listIn<ProjectSkillNeedRow>(tableIds.projectSkillNeeds, "projectId", apps.map((a) => a.projectId)),
    listIn<SkillRow>(tableIds.skills, "$id", apps.map((a) => a.skillId ?? "")),
    listIn<UserRow>(tableIds.users, "$id", apps.map((a) => a.applicantId)),
  ]);
  const projectMap = new Map(projects.map((p) => [p.$id, p]));
  const skillMap = new Map(skills.map((s) => [s.$id, s.name]));
  const userMap = new Map(users.map((u) => [u.$id, u]));

  return apps.map((a) => ({
    id: a.$id,
    projectId: a.projectId,
    projectTitle: projectMap.get(a.projectId)?.title ?? "Unknown project",
    roleTitle: needs.find((n) => n.$id === a.needId)?.roleTitle ?? "",
    skill: skillMap.get(a.skillId ?? "") ?? "",
    status: a.status,
    appliedAt: a.$createdAt,
    note: a.note ?? "",
    applicantName: userMap.get(a.applicantId)?.name ?? "Unknown",
    applicantUsername: a.applicantId,
  }));
}

export async function getSentApplications(applicantId: string) {
  return describe(
    await listAll<ApplicationRow>(tableIds.applications, [
      Query.equal("applicantId", applicantId),
      Query.orderDesc("$createdAt"),
    ]),
  );
}

export async function getReceivedApplications(ownerId: string) {
  const owned = await listAll<ProjectRow>(tableIds.projects, [Query.equal("ownerId", ownerId)]);
  return describe(await listIn<ApplicationRow>(tableIds.applications, "projectId", owned.map((p) => p.$id)));
}

export async function applyToProject(applicantId: string, body: Record<string, unknown>) {
  const projectId = text(body.projectId, "Project", 36);
  const needId = text(body.needId, "Role", 36);
  const note = text(body.note, "Note", 500, false);

  if (isMockProjectId(projectId)) {
    throw new HttpError(400, "This is a sample project, so applications are disabled");
  }

  const project = await findRow<ProjectRow>(tableIds.projects, projectId);
  if (!project) throw new HttpError(404, "Project not found");
  if (project.ownerId === applicantId) throw new HttpError(400, "You can't apply to your own project");
  if (project.status === "completed") throw new HttpError(400, "This project is completed");

  const need = await findRow<ProjectSkillNeedRow>(tableIds.projectSkillNeeds, needId);
  if (!need || need.projectId !== projectId) throw new HttpError(404, "Role not found");
  if (need.spotsOpen < 1) throw new HttpError(400, "This role is already filled");

  const [members, previous] = await Promise.all([
    listAll<ProjectMemberRow>(tableIds.projectMembers, [
      Query.equal("projectId", projectId),
      Query.equal("userId", applicantId),
    ]),
    listAll<ApplicationRow>(tableIds.applications, [
      Query.equal("projectId", projectId),
      Query.equal("applicantId", applicantId),
    ]),
  ]);
  if (members.length) throw new HttpError(409, "You're already on this team");
  if (previous.some((a) => a.status === "pending")) {
    throw new HttpError(409, "You already have a pending application for this project");
  }

  const app = await getTables().createRow<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    rowId: ID.unique(),
    data: { projectId, applicantId, needId, skillId: need.skillId, note, status: "pending" },
  });
  const described = (await describe([app]))[0];
  await notify({
    userId: project.ownerId,
    type: "application_received",
    title: `New applicant for ${project.title}`,
    body: `${described.applicantName} applied for ${need.roleTitle}.`,
    href: "/dashboard/applications?tab=received",
  });
  return described;
}

/** Accept or reject. Every check happens BEFORE anything is written. */
export async function decideApplication(applicationId: string, userId: string, status: unknown) {
  if (status !== "accepted" && status !== "rejected") throw new HttpError(400, "Invalid status");

  const app = await findRow<ApplicationRow>(tableIds.applications, applicationId);
  if (!app) throw new HttpError(404, "Application not found");
  const project = await findRow<ProjectRow>(tableIds.projects, app.projectId);
  if (!project || project.ownerId !== userId) {
    throw new HttpError(403, "Only the project owner can do this");
  }
  if (app.status !== "pending") throw new HttpError(409, "This application was already decided");

  const need = app.needId
    ? await findRow<ProjectSkillNeedRow>(tableIds.projectSkillNeeds, app.needId)
    : null;

  if (status === "accepted") {
    if (app.needId && (!need || need.spotsOpen < 1)) {
      throw new HttpError(409, "There are no open spots left for this role");
    }
    const members = await listAll<ProjectMemberRow>(tableIds.projectMembers, [
      Query.equal("projectId", app.projectId),
      Query.equal("userId", app.applicantId),
    ]);
    if (!members.length) {
      const role = need?.roleTitle ?? "Member";
      const member = await getTables().createRow<ProjectMemberRow>({
        databaseId,
        tableId: tableIds.projectMembers,
        rowId: ID.unique(),
        data: { projectId: app.projectId, userId: app.applicantId, role },
      });
      await tryRecordWorkStart(project, app.applicantId, role, member.$createdAt);
      if (need) {
        await getTables().updateRow({
          databaseId,
          tableId: tableIds.projectSkillNeeds,
          rowId: need.$id,
          data: { spotsOpen: need.spotsOpen - 1 },
        });
      }
    }
  }

  const updated = await getTables().updateRow<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    rowId: applicationId,
    data: { status },
  });
  const described = (await describe([updated]))[0];
  const roleTitle = need?.roleTitle || described.roleTitle;

  if (status === "accepted") {
    await notify({
      userId: app.applicantId,
      type: "application_accepted",
      title: `You're on ${project.title}`,
      body: `Your application for ${roleTitle || "the role"} was accepted. Meet the team in the workspace.`,
      href: `/projects/${app.projectId}/workspace`,
    });
  } else {
    await notify({
      userId: app.applicantId,
      type: "application_rejected",
      title: `Application update for ${project.title}`,
      body: `Your application for ${roleTitle || "this role"} was not accepted this time.`,
      href: "/dashboard/applications",
    });
  }
  return described;
}

export async function withdrawApplication(applicationId: string, userId: string) {
  const app = await findRow<ApplicationRow>(tableIds.applications, applicationId);
  if (!app) throw new HttpError(404, "Application not found");
  if (app.applicantId !== userId) throw new HttpError(403, "This isn't your application");
  if (app.status !== "pending") throw new HttpError(409, "Only pending applications can be withdrawn");
  await getTables().deleteRow({ databaseId, tableId: tableIds.applications, rowId: applicationId });
}
