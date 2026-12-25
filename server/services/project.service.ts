import { cached } from "@/server/cache";
import { getTables, databaseId, tableIds, Query, ID, listAll, listIn, findRow } from "../client";
import { HttpError, text } from "../http";
import type { ProjectRow, ProjectMemberRow, ProjectSkillNeedRow, SkillRow, UserRow } from "@/app/types";
import type { Project, TeamMember, SkillNeed } from "@/lib/models";
import { initials } from "@/lib/format";
import { canonicalizeUniversity, sameUniversity } from "@/lib/universities";
import { MOCK_PROJECTS, findMockProject } from "@/mocks";
import { skillIdsByName } from "./skill.service";
import { recordProjectEnded, tryRecordWorkStart, trySyncProjectHistory } from "./history.service";

const STATUSES = ["idea", "in_progress", "recruiting", "completed"];
const SCALES = ["personal", "industry_level"];

async function hydrate(rows: ProjectRow[], withAvatars = false): Promise<Project[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.$id);
  const [members, needs] = await Promise.all([
    listIn<ProjectMemberRow>(tableIds.projectMembers, "projectId", ids),
    listIn<ProjectSkillNeedRow>(tableIds.projectSkillNeeds, "projectId", ids),
  ]);
  const [users, skills] = await Promise.all([
    listIn<UserRow>(tableIds.users, "$id", [...rows.map((r) => r.ownerId), ...members.map((m) => m.userId)]),
    listIn<SkillRow>(tableIds.skills, "$id", needs.map((n) => n.skillId)),
  ]);
  const userMap = new Map(users.map((u) => [u.$id, u]));
  const skillMap = new Map(skills.map((s) => [s.$id, s.name]));

  const photo = (u?: UserRow) => (withAvatars && u?.avatar ? { avatar: u.avatar } : {});

  return rows.map((row) => {
    const owner = userMap.get(row.ownerId);
    const ownerName = owner?.name ?? row.ownerName;
    const team: TeamMember[] = [
      { userId: row.ownerId, name: ownerName, role: "Owner", initials: initials(ownerName), ...photo(owner) },
      ...members
        .filter((m) => m.projectId === row.$id && m.userId !== row.ownerId)
        .map((m) => {
          const name = userMap.get(m.userId)?.name ?? "Member";
          return { userId: m.userId, name, role: m.role, initials: initials(name), ...photo(userMap.get(m.userId)) };
        }),
    ];
    const needList: SkillNeed[] = needs
      .filter((n) => n.projectId === row.$id)
      .map((n) => ({
        id: n.$id,
        skillId: n.skillId,
        skill: skillMap.get(n.skillId) ?? "Other",
        roleTitle: n.roleTitle,
        spotsOpen: n.spotsOpen,
      }));

    return {
      id: row.$id,
      title: row.title,
      description: row.description,
      status: row.status,
      scale: row.scale,
      skills: [...new Set(needList.map((n) => n.skill))],
      spotsOpen: needList.reduce((sum, n) => sum + n.spotsOpen, 0),
      owner: row.ownerId,
      ownerName,
      university: canonicalizeUniversity(owner?.university ?? "") ?? owner?.university ?? "",
      team,
      needs: needList,
    };
  });
}

export async function getProjectById(id: string): Promise<Project> {
  const mock = findMockProject(id);
  if (mock) return mock;
  const row = await findRow<ProjectRow>(tableIds.projects, id);
  if (!row) throw new HttpError(404, "Project not found");
  return (await hydrate([row], true))[0];
}

export async function listProjects(filters: {
  status?: string;
  skill?: string;
  university?: string;
  ownerId?: string;
  limit?: number;
}): Promise<Project[]> {
  const queries = [Query.orderDesc("$createdAt")];
  if (filters.status && filters.status !== "all") queries.push(Query.equal("status", filters.status));
  if (filters.ownerId) queries.push(Query.equal("ownerId", filters.ownerId));

  const key = `projects:${filters.status ?? ""}:${filters.ownerId ?? ""}`;
  const projects = await cached(key, 20_000, async () => hydrate(await listAll<ProjectRow>(tableIds.projects, queries)));
  const mocks = MOCK_PROJECTS.filter((p) => {
    if (filters.status && filters.status !== "all" && p.status !== filters.status) return false;
    if (filters.ownerId && p.owner !== filters.ownerId) return false;
    return true;
  });
  let merged = [...projects, ...mocks];
  if (filters.skill) {
    const wanted = filters.skill.toLowerCase();
    merged = merged.filter((p) => p.skills.some((s) => s.toLowerCase() === wanted));
  }
  if (filters.university) merged = merged.filter((p) => sameUniversity(p.university, filters.university));
  return filters.limit && filters.limit > 0 ? merged.slice(0, filters.limit) : merged;
}

interface NeedInput {
  id?: string;
  skill: string;
  roleTitle: string;
  spotsOpen: number;
}

