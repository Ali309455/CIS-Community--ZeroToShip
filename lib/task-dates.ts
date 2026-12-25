import type { TaskStatus } from "@/lib/models";

export type DueState = "none" | "done" | "overdue" | "today" | "upcoming";

export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Formats a Date using its local calendar year, month and day as YYYY-MM-DD. */
export function dateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayKey(now: Date = new Date()): string {
  return dateKey(now);
}

/** Parses YYYY-MM-DD as a local civil date. Returns null for malformed or impossible dates. */
export function parseDateKey(value: string): Date | null {
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

export function isValidDateKey(value: string): boolean {
  return parseDateKey(value) !== null;
}

function utcDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

/** Whole civil days from `fromKey` to `toKey` (positive when `toKey` is later). */
export function daysBetween(fromKey: string, toKey: string): number {
  const from = parseDateKey(fromKey);
  const to = parseDateKey(toKey);
  if (!from || !to) return 0;
  return utcDayNumber(to) - utcDayNumber(from);
}

export function addDays(key: string, days: number): string {
  const date = parseDateKey(key);
  if (!date) return "";
  return dateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

export function getDueState(
  dueDate: string | null | undefined,
  status: TaskStatus,
  today: string = todayKey(),
): DueState {
  if (!dueDate || !isValidDateKey(dueDate)) return "none";
  if (status === "done") return "done";
  const diff = daysBetween(today, dueDate);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  return "upcoming";
}

/** "24 Dec", or "24 Dec 2025" when the due year differs from `today`'s year. */
export function formatShortDate(key: string, today: string): string {
  const date = parseDateKey(key);
  if (!date) return "";
  const year = today.slice(0, 4) !== key.slice(0, 4) ? ` ${date.getFullYear()}` : "";
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()].slice(0, 3)}${year}`;
}

/** "24 Dec 2026". */
export function formatLongDate(key: string): string {
  const date = parseDateKey(key);
  if (!date) return "";
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDueLabel(
  dueDate: string | null | undefined,
  status: TaskStatus,
  today: string = todayKey(),
): string {
  const state = getDueState(dueDate, status, today);
  if (state === "none" || !dueDate) return "";
  if (state === "done") return `Done · ${formatShortDate(dueDate, today)}`;
  if (state === "overdue") return `Overdue · ${formatShortDate(dueDate, today)}`;
  if (state === "today") return "Due today";
  if (daysBetween(today, dueDate) === 1) return "Due tomorrow";
  return `Due ${formatShortDate(dueDate, today)}`;
}

export function formatMonthTitle(year: number, monthIndex: number): string {
  return `${MONTH_NAMES[((monthIndex % 12) + 12) % 12]} ${year}`;
}

export function shiftMonth(year: number, monthIndex: number, delta: number): { year: number; monthIndex: number } {
  const date = new Date(year, monthIndex + delta, 1);
  return { year: date.getFullYear(), monthIndex: date.getMonth() };
}

export interface CalendarDay {
  date: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}

/** Six Monday-first weeks covering the given month, including leading/trailing days. */
export function monthGrid(year: number, monthIndex: number, today?: string): CalendarDay[] {
  const first = new Date(year, monthIndex, 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const cells: CalendarDay[] = [];
  for (let index = 0; index < 42; index++) {
    const date = new Date(year, monthIndex, 1 - mondayOffset + index);
    const key = dateKey(date);
    cells.push({
      date: key,
      day: date.getDate(),
      inMonth: date.getMonth() === monthIndex,
      isToday: today !== undefined && key === today,
    });
  }
  return cells;
}
