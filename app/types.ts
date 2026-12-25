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
  /** Cropped profile photo as a data URL. Empty until one is set. */
  avatar?: string | null;
  /** The email address that has been confirmed. Equal to `email` once verified. */
  verifiedEmail?: string | null;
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
  /** Team-only briefing shown at the top of the workspace. */
  workspaceNote?: string | null;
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
  needId: string | null; // FK -> projectSkillNeeds.$id
  note: string | null;
  status: ApplicationStatus;
  // appliedAt: use $createdAt instead of a separate field
}

// ---------------------------------------------------------------------
// projectMessages  (team-only workspace chat)
// ---------------------------------------------------------------------
export interface ProjectMessageRow extends Models.Row {
  projectId: string; // FK -> projects.$id
  authorId: string; // FK -> users.$id
  body: string;
}

// ---------------------------------------------------------------------
// projectTasks  (team-only next steps)
// ---------------------------------------------------------------------
export type TaskStatus = "todo" | "doing" | "done";

export interface ProjectTaskRow extends Models.Row {
  projectId: string; // FK -> projects.$id
  title: string;
  status: TaskStatus;
  assigneeId?: string | null; // FK -> users.$id, empty when unassigned
  createdBy: string; // FK -> users.$id
  dueDate?: string | null; // YYYY-MM-DD, empty when no deadline
  reminderTwoDaysFor?: string | null; // due date the 2-day email was sent for
  reminderOneDayFor?: string | null; // due date the 1-day email was sent for
}

// ---------------------------------------------------------------------
// projectLinks  (shared resources in the workspace)
// ---------------------------------------------------------------------
export interface ProjectLinkRow extends Models.Row {
  projectId: string; // FK -> projects.$id
  label: string;
  url: string;
  addedBy: string; // FK -> users.$id
}

// ---------------------------------------------------------------------
// workHistory  (durable project history, kept after leaving/deletion)
// ---------------------------------------------------------------------
export interface WorkHistoryRow extends Models.Row {
  userId: string; // FK -> users.$id
  projectId: string; // original projects.$id; kept after the project is deleted
  projectTitle: string; // snapshot of the title
  role: string; // "Owner" or the member role
  ownerId: string; // FK -> users.$id
  ownerName: string; // snapshot of the owner's name
  startedAt: string; // ISO timestamp
  endedAt?: string | null; // ISO timestamp, empty while active
  active: boolean;
}

// ---------------------------------------------------------------------
// reviews  (teammate/owner endorsements, kept forever)
// ---------------------------------------------------------------------
export interface ReviewRow extends Models.Row {
  projectId: string; // FK -> projects.$id
  reviewerId: string; // FK -> users.$id
  revieweeId: string; // FK -> users.$id
  reviewerRole: string; // role when the review was written
  body: string;
  skills: string; // JSON array of skill names
}

// ---------------------------------------------------------------------
// directConversations  (1:1 DM thread between two teammates)
// ---------------------------------------------------------------------
export interface DirectConversationRow extends Models.Row {
  userA: string; // FK -> users.$id (lexicographically smaller ID)
  userB: string; // FK -> users.$id
  lastMessageAt: string; // ISO timestamp, sortable as text
  lastMessagePreview: string;
  lastSenderId: string; // FK -> users.$id
}

// ---------------------------------------------------------------------
// directMessages  (messages inside a DM conversation)
// ---------------------------------------------------------------------
export interface DirectMessageRow extends Models.Row {
  conversationId: string; // FK -> directConversations.$id
  senderId: string; // FK -> users.$id
  recipientId: string; // FK -> users.$id
  body: string;
  read: boolean;
}

// ---------------------------------------------------------------------
// notifications  (in-app inbox per user)
// ---------------------------------------------------------------------
export type NotificationType =
  | "application_received"
  | "application_accepted"
  | "application_rejected"
  | "member_added"
  | "member_removed"
  | "task_assigned"
  | "direct_message"
  | "review_received";

export interface NotificationRow extends Models.Row {
  userId: string; // FK -> users.$id (recipient)
  type: NotificationType;
  title: string;
  body: string;
  href?: string | null;
  read: boolean;
}
