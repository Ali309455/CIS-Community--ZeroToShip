import { isAssistantProjectStatus } from "@/lib/assistant/types";
import type {
  AssistantProject,
  AssistantProjectStatus,
  AssistantSearchInput,
  AssistantSearchResult,
} from "@/lib/assistant/types";
import type { Project, UserProfile } from "@/lib/models";
import { canonicalizeUniversity, sameUniversity } from "@/lib/universities";
import { isMockProjectId } from "@/mocks/ids";
import { listProjects } from "@/server/services/project.service";

export interface AssistantCatalog {
  projects: AssistantProject[];
  userSkills: string[];
  userUniversity: string;
  currentProjects: string[];
}

const DETAIL_DESCRIPTION_LIMIT = 1400;
const SEARCH_DESCRIPTION_LIMIT = 320;
const MAX_SKILLS = 10;
const MAX_OPEN_ROLES = 6;
const MAX_QUERY_LENGTH = 200;
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 8;
const FORWARD_SUFFIXES = ["s", "es", "ed", "ing", "er", "ers", "or", "ors", "ion", "ions", "ment", "ments", "ics"];

const STOP_WORDS = new Set([
  "a", "about", "an", "and", "any", "are", "around", "as", "at", "available", "based", "be", "best",
  "build", "building", "by", "can", "could", "create", "do", "explore", "find", "fit", "fits", "for",
  "from", "get", "give", "good", "hello", "help", "hi", "i", "im", "in", "interested", "is", "it",
  "join", "like", "looking", "make", "match", "matches", "matching", "me", "my", "need", "needs", "new",
  "of", "on", "open", "or", "please", "project", "projects", "recommend", "should", "show", "skill",
  "skills", "some", "something", "student", "students", "suggest", "suitable", "team", "teams", "that",
  "the", "their", "them", "there", "these", "this", "those", "to", "use", "using", "want", "we", "what",
  "which", "who", "with", "work", "would", "you", "your",
]);

