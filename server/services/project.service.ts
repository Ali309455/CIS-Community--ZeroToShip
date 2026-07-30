import { getTables, databaseId, tableIds, Query } from "../client";
import type { Models } from "appwrite";
import type { ProjectRow, ProjectMemberRow, ProjectSkillNeedRow, SkillRow, UserRow } from "@/app/types";
import type { Project, TeamMember, SkillNeed } from "@/lib/models";

interface ProjectWithRelations extends ProjectRow {
  members?: ProjectMemberRow[];
  needs?: ProjectSkillNeedRow[];
}

async function listSkillsMap(): Promise<Map<string, string>> {
  const result = await getTables().listRows<SkillRow>({
    databaseId,
    tableId: tableIds.skills,
    queries: [Query.limit(200)],
  });
  const map = new Map<string, string>();
  for (const row of result.rows) {
    map.set(row.$id, row.name);
  }
  return map;
}

async function listUsersMap(): Promise<Map<string, UserRow>> {
  const result = await getTables().listRows<UserRow>({
    databaseId,
    tableId: tableIds.users,
    queries: [Query.limit(200)],
  });
  const map = new Map<string, UserRow>();
  for (const row of result.rows) {
    map.set(row.$id, row);
  }
  return map;
}

function makeInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export async function getProjectById(id: string): Promise<Project | null> {
  try {
    const project = await getTables().getRow<ProjectRow>({
      databaseId,
      tableId: tableIds.projects,
      rowId: id,
    });

    const [members, needs, skillsMap, usersMap] = await Promise.all([
      getTables().listRows<ProjectMemberRow>({
        databaseId,
        tableId: tableIds.projectMembers,
        queries: [Query.equal("projectId", id)],
      }),
      getTables().listRows<ProjectSkillNeedRow>({
        databaseId,
        tableId: tableIds.projectSkillNeeds,
        queries: [Query.equal("projectId", id)],
      }),
      listSkillsMap(),
      listUsersMap(),
    ]);

    const team: TeamMember[] = [{
      userId: project.ownerId,
      name: project.ownerName,
      role: "Owner",
      initials: makeInitials(project.ownerName),
    }];

    for (const m of members.rows) {
      const user = usersMap.get(m.userId);
      team.push({
        userId: m.userId,
        name: user?.name ?? m.userId,
        role: m.role,
        initials: makeInitials(user?.name ?? m.userId),
      });
    }

    const needsList: SkillNeed[] = needs.rows.map((n) => ({
      id: n.$id,
      skillId: n.skillId,
      skill: skillsMap.get(n.skillId) ?? n.skillId,
      roleTitle: n.roleTitle,
      spotsOpen: n.spotsOpen,
    }));

    const skills = [...new Set(needsList.map((n) => n.skill))];
    const totalSpots = needsList.reduce((sum, n) => sum + n.spotsOpen, 0);

    const ownerProfile = usersMap.get(project.ownerId);

    return {
      id: project.$id,
      title: project.title,
      description: project.description,
      status: project.status,
      scale: project.scale,
      skills,
      spotsOpen: totalSpots,
      owner: project.ownerId,
      ownerName: project.ownerName,
      university: ownerProfile?.university ?? "",
      team,
      needs: needsList,
    };
  } catch {
    return null;
  }
}