function parseProject(body: Record<string, unknown>) {
  const status = text(body.status, "Status", 20);
  const scale = text(body.scale, "Scale", 20);
  if (!STATUSES.includes(status)) throw new HttpError(400, "Invalid status");
  if (!SCALES.includes(scale)) throw new HttpError(400, "Invalid scale");

  const rawNeeds = Array.isArray(body.needs) ? (body.needs as Record<string, unknown>[]) : [];
  if (rawNeeds.length > 20) throw new HttpError(400, "A project can have at most 20 roles");
  const needs: NeedInput[] = rawNeeds.map((n) => {
    const spotsOpen = Number(n?.spotsOpen);
    if (!Number.isInteger(spotsOpen) || spotsOpen < 0 || spotsOpen > 10) {
      throw new HttpError(400, "Spots open must be between 0 and 10");
    }
    return {
      id: typeof n.id === "string" ? n.id : undefined,
      skill: text(n.skill, "Skill", 64),
      roleTitle: text(n.roleTitle, "Role title", 64),
      spotsOpen,
    };
  });

  return {
    fields: {
      title: text(body.title, "Title", 128),
      description: text(body.description, "Description", 5000),
      status: status as ProjectRow["status"],
      scale: scale as ProjectRow["scale"],
    },
    needs,
  };
}

async function resolveSkills(needs: NeedInput[]) {
  const ids = await skillIdsByName(needs.map((n) => n.skill));
  return needs.map(({ skill, ...need }) => ({ ...need, skillId: ids.get(skill.toLowerCase())! }));
}

type ResolvedNeed = Awaited<ReturnType<typeof resolveSkills>>[number];

function createNeed(projectId: string, need: ResolvedNeed) {
  const { skillId, roleTitle, spotsOpen } = need;
  return getTables().createRow({
    databaseId,
    tableId: tableIds.projectSkillNeeds,
    rowId: ID.unique(),
    data: { projectId, skillId, roleTitle, spotsOpen },
  });
}

export async function createProject(ownerId: string, ownerName: string, body: Record<string, unknown>) {
  const { fields, needs: input } = parseProject(body);
  const needs = await resolveSkills(input);
  const project = await getTables().createRow<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    rowId: ID.unique(),
    data: { ownerId, ownerName, ...fields },
  });
  for (const need of needs) await createNeed(project.$id, need);
  await tryRecordWorkStart(project, ownerId, "Owner", project.$createdAt);
  return getProjectById(project.$id);
}

export async function updateProject(id: string, userId: string, body: Record<string, unknown>) {
  const row = await findRow<ProjectRow>(tableIds.projects, id);
  if (!row) throw new HttpError(404, "Project not found");
  if (row.ownerId !== userId) throw new HttpError(403, "Only the project owner can edit");

  const { fields, needs: input } = parseProject(body);
  const needs = await resolveSkills(input);
  await getTables().updateRow({ databaseId, tableId: tableIds.projects, rowId: id, data: fields });

  const existing = await listAll<ProjectSkillNeedRow>(tableIds.projectSkillNeeds, [Query.equal("projectId", id)]);
  const kept = new Set<string>();
  for (const need of needs) {
    if (need.id && existing.some((e) => e.$id === need.id)) {
      kept.add(need.id);
      const { skillId, roleTitle, spotsOpen } = need;
      await getTables().updateRow({
        databaseId,
        tableId: tableIds.projectSkillNeeds,
        rowId: need.id,
        data: { skillId, roleTitle, spotsOpen },
      });
    } else {
      await createNeed(id, need);
    }
  }
  for (const old of existing) {
    if (!kept.has(old.$id)) {
      await getTables().deleteRow({ databaseId, tableId: tableIds.projectSkillNeeds, rowId: old.$id });
    }
  }
  await trySyncProjectHistory({ ...row, ...fields });
  return getProjectById(id);
}

/** Removes the project and everything attached to it. The project row goes last, so a failed run can be retried. */
export async function deleteProject(id: string, userId: string) {
  const row = await findRow<ProjectRow>(tableIds.projects, id);
  if (!row) throw new HttpError(404, "Project not found");
  if (row.ownerId !== userId) throw new HttpError(403, "Only the project owner can delete");

  // Keep profile history and reviews; only mark the history rows as ended.
  await recordProjectEnded(row);

  const children = [
    tableIds.applications,
    tableIds.projectMembers,
    tableIds.projectSkillNeeds,
    tableIds.projectMessages,
    tableIds.projectTasks,
    tableIds.projectLinks,
  ];
  for (const tableId of children) {
    for (const child of await listAll(tableId, [Query.equal("projectId", id)])) {
      await getTables().deleteRow({ databaseId, tableId, rowId: child.$id });
    }
  }
  await getTables().deleteRow({ databaseId, tableId: tableIds.projects, rowId: id });
}
