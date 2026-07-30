// Frontend model types — the shape the UI expects to render.
// These are the result of transforming raw Appwrite rows into
// nested, computed, ready-to-render objects.

export type ProjectStatus = "idea" | "in_progress" | "recruiting" | "completed";
export type ProjectScale = "personal" | "industry_level";
export type AppStatus = "pending" | "accepted" | "rejected";

export interface SkillDisplay {
  id: string;
  label: string;
  proficiency?: "learning" | "comfortable" | "strong";
}

export interface TeamMember {
  userId: string;
  name: string;
  role: string;
  initials: string;
}

export interface SkillNeed {
  id: string;
  skillId: string;
  skill: string;
  roleTitle: string;
  spotsOpen: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  scale: ProjectScale;
  skills: string[];
  spotsOpen: number;
  owner: string;
  ownerName: string;
  university: string;
  team: TeamMember[];
  needs: SkillNeed[];
}

export interface UserLink {
  id?: string;
  platform: string;
  url: string;
  icon: string;
}

export interface UserProfile {
  id: string;
  username: string;
  name: string;
  email: string;
  department: string;
  university: string;
  skills: SkillDisplay[];
  links: UserLink[];
  projectIds: string[];
}

export interface Application {
  id: string;
  projectId: string;
  projectTitle: string;
  roleTitle: string;
  skill: string;
  status: AppStatus;
  appliedAt: string;
  note?: string;
  applicantName?: string;
  applicantUsername?: string;
}

export interface DashboardStats {
  activeProjects: number;
  applicationsSent: number;
  applicationsReceived: number;
  pendingReceived: number;
}

export interface SkillOption {
  id: string;
  name: string;
  category: string;
}

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; bg: string; fg: string }
> = {
  idea:        { label: "IDEA",        bg: "var(--line)",   fg: "var(--ink)" },
  in_progress: { label: "IN PROGRESS", bg: "var(--growth)", fg: "var(--paper)" },
  recruiting:  { label: "RECRUITING",  bg: "var(--signal)", fg: "var(--ink)" },
  completed:   { label: "COMPLETED",   bg: "var(--ink)",    fg: "var(--paper)" },
};
