import type { ProjectStatus, WorkExperience, WorkHistoryStatus } from "@/lib/models";

export function workHistoryStatus(
  active: boolean,
  projectExists: boolean,
  projectStatus?: ProjectStatus | null,
): WorkHistoryStatus {
  if (!active || !projectExists) return "past";
  return projectStatus === "completed" ? "completed" : "current";
}

const STATUS_ORDER: Record<WorkHistoryStatus, number> = {
  current: 0,
  completed: 1,
  past: 2,
};

export function sortWorkHistory(entries: WorkExperience[]): WorkExperience[] {
  return [...entries].sort((a, b) => {
    const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (byStatus !== 0) return byStatus;
    const byStart = b.startedAt.localeCompare(a.startedAt);
    if (byStart !== 0) return byStart;
    return a.projectTitle.localeCompare(b.projectTitle);
  });
}
