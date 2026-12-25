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
  /** Profile photo. Only sent with a single project, never in lists. */
  avatar?: string;
}

export interface ChatPeer {
  id: string;
  name: string;
  avatar?: string;
  initials: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface ConversationSummary {
  peer: ChatPeer;
  lastMessage: {
    body: string;
    senderId: string;
    createdAt: string;
  };
  unreadCount: number;
  updatedAt: string;
}

export interface ConversationThread {
  peer: ChatPeer;
  messages: DirectMessage[];
}

export interface MessagesInbox {
  conversations: ConversationSummary[];
  unreadCount: number;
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

export type WorkHistoryStatus = "current" | "completed" | "past";

export interface WorkExperience {
  id: string;
  projectId: string;
  projectTitle: string;
  role: string;
  ownerId: string;
  ownerName: string;
  startedAt: string;
  endedAt: string | null;
  status: WorkHistoryStatus;
  projectExists: boolean;
}

export interface Review {
  id: string;
  projectId: string;
  projectTitle: string;
  reviewerId: string;
  reviewerName: string;
  reviewerRole: string;
  reviewerAvatar?: string;
  revieweeId: string;
  revieweeName: string;
  body: string;
  skills: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  username: string;
  name: string;
  email: string;
  department: string;
  university: string;
  /** Profile photo as a data URL, or empty. */
  avatar: string;
  emailVerified: boolean;
  skills: SkillDisplay[];
  links: UserLink[];
  projectIds: string[];
  experience: WorkExperience[];
  reviews: Review[];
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

export type NotificationType =
  | "application_received"
  | "application_accepted"
  | "application_rejected"
  | "member_added"
  | "member_removed"
  | "task_assigned"
  | "direct_message"
  | "review_received";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationSummary {
  notifications: Notification[];
  unreadCount: number;
}

export type TaskStatus = "todo" | "doing" | "done";

export interface WorkspaceMessage {
  id: string;
  projectId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  body: string;
  createdAt: string;
}

export interface WorkspaceTask {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  assigneeId: string | null;
  assigneeName: string;
  createdBy: string;
  createdByName: string;
  /** Deadline as YYYY-MM-DD, or null when the task has no due date. */
  dueDate: string | null;
  createdAt: string;
}

export interface WorkspaceLink {
  id: string;
  projectId: string;
  label: string;
  url: string;
  addedBy: string;
  addedByName: string;
  createdAt: string;
}

export interface WorkspaceHeader {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  ownerName: string;
}

export interface Workspace {
  project: WorkspaceHeader;
  isOwner: boolean;
  myRole: string;
  note: string;
  members: TeamMember[];
  tasks: WorkspaceTask[];
  links: WorkspaceLink[];
  reviews: Review[];
}

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; bg: string; fg: string }
> = {
  idea:        { label: "Idea",        bg: "var(--raise)", fg: "var(--ink)" },
  in_progress: { label: "In progress", bg: "var(--raise)", fg: "var(--ink)" },
  recruiting:  { label: "Recruiting",  bg: "var(--tint)", fg: "var(--signal-text)" },
  completed:   { label: "Completed",   bg: "color-mix(in srgb, var(--growth) 16%, transparent)", fg: "var(--growth)" },
};
