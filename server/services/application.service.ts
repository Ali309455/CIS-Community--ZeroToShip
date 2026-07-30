import { getTables, databaseId, tableIds, Query } from "../client";
import type {
  ApplicationRow,
  ProjectRow,
  ProjectSkillNeedRow,
  SkillRow,
  UserRow,
  ProjectMemberRow,
} from "@/app/types";
import type { Application } from "@/lib/models";

function makeInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export async function getSentApplications(applicantId: string): Promise<Application[]> {
  const appResult = await getTables().listRows<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    queries: [Query.equal("applicantId", applicantId)],
  });

  if (appResult.rows.length === 0) return [];

  const projectIds = [...new Set(appResult.rows.map((a) => a.projectId))];
  const skillIds = [...new Set(appResult.rows.map((a) => a.skillId).filter(Boolean))] as string[];

  const [projectsResult, skillsResult] = await Promise.all([
    getTables().listRows<ProjectRow>({
      databaseId,
      tableId: tableIds.projects,
      queries: [Query.equal("$id", projectIds)],
    }),
    skillIds.length > 0
      ? getTables().listRows<SkillRow>({
          databaseId,
          tableId: tableIds.skills,
          queries: [Query.equal("$id", skillIds)],
        })
      : Promise.resolve({ rows: [] as SkillRow[] }),
  ]);

  const projectMap = new Map(projectsResult.rows.map((p) => [p.$id, p]));
  const skillMap = new Map(skillsResult.rows.map((s) => [s.$id, s.name]));

  const skillNeedIds = [...new Set(appResult.rows.map((a) => a.skillId).filter(Boolean))] as string[];
  const skillNeedsMap = new Map<string, { roleTitle: string }>();

  if (skillNeedIds.length > 0) {
    const needsResult = await getTables().listRows<ProjectSkillNeedRow>({
      databaseId,
      tableId: tableIds.projectSkillNeeds,
      queries: [Query.equal("skillId", skillNeedIds)],
    });
    for (const n of needsResult.rows) {
      skillNeedsMap.set(n.$id, { roleTitle: n.roleTitle });
    }
  }

  return appResult.rows.map((a) => {
    const project = projectMap.get(a.projectId);
    const skillName = a.skillId ? (skillMap.get(a.skillId) ?? a.skillId) : "";
    return {
      id: a.$id,
      projectId: a.projectId,
      projectTitle: project?.title ?? "Unknown Project",
      roleTitle: "",
      skill: skillName,
      status: a.status,
      appliedAt: a.$createdAt,
    };
  });
}

export async function getReceivedApplications(ownerId: string): Promise<Application[]> {
  const ownedProjects = await getTables().listRows<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    queries: [Query.equal("ownerId", ownerId)],
  });

  if (ownedProjects.rows.length === 0) return [];

  const projectIds = ownedProjects.rows.map((p) => p.$id);

  const appResult = await getTables().listRows<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    queries: [Query.equal("projectId", projectIds)],
  });

  if (appResult.rows.length === 0) return [];

  const applicantIds = [...new Set(appResult.rows.map((a) => a.applicantId))];
  const skillIds = [...new Set(appResult.rows.map((a) => a.skillId).filter(Boolean))] as string[];

  const [usersResult, skillsResult, projectsResult, needsResult] = await Promise.all([
    getTables().listRows<UserRow>({
      databaseId,
      tableId: tableIds.users,
      queries: [Query.equal("$id", applicantIds)],
    }),
    skillIds.length > 0
      ? getTables().listRows<SkillRow>({
          databaseId,
          tableId: tableIds.skills,
          queries: [Query.equal("$id", skillIds)],
        })
      : Promise.resolve({ rows: [] as SkillRow[] }),
    getTables().listRows<ProjectRow>({
      databaseId,
      tableId: tableIds.projects,
      queries: [Query.equal("$id", projectIds)],
    }),
    getTables().listRows<ProjectSkillNeedRow>({
      databaseId,
      tableId: tableIds.projectSkillNeeds,
      queries: [Query.equal("projectId", projectIds)],
    }),
  ]);

  const userMap = new Map(usersResult.rows.map((u) => [u.$id, u]));
  const skillMap = new Map(skillsResult.rows.map((s) => [s.$id, s.name]));
  const projectMap = new Map(projectsResult.rows.map((p) => [p.$id, p]));

  const needBySkillId = new Map<string, ProjectSkillNeedRow>();
  for (const n of needsResult.rows) {
    needBySkillId.set(n.skillId, n);
  }

  return appResult.rows.map((a) => {
    const project = projectMap.get(a.projectId);
    const applicant = userMap.get(a.applicantId);
    const skillName = a.skillId ? (skillMap.get(a.skillId) ?? a.skillId) : "";
    const need = a.skillId ? needBySkillId.get(a.skillId) : undefined;

    return {
      id: a.$id,
      projectId: a.projectId,
      projectTitle: project?.title ?? "Unknown Project",
      roleTitle: need?.roleTitle ?? "",
      skill: skillName,
      status: a.status,
      appliedAt: a.$createdAt,
      applicantName: applicant?.name ?? "Unknown",
      applicantUsername: a.applicantId,
    };
  });
}

export async function applyToProject(data: {
  projectId: string;
  applicantId: string;
  skillId: string;
}): Promise<Application> {
  const app = await getTables().createRow<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    rowId: ID.unique(),
    data: {
      projectId: data.projectId,
      applicantId: data.applicantId,
      skillId: data.skillId,
      status: "pending",
    },
  });

  const project = await getTables().getRow<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    rowId: data.projectId,
  });

  return {
    id: app.$id,
    projectId: app.projectId,
    projectTitle: project?.title ?? "Unknown Project",
    roleTitle: "",
    skill: data.skillId,
    status: "pending",
    appliedAt: app.$createdAt,
  };
}

export async function acceptApplication(
  applicationId: string,
  role: string,
): Promise<Application | null> {
  const app = await getTables().getRow<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    rowId: applicationId,
  });

  if (!app) return null;

  await getTables().updateRow({
    databaseId,
    tableId: tableIds.applications,
    rowId: applicationId,
    data: { status: "accepted" },
  });

  await getTables().createRow<ProjectMemberRow>({
    databaseId,
    tableId: tableIds.projectMembers,
    rowId: ID.unique(),
    data: {
      projectId: app.projectId,
      userId: app.applicantId,
      role,
    },
  });

  const project = await getTables().getRow<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    rowId: app.projectId,
  });

  return {
    id: app.$id,
    projectId: app.projectId,
    projectTitle: project?.title ?? "Unknown Project",
    roleTitle: role,
    skill: app.skillId ?? "",
    status: "accepted",
    appliedAt: app.$createdAt,
  };
}

export async function rejectApplication(applicationId: string): Promise<Application | null> {
  const app = await getTables().getRow<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    rowId: applicationId,
  });

  if (!app) return null;

  await getTables().updateRow({
    databaseId,
    tableId: tableIds.applications,
    rowId: applicationId,
    data: { status: "rejected" },
  });

  const project = await getTables().getRow<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    rowId: app.projectId,
  });

  return {
    id: app.$id,
    projectId: app.projectId,
    projectTitle: project?.title ?? "Unknown Project",
    roleTitle: "",
    skill: app.skillId ?? "",
    status: "rejected",
    appliedAt: app.$createdAt,
  };
}

const ID = {
  unique: () =>
    "id_" +
    Date.now().toString(36) +
    Math.random().toString(36).substring(2, 10),
};
