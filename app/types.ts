// types.ts
//
// TypeScript interfaces for the Peer Project Collaboration Platform,
// translated from the RELATIONAL model in DatabaseArchitecture.md
// (Section 3), not the Firestore-embedded model in Section 4.
//
// Why: Appwrite's TablesDB is relational-shaped (tables, rows, foreign
// keys as plain string references) and doesn't support querying inside
// nested arrays-of-objects the way Firestore does. So every relationship
// that was a subcollection/embedded array in the .md becomes its own
// table here, exactly like the conceptual ER diagram in Section 2.
//
// Each interface extends Appwrite's Models.Row, which already gives you:
//   $id, $createdAt, $updatedAt, $permissions, $databaseId, $tableId
// so you don't redeclare "id" or "created_at" — use $id / $createdAt.

import type { Models } from "appwrite";

// ---------------------------------------------------------------------
// users
// ---------------------------------------------------------------------
export interface UserRow extends Models.Row {
  name: string;
  email: string;
  department: string;
  university: string;
  // NOTE: no password field — handled entirely by Appwrite Auth (Account API).
  // $id here is intentionally the SAME as the Appwrite Auth user ID, so the
  // profile row can always be looked up directly by rowId = accountId.
}

// ---------------------------------------------------------------------
// userLinks  (was USER_LINKS)
// ---------------------------------------------------------------------
export type LinkPlatform =
  | "linkedin"
  | "github"
  | "portfolio"
  | "twitter"
  | "other";

export interface UserLinkRow extends Models.Row {
  userId: string; // FK -> users.$id
  platform: LinkPlatform;
  url: string;
}

// ---------------------------------------------------------------------
// skills  (shared reference table)
// ---------------------------------------------------------------------
export type SkillCategory =
  | "Frontend"
  | "Backend"
  | "Design"
  | "Data"
  | "Mobile"
  | "DevOps"
  | "Other";

export interface SkillRow extends Models.Row {
  name: string; // unique, e.g. "React"
  category: SkillCategory;
}

// ---------------------------------------------------------------------
// userSkills  (junction: users <-> skills)
// ---------------------------------------------------------------------
export type ProficiencyLevel = "beginner" | "intermediate" | "expert";

export interface UserSkillRow extends Models.Row {
  userId: string; // FK -> users.$id
  skillId: string; // FK -> skills.$id
  proficiencyLevel: ProficiencyLevel;
}

// ---------------------------------------------------------------------
// projects
// ---------------------------------------------------------------------
export type ProjectStatus = "idea" | "in_progress" | "recruiting" | "completed";
export type ProjectScale = "personal" | "industry_level";

export interface ProjectRow extends Models.Row {
  ownerId: string; // FK -> users.$id
  ownerName: string; // denormalized, avoids an extra read for project cards
  title: string;
  description: string;
  status: ProjectStatus;
  scale: ProjectScale;
}

// ---------------------------------------------------------------------
// projectMembers  (junction: projects <-> users, CONFIRMED membership)
// ---------------------------------------------------------------------
export interface ProjectMemberRow extends Models.Row {
  projectId: string; // FK -> projects.$id
  userId: string; // FK -> users.$id
  role: string; // e.g. "Backend Dev"
  // joinedAt: use $createdAt instead of a separate field
}

// ---------------------------------------------------------------------
// projectSkillNeeds  ("vacancy" / open role on a project)
// ---------------------------------------------------------------------
export interface ProjectSkillNeedRow extends Models.Row {
  projectId: string; // FK -> projects.$id
  skillId: string; // FK -> skills.$id
  roleTitle: string; // e.g. "ML Engineer"
  spotsOpen: number;
}

// ---------------------------------------------------------------------
// applications  (pending -> accepted/rejected lifecycle)
// ---------------------------------------------------------------------
export type ApplicationStatus = "pending" | "accepted" | "rejected";

export interface ApplicationRow extends Models.Row {
  projectId: string; // FK -> projects.$id
  applicantId: string; // FK -> users.$id
  skillId: string | null; // FK -> skills.$id, nullable
  status: ApplicationStatus;
  // appliedAt: use $createdAt instead of a separate field
}

// ---------------------------------------------------------------------
// Convenience: payload types for "create" calls (no Appwrite metadata yet)
// ---------------------------------------------------------------------
export type NewUser = Pick<UserRow, "name" | "email" | "department" | "university">;
export type NewUserLink = Pick<UserLinkRow, "userId" | "platform" | "url">;
export type NewSkill = Pick<SkillRow, "name" | "category">;
export type NewUserSkill = Pick<UserSkillRow, "userId" | "skillId" | "proficiencyLevel">;
export type NewProject = Pick<
  ProjectRow,
  "ownerId" | "ownerName" | "title" | "description" | "status" | "scale"
>;
export type NewProjectMember = Pick<ProjectMemberRow, "projectId" | "userId" | "role">;
export type NewProjectSkillNeed = Pick<
  ProjectSkillNeedRow,
  "projectId" | "skillId" | "roleTitle" | "spotsOpen"
>;
export type NewApplication = Pick<ApplicationRow, "projectId" | "applicantId" | "skillId">;
