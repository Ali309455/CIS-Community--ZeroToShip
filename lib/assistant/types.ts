import type { ProjectScale, ProjectStatus, SkillNeed } from "@/lib/models";

export type AssistantRole = "user" | "assistant";

export type AssistantProjectStatus = Exclude<ProjectStatus, "completed">;

export interface AssistantProject {
  id: string;
  title: string;
  description: string;
  status: AssistantProjectStatus;
  scale: ProjectScale;
  university: string;
  ownerName: string;
  skills: string[];
  openRoles: SkillNeed[];
  spotsOpen: number;
  url: string;
  matchedSkills: string[];
  isMine: boolean;
  isSample: boolean;
}

export interface AssistantSearchResult {
  count: number;
  projects: AssistantProject[];
}

export interface AssistantSearchInput {
  query?: string;
  skill?: string;
  status?: AssistantProjectStatus;
  university?: string;
  includeMine?: boolean;
  onlyOpenRoles?: boolean;
  limit?: number;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isAssistantProjectStatus(value: unknown): value is AssistantProjectStatus {
  return value === "idea" || value === "in_progress" || value === "recruiting";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isSkillNeed(value: unknown): value is SkillNeed {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.skillId === "string" &&
    typeof value.skill === "string" &&
    typeof value.roleTitle === "string" &&
    typeof value.spotsOpen === "number" &&
    Number.isFinite(value.spotsOpen)
  );
}

export function isAssistantProject(value: unknown): value is AssistantProject {
  if (!isRecord(value)) return false;
  const url = value.url;
  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    isAssistantProjectStatus(value.status) &&
    (value.scale === "personal" || value.scale === "industry_level") &&
    typeof value.university === "string" &&
    typeof value.ownerName === "string" &&
    isStringArray(value.skills) &&
    Array.isArray(value.openRoles) &&
    value.openRoles.every(isSkillNeed) &&
    typeof value.spotsOpen === "number" &&
    Number.isFinite(value.spotsOpen) &&
    typeof url === "string" &&
    url.startsWith("/projects/") &&
    !url.includes("..") &&
    !url.includes("\\") &&
    isStringArray(value.matchedSkills) &&
    typeof value.isMine === "boolean" &&
    typeof value.isSample === "boolean"
  );
}

export function isAssistantSearchResult(value: unknown): value is AssistantSearchResult {
  return (
    isRecord(value) &&
    typeof value.count === "number" &&
    Number.isInteger(value.count) &&
    value.count >= 0 &&
    Array.isArray(value.projects) &&
    value.projects.every(isAssistantProject)
  );
}