function clip(value: string, max: number): string {
  const trimmed = value.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max - 1).trimEnd()}…` : trimmed;
}

function isJoinableProject(project: Project): project is Project & { status: AssistantProjectStatus } {
  return project.status !== "completed";
}

function toAssistantProject(
  project: Project & { status: AssistantProjectStatus },
  mine: Set<string>,
  userSkills: string[],
): AssistantProject {
  const wanted = new Set(userSkills.map((skill) => skill.toLowerCase()));
  const matched = new Set<string>();
  for (const role of project.needs) {
    if (role.spotsOpen > 0 && wanted.has(role.skill.toLowerCase())) matched.add(role.skill);
  }
  const openRoles = project.needs
    .filter((role) => role.spotsOpen > 0)
    .slice(0, MAX_OPEN_ROLES)
    .map((role) => ({ ...role }));

  return {
    id: project.id,
    title: project.title.trim(),
    description: clip(project.description, DETAIL_DESCRIPTION_LIMIT),
    status: project.status,
    scale: project.scale,
    university: canonicalizeUniversity(project.university) ?? project.university.trim(),
    ownerName: project.ownerName.trim(),
    skills: project.skills.slice(0, MAX_SKILLS),
    openRoles,
    spotsOpen: project.spotsOpen,
    url: `/projects/${encodeURIComponent(project.id)}`,
    matchedSkills: [...matched].slice(0, MAX_SKILLS),
    isMine: mine.has(project.id),
    isSample: isMockProjectId(project.id),
  };
}

export async function buildAssistantCatalog(profile: UserProfile): Promise<AssistantCatalog> {
  const all = await listProjects({});
  const mine = new Set(profile.projectIds);
  const userSkills = [...new Set(profile.skills.map((skill) => skill.label.trim()).filter(Boolean))];
  const userUniversity = canonicalizeUniversity(profile.university) ?? profile.university.trim();
  const currentProjects = [
    ...new Set(
      all
        .filter((project) => mine.has(project.id))
        .map((project) => project.title.trim())
        .filter(Boolean),
    ),
  ];
  const projects = all
    .filter(isJoinableProject)
    .map((project) => toAssistantProject(project, mine, userSkills));
  return { projects, userSkills, userUniversity, currentProjects };
}

function normalizeText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function tokenVariants(token: string): string[] {
  const bases = new Set([token]);
  if (/^[a-z]+$/.test(token)) {
    if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) bases.add(token.slice(0, -1));
    if (token.length > 5 && token.endsWith("ers")) bases.add(token.slice(0, -3));
    if (token.length > 4 && token.endsWith("er")) {
      const base = token.slice(0, -2);
      if (base.length >= 3) {
        bases.add(base);
        bases.add(`${base}e`);
      }
    }
    if (token.length > 4 && (token.endsWith("ied") || token.endsWith("ies"))) {
      bases.add(`${token.slice(0, -3)}y`);
    }
    if (token.length > 4 && token.endsWith("ed")) {
      const base = token.slice(0, -2);
      if (base.length >= 3) {
        bases.add(base);
        bases.add(`${base}e`);
      }
    }
    if (token.length > 5 && token.endsWith("ing")) {
      const base = token.slice(0, -3);
      if (base.length >= 3) {
        bases.add(base);
        bases.add(`${base}e`);
      }
    }
    if (token.length > 5 && token.endsWith("ion")) {
      const base = token.slice(0, -3);
      if (base.length >= 3) {
        bases.add(base);
        bases.add(`${base}e`);
      }
    }
    if (token.length > 5 && token.endsWith("ment")) {
      const base = token.slice(0, -4);
      if (base.length >= 3) {
        bases.add(base);
        bases.add(`${base}e`);
      }
    }
  }

  const variants = new Set<string>();
  for (const base of bases) {
    variants.add(base);
    if (!/^[a-z]+$/.test(base)) continue;
    for (const suffix of FORWARD_SUFFIXES) variants.add(`${base}${suffix}`);
    if (base.length > 2 && base.endsWith("e")) {
      const stem = base.slice(0, -1);
      for (const suffix of ["ing", "ed", "er", "ers", "ion", "ions"]) variants.add(`${stem}${suffix}`);
    }
    if (base.length > 2 && base.endsWith("y")) {
      const stem = base.slice(0, -1);
      for (const suffix of ["ies", "ied", "ier", "iers"]) variants.add(`${stem}${suffix}`);
    }
  }
  return [...variants];
}

function tokenPattern(token: string): RegExp {
  const variants = tokenVariants(token).sort((a, b) => b.length - a.length).map(escapeRegExp);
  return new RegExp(`(^|[^a-z0-9])(?:${variants.join("|")})([^a-z0-9]|$)`);
}

function tokenizeQuery(query: string): string[] {
  const tokens = query.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").split(/\s+/);
  return [...new Set(tokens.filter((token) => token.length >= 2 && !STOP_WORDS.has(token)))].slice(0, 12);
}

function skillKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+#]/g, "");
}

function searchProject(project: AssistantProject): AssistantProject {
  return {
    ...project,
    description: clip(project.description, SEARCH_DESCRIPTION_LIMIT),
    skills: [...project.skills],
    openRoles: project.openRoles.map((role) => ({ ...role })),
    matchedSkills: [...project.matchedSkills],
  };
}

export function searchCatalog(catalog: AssistantCatalog, input: AssistantSearchInput = {}): AssistantSearchResult {
  const tokens = tokenizeQuery(normalizeText(input.query, MAX_QUERY_LENGTH));
  const patterns = tokens.map(tokenPattern);
  const skill = skillKey(normalizeText(input.skill, 64));
  const university = normalizeText(input.university, 128);
  const status = isAssistantProjectStatus(input.status) ? input.status : undefined;
  const includeMine = input.includeMine === true;
  const onlyOpenRoles = input.onlyOpenRoles !== false;
  const rawLimit =
    typeof input.limit === "number" && Number.isFinite(input.limit) ? Math.trunc(input.limit) : DEFAULT_LIMIT;
  const limit = Math.min(MAX_LIMIT, Math.max(1, rawLimit));
  const userUniversity = catalog.userUniversity;

  const scored: { project: AssistantProject; score: number }[] = [];
  for (const project of catalog.projects) {
    if (!includeMine && project.isMine) continue;
    if (status && project.status !== status) continue;
    if (university && !sameUniversity(project.university, university)) continue;
    if (onlyOpenRoles && project.openRoles.length === 0) continue;

    if (skill) {
      const hasSkill = onlyOpenRoles
        ? project.openRoles.some((role) => skillKey(role.skill) === skill)
        : project.skills.some((item) => skillKey(item) === skill);
      if (!hasSkill) continue;
    }

    let score = project.matchedSkills.length * 4 + (skill ? 6 : 0);

    if (patterns.length > 0) {
      const title = project.title.toLowerCase();
      const body = [
        project.description,
        project.skills.join(" "),
        project.openRoles.map((role) => `${role.skill} ${role.roleTitle}`).join(" "),
        project.university,
        project.ownerName,
      ]
        .join(" ")
        .toLowerCase();
      let tokenScore = 0;
      for (const pattern of patterns) {
        if (pattern.test(title)) tokenScore += 3;
        else if (pattern.test(body)) tokenScore += 1;
      }
      if (tokenScore === 0) continue;
      score += tokenScore;
    }

    if (project.status === "recruiting") score += 2;
    if (project.openRoles.length > 0) score += 1;
    if (userUniversity && sameUniversity(project.university, userUniversity)) score += 2;
    scored.push({ project, score });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      a.project.title.localeCompare(b.project.title) ||
      a.project.id.localeCompare(b.project.id),
  );

  return {
    count: scored.length,
    projects: scored.slice(0, limit).map(({ project }) => searchProject(project)),
  };
}

export function getCatalogProject(catalog: AssistantCatalog, projectId: string): AssistantProject | null {
  const id = typeof projectId === "string" ? projectId.trim() : "";
  if (!id) return null;
  return catalog.projects.find((project) => project.id === id) ?? null;
}
