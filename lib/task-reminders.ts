import { addDays, daysBetween, isValidDateKey } from "./task-dates";
import type { TaskStatus } from "./models";

export type TaskReminderStage = "two_days" | "one_day";

export interface TaskReminderPlan {
  stage: TaskReminderStage;
  daysLeft: 1 | 2;
  dueDate: string;
}

/** The two due dates that need an email when the scheduled check runs on `today`. */
export function taskReminderWindow(today: string): { twoDays: string; oneDay: string } {
  return { twoDays: addDays(today, 2), oneDay: addDays(today, 1) };
}

/**
 * Decides whether an open, assigned task needs the 2-day or 1-day reminder today.
 * Each stage is sent once per due date, so editing the deadline re-arms both stages.
 */
export function planTaskReminder(input: {
  dueDate: string | null | undefined;
  status: TaskStatus;
  assigneeId: string | null | undefined;
  twoDaysSentFor?: string | null;
  oneDaySentFor?: string | null;
  today: string;
}): TaskReminderPlan | null {
  const dueDate = input.dueDate?.trim() ?? "";
  if (!isValidDateKey(dueDate) || !isValidDateKey(input.today)) return null;
  if (input.status === "done" || !input.assigneeId?.trim()) return null;

  const daysLeft = daysBetween(input.today, dueDate);
  if (daysLeft === 2) {
    if (input.twoDaysSentFor?.trim() === dueDate) return null;
    return { stage: "two_days", daysLeft: 2, dueDate };
  }
  if (daysLeft === 1) {
    if (input.oneDaySentFor?.trim() === dueDate) return null;
    return { stage: "one_day", daysLeft: 1, dueDate };
  }
  return null;
}
