import { getTables, databaseId, tableIds, listIn } from "../client";
import { sendEmail } from "@/server/email";
import { taskDueReminderEmail } from "@/server/email-template";
import { todayKey } from "@/lib/task-dates";
import { planTaskReminder, taskReminderWindow, type TaskReminderStage } from "@/lib/task-reminders";
import type { ProjectRow, ProjectTaskRow, UserRow } from "@/app/types";

export interface TaskReminderSummary {
  today: string;
  twoDaysDate: string;
  oneDayDate: string;
  matched: number;
  sent: number;
  skipped: number;
  failed: number;
}

const STAGE_FIELD: Record<TaskReminderStage, "reminderTwoDaysFor" | "reminderOneDayFor"> = {
  two_days: "reminderTwoDaysFor",
  one_day: "reminderOneDayFor",
};

/**
 * Emails the assignee of every open task due in 2 days or 1 day.
 * Safe to run repeatedly: each stage is recorded against the due date it was sent for.
 */
export async function sendDueTaskReminders(options: {
  baseUrl: string;
  today?: string;
}): Promise<TaskReminderSummary> {
  const today = options.today ?? todayKey();
  const baseUrl = options.baseUrl.replace(/\/+$/, "");
  const { twoDays, oneDay } = taskReminderWindow(today);
  if (!twoDays || !oneDay) throw new Error("Enter a valid reminder date (YYYY-MM-DD)");

  const summary: TaskReminderSummary = {
    today,
    twoDaysDate: twoDays,
    oneDayDate: oneDay,
    matched: 0,
    sent: 0,
    skipped: 0,
    failed: 0,
  };

  const rows = await listIn<ProjectTaskRow>(tableIds.projectTasks, "dueDate", [twoDays, oneDay]);
  summary.matched = rows.length;

  const candidates: Array<{
    row: ProjectTaskRow;
    plan: NonNullable<ReturnType<typeof planTaskReminder>>;
    assigneeId: string;
  }> = [];

  for (const row of rows) {
    const plan = planTaskReminder({
      dueDate: row.dueDate,
      status: row.status,
      assigneeId: row.assigneeId,
      twoDaysSentFor: row.reminderTwoDaysFor,
      oneDaySentFor: row.reminderOneDayFor,
      today,
    });
    const assigneeId = row.assigneeId?.trim() ?? "";
    if (!plan || !assigneeId) {
      summary.skipped++;
      continue;
    }
    candidates.push({ row, plan, assigneeId });
  }

  if (candidates.length === 0) return summary;

  const [projectRows, userRows] = await Promise.all([
    listIn<ProjectRow>(
      tableIds.projects,
      "$id",
      [...new Set(candidates.map((candidate) => candidate.row.projectId))],
    ),
    listIn<UserRow>(
      tableIds.users,
      "$id",
      [...new Set(candidates.map((candidate) => candidate.assigneeId))],
    ),
  ]);
  const projects = new Map(projectRows.map((project) => [project.$id, project]));
  const users = new Map(userRows.map((user) => [user.$id, user]));

  for (const { row, plan, assigneeId } of candidates) {
    const project = projects.get(row.projectId);
    const user = users.get(assigneeId);
    const email = user?.email?.trim();
    if (!project || !user || !email) {
      summary.skipped++;
      continue;
    }

    const workspaceUrl = `${baseUrl}/projects/${encodeURIComponent(row.projectId)}/workspace`;
    try {
      await sendEmail({
        to: email,
        ...taskDueReminderEmail({
          name: user.name,
          taskTitle: row.title,
          projectTitle: project.title,
          dueDate: plan.dueDate,
          daysLeft: plan.daysLeft,
          link: workspaceUrl,
          base: baseUrl,
        }),
      });
      const data: Record<string, string> = {};
      data[STAGE_FIELD[plan.stage]] = plan.dueDate;
      await getTables().updateRow({
        databaseId,
        tableId: tableIds.projectTasks,
        rowId: row.$id,
        data,
      });
      summary.sent++;
    } catch (error) {
      console.error(`Task reminder email failed for task ${row.$id}:`, error);
      summary.failed++;
    }
  }

  return summary;
}