export async function listProjects(params?: {
  status?: string;
  skill?: string;
  university?: string;
  ownerId?: string;
  limit?: number;
}): Promise<Project[]> {
  const queries: string[] = [];

  if (params?.status && params.status !== "all") {
    queries.push(Query.equal("status", params.status));
  }
  if (params?.ownerId) {
    queries.push(Query.equal("ownerId", params.ownerId));
  }
  if (params?.limit) {
    queries.push(Query.limit(params.limit));
  }

  const result = await getTables().listRows<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    queries,
  });

  if (result.rows.length === 0) return [];

  const projectIds = result.rows.map((r) => r.$id);
  const [allMembers, allNeeds, skillsMap, usersMap] = await Promise.all([
    getTables().listRows<ProjectMemberRow>({
      databaseId,
      tableId: tableIds.projectMembers,
      queries: [Query.equal("projectId", projectIds)],
    }),
    getTables().listRows<ProjectSkillNeedRow>({
      databaseId,
      tableId: tableIds.projectSkillNeeds,
      queries: [Query.equal("projectId", projectIds)],
    }),
    listSkillsMap(),
    listUsersMap(),
  ]);

  const membersByProject = new Map<string, ProjectMemberRow[]>();
  for (const m of allMembers.rows) {
    const list = membersByProject.get(m.projectId) ?? [];
    list.push(m);
    membersByProject.set(m.projectId, list);
  }

  const needsByProject = new Map<string, ProjectSkillNeedRow[]>();
  for (const n of allNeeds.rows) {
    const list = needsByProject.get(n.projectId) ?? [];
    list.push(n);
    needsByProject.set(n.projectId, list);
  }

  const projects: Project[] = [];

  for (const row of result.rows) {
    const needs = needsByProject.get(row.$id) ?? [];
    const members = membersByProject.get(row.$id) ?? [];

    const needsList: SkillNeed[] = needs.map((n) => ({
      id: n.$id,
      skillId: n.skillId,
      skill: skillsMap.get(n.skillId) ?? n.skillId,
      roleTitle: n.roleTitle,
      spotsOpen: n.spotsOpen,
    }));

    const skills = [...new Set(needsList.map((n) => n.skill))];
    const totalSpots = needsList.reduce((sum, n) => sum + n.spotsOpen, 0);

    const team: TeamMember[] = [{
      userId: row.ownerId,
      name: row.ownerName,
      role: "Owner",
      initials: makeInitials(row.ownerName),
    }];

    for (const m of members) {
      const user = usersMap.get(m.userId);
      team.push({
        userId: m.userId,
        name: user?.name ?? m.userId,
        role: m.role,
        initials: makeInitials(user?.name ?? m.userId),
      });
    }

    const ownerProfile = usersMap.get(row.ownerId);

    if (params?.skill) {
      const hasSkill = needsList.some((n) =>
        n.skill.toLowerCase() === params.skill!.toLowerCase()
      );
      if (!hasSkill) continue;
    }

    if (params?.university) {
      if (ownerProfile?.university !== params.university) continue;
    }

    projects.push({
      id: row.$id,
      title: row.title,
      description: row.description,
      status: row.status,
      scale: row.scale,
      skills,
      spotsOpen: totalSpots,
      owner: row.ownerId,
      ownerName: row.ownerName,
      university: ownerProfile?.university ?? "",
      team,
      needs: needsList,
    });
  }

  return projects;
}

export async function createProject(data: {
  ownerId: string;
  ownerName: string;
  title: string;
  description: string;
  status: string;
  scale: string;
  needs: { skillId: string; roleTitle: string; spotsOpen: number }[];
}): Promise<Project> {
  const project = await getTables().createRow<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    rowId: ID.unique(),
    data: {
      ownerId: data.ownerId,
      ownerName: data.ownerName,
      title: data.title,
      description: data.description,
      status: data.status as ProjectRow["status"],
      scale: data.scale as ProjectRow["scale"],
    },
  });

  const needIds: string[] = [];
  for (const n of data.needs) {
    const need = await getTables().createRow<ProjectSkillNeedRow>({
      databaseId,
      tableId: tableIds.projectSkillNeeds,
      rowId: ID.unique(),
      data: {
        projectId: project.$id,
        skillId: n.skillId,
        roleTitle: n.roleTitle,
        spotsOpen: n.spotsOpen,
      },
    });
    needIds.push(need.$id);
  }

  const [skillsMap, usersMap] = await Promise.all([listSkillsMap(), listUsersMap()]);

  const needsList: SkillNeed[] = needIds.map((id) => ({
    id,
    skillId: data.needs[needIds.indexOf(id)]?.skillId ?? "",
    skill: skillsMap.get(data.needs[needIds.indexOf(id)]?.skillId ?? "") ?? "",
    roleTitle: data.needs[needIds.indexOf(id)]?.roleTitle ?? "",
    spotsOpen: data.needs[needIds.indexOf(id)]?.spotsOpen ?? 0,
  }));

  return {
    id: project.$id,
    title: project.title,
    description: project.description,
    status: project.status,
    scale: project.scale,
    skills: [...new Set(needsList.map((n) => n.skill))],
    spotsOpen: needsList.reduce((sum, n) => sum + n.spotsOpen, 0),
    owner: project.ownerId,
    ownerName: project.ownerName,
    university: usersMap.get(project.ownerId)?.university ?? "",
    team: [{
      userId: project.ownerId,
      name: project.ownerName,
      role: "Owner",
      initials: makeInitials(project.ownerName),
    }],
    needs: needsList,
  };
}

export async function updateProject(
  id: string,
  data: Partial<{ title: string; description: string; status: string; scale: string }>,
): Promise<Project | null> {
  const updateData: Record<string, string> = {};
  if (data.title) updateData.title = data.title;
  if (data.description) updateData.description = data.description;
  if (data.status) updateData.status = data.status;
  if (data.scale) updateData.scale = data.scale;

  await getTables().updateRow({
    databaseId,
    tableId: tableIds.projects,
    rowId: id,
    data: updateData,
  });

  return getProjectById(id);
}

const ID = {
  unique: () =>
    "id_" +
    Date.now().toString(36) +
    Math.random().toString(36).substring(2, 10),
};
