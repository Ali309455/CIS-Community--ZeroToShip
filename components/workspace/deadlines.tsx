"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import {
  WEEKDAY_LABELS,
  daysBetween,
  formatLongDate,
  formatMonthTitle,
  formatShortDate,
  getDueState,
  monthGrid,
  parseDateKey,
  shiftMonth,
  type CalendarDay,
  type DueState,
} from "@/lib/task-dates";
import type { TaskStatus, WorkspaceTask } from "@/lib/models";

const STATUS_LABEL: Record<TaskStatus, string> = { todo: "To do", doing: "Doing", done: "Done" };
const STATUS_ORDER: Record<TaskStatus, number> = { doing: 0, todo: 1, done: 2 };

function compareTasks(a: WorkspaceTask, b: WorkspaceTask): number {
  return (
    STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
    a.createdAt.localeCompare(b.createdAt) ||
    a.title.localeCompare(b.title)
  );
}

function dueColor(state: DueState): string {
  if (state === "overdue") return "var(--alert)";
  if (state === "today") return "var(--signal-text)";
  if (state === "done") return "var(--muted-foreground)";
  return "var(--line-strong)";
}

function chipBackground(state: DueState): string {
  if (state === "overdue") return "color-mix(in srgb, var(--alert) 10%, transparent)";
  if (state === "today") return "color-mix(in srgb, var(--signal) 14%, transparent)";
  if (state === "done") return "transparent";
  return "var(--raise)";
}

function dotColor(state: DueState): string {
  if (state === "overdue") return "var(--alert)";
  if (state === "today") return "var(--signal)";
  if (state === "done") return "var(--muted-foreground)";
  return "var(--ink)";
}

function TaskLine({
  task,
  today,
  onSelectTask,
  showStatus = false,
}: {
  task: WorkspaceTask;
  today: string;
  onSelectTask: (taskId: string) => void;
  showStatus?: boolean;
}) {
  const state = getDueState(task.dueDate, task.status, today);
  const done = task.status === "done";
  return (
    <button
      type="button"
      onClick={() => onSelectTask(task.id)}
      className="flex w-full items-start justify-between gap-3 border border-line bg-surface px-3 py-2 text-left transition-colors hover:border-line-strong hover:bg-raise"
    >
      <span className="min-w-0">
        <span className={`block break-words text-sm font-semibold ${done ? "line-through text-muted-text" : ""}`}>
          {task.title}
        </span>
        <span className="mt-0.5 block truncate text-[11px] text-muted-text">
          {showStatus ? `${STATUS_LABEL[task.status]} · ` : ""}
          {task.assigneeName || "Unassigned"}
        </span>
      </span>
      {task.dueDate && (
        <span className="shrink-0 text-[11px] font-bold" style={{ color: dueColor(state) }}>
          {state === "today" ? "Today" : formatShortDate(task.dueDate, today)}
        </span>
      )}
    </button>
  );
}

export function WorkspaceDeadlines({
  tasks,
  today,
  onSelectTask,
}: {
  tasks: WorkspaceTask[];
  today: string;
  onSelectTask: (taskId: string) => void;
}) {
  const initialDate = parseDateKey(today) ?? new Date();
  const [viewDate, setViewDate] = useState(() => ({
    year: initialDate.getFullYear(),
    monthIndex: initialDate.getMonth(),
  }));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const cells = monthGrid(viewDate.year, viewDate.monthIndex, today);

  const tasksByDate = new Map<string, WorkspaceTask[]>();
  for (const task of tasks) {
    if (!task.dueDate || getDueState(task.dueDate, task.status, today) === "none") continue;
    const list = tasksByDate.get(task.dueDate);
    if (list) list.push(task);
    else tasksByDate.set(task.dueDate, [task]);
  }
  for (const list of tasksByDate.values()) list.sort(compareTasks);

  const openDated = tasks
    .filter(
      (task): task is WorkspaceTask & { dueDate: string } =>
        Boolean(task.dueDate) &&
        task.status !== "done" &&
        getDueState(task.dueDate, task.status, today) !== "none",
    )
    .map((task) => ({ task, diff: daysBetween(today, task.dueDate) }))
    .sort(
      (a, b) =>
        a.task.dueDate.localeCompare(b.task.dueDate) ||
        a.task.createdAt.localeCompare(b.task.createdAt) ||
        a.task.title.localeCompare(b.task.title),
    );

  const groups = [
    { key: "overdue", label: "Overdue", items: openDated.filter((item) => item.diff < 0) },
    { key: "today", label: "Today", items: openDated.filter((item) => item.diff === 0) },
    { key: "next7", label: "Next 7 days", items: openDated.filter((item) => item.diff > 0 && item.diff <= 7) },
    { key: "later", label: "Later", items: openDated.filter((item) => item.diff > 7) },
  ].filter((group) => group.items.length > 0);

  const overdueCount = openDated.filter((item) => item.diff < 0).length;
  const unscheduledCount = tasks.filter(
    (task) => task.status !== "done" && getDueState(task.dueDate, task.status, today) === "none",
  ).length;
  const selectedTasks = selectedDate ? tasksByDate.get(selectedDate) ?? [] : [];

  const goMonth = (delta: number) => {
    setSelectedDate(null);
    setViewDate((prev) => shiftMonth(prev.year, prev.monthIndex, delta));
  };

  const goToday = () => {
    const base = parseDateKey(today) ?? new Date();
    setViewDate({ year: base.getFullYear(), monthIndex: base.getMonth() });
    setSelectedDate(null);
  };

  const selectDay = (day: CalendarDay) => {
    setSelectedDate((prev) => (prev === day.date ? null : day.date));
    if (!day.inMonth) {
      const parsed = parseDateKey(day.date);
      if (parsed) setViewDate({ year: parsed.getFullYear(), monthIndex: parsed.getMonth() });
    }
  };

  return (
    <section className="border bg-surface min-w-0" aria-label="Deadline calendar">
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b">
        <div className="flex items-center gap-2">
          <CalendarDays size={18} style={{ color: "var(--signal-text)" }} />
          <h2 className="text-lg font-extrabold leading-tight">Deadline calendar</h2>
        </div>
        {openDated.length > 0 && (
          <p className="text-xs font-semibold text-muted-text">
            {overdueCount > 0 && (
              <>
                <span style={{ color: "var(--alert)" }}>{overdueCount} overdue</span>
                {" · "}
              </>
            )}
            {openDated.length} open {openDated.length === 1 ? "deadline" : "deadlines"}
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.75fr)_minmax(17rem,1fr)]">
        <div className="min-w-0 p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold" aria-live="polite">
              {formatMonthTitle(viewDate.year, viewDate.monthIndex)}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => goMonth(-1)}
                className="inline-flex h-8 w-8 items-center justify-center border border-line transition-colors hover:bg-raise"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={goToday}
                className="h-8 border border-line px-2.5 text-xs font-bold transition-colors hover:bg-raise"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => goMonth(1)}
                className="inline-flex h-8 w-8 items-center justify-center border border-line transition-colors hover:bg-raise"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="border border-line">
            <div className="grid grid-cols-7 border-b border-line bg-raise">
              {WEEKDAY_LABELS.map((label) => (
                <div
                  key={label}
                  className="px-1 py-2 text-center text-[10px] font-bold uppercase tracking-wider text-muted-text sm:text-[11px]"
                >
                  {label}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((day) => {
                const dayTasks = tasksByDate.get(day.date) ?? [];
                const selected = selectedDate === day.date;
                const taskCountLabel = `${dayTasks.length} ${dayTasks.length === 1 ? "task" : "tasks"} due`;
                return (
                  <div
                    key={day.date}
                    className={`relative border-b border-r border-line [&:nth-child(7n)]:border-r-0 [&:nth-child(n+36)]:border-b-0 ${
                      selected ? "z-[1] ring-2 ring-inset ring-signal" : ""
                    }`}
                  >
                    <button
                      type="button"
                      aria-label={`${formatLongDate(day.date)}, ${taskCountLabel}`}
                      aria-pressed={selected}
                      onClick={() => selectDay(day)}
                      className="absolute inset-0 z-0 cursor-pointer transition-colors hover:bg-raise focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal"
                    />
                    <div className="pointer-events-none relative z-10 flex min-h-[4.75rem] flex-col gap-1 p-1.5 sm:min-h-[5.75rem] sm:p-2">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          day.inMonth ? "" : "text-muted-text"
                        }`}
                        style={
                          day.isToday
                            ? { background: "var(--signal)", color: "var(--on-signal)" }
                            : undefined
                        }
                      >
                        {day.day}
                      </span>

                      <div className="hidden min-w-0 flex-col gap-1 sm:flex">
                        {dayTasks.slice(0, 2).map((task) => {
                          const state = getDueState(task.dueDate, task.status, today);
                          const done = task.status === "done";
                          return (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => onSelectTask(task.id)}
                              title={`${task.title} — ${STATUS_LABEL[task.status]}`}
                              aria-label={`Open task: ${task.title}`}
                              className={`pointer-events-auto w-full truncate border border-l-[3px] border-line px-1.5 py-0.5 text-left text-[11px] font-semibold leading-tight transition-colors hover:brightness-95 ${
                                done ? "text-muted-text line-through" : ""
                              }`}
                              style={{
                                borderLeftColor: dueColor(state),
                                background: chipBackground(state),
                              }}
                            >
                              {task.title}
                            </button>
                          );
                        })}
                        {dayTasks.length > 2 && (
                          <span className="px-1 text-[10px] font-semibold text-muted-text">
                            +{dayTasks.length - 2} more
                          </span>
                        )}
                      </div>

                      {dayTasks.length > 0 && (
                        <div className="mt-auto flex flex-wrap items-center gap-1 sm:hidden">
                          {dayTasks.slice(0, 3).map((task) => (
                            <span
                              key={task.id}
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                background: dotColor(getDueState(task.dueDate, task.status, today)),
                              }}
                            />
                          ))}
                          {dayTasks.length > 3 && (
                            <span className="text-[9px] font-bold text-muted-text">
                              +{dayTasks.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col border-t border-line lg:border-l lg:border-t-0">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <Clock size={15} className="shrink-0 text-muted-text" />
              <h3 className="truncate text-sm font-extrabold">
                {selectedDate ? formatLongDate(selectedDate) : "Upcoming deadlines"}
              </h3>
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="shrink-0 text-xs font-bold hover:underline"
                style={{ color: "var(--signal-text)" }}
              >
                View upcoming
              </button>
            )}
          </div>

          <div className="max-h-[28rem] overflow-y-auto px-4 py-4">
            {selectedDate ? (
              selectedTasks.length > 0 ? (
                <div className="space-y-2">
                  {selectedTasks.map((task) => (
                    <TaskLine key={task.id} task={task} today={today} onSelectTask={onSelectTask} showStatus />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-text">Nothing is due on this day.</p>
              )
            ) : groups.length > 0 ? (
              <div className="space-y-4">
                {groups.map((group) => (
                  <div key={group.key}>
                    <h4
                      className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider"
                      style={{
                        color:
                          group.key === "overdue"
                            ? "var(--alert)"
                            : group.key === "today"
                              ? "var(--signal-text)"
                              : "var(--muted-foreground)",
                      }}
                    >
                      {group.label}
                      <span className="font-semibold normal-case tracking-normal text-muted-text">
                        {group.items.length}
                      </span>
                    </h4>
                    <div className="space-y-2">
                      {group.items.map(({ task }) => (
                        <TaskLine key={task.id} task={task} today={today} onSelectTask={onSelectTask} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-text">
                No upcoming deadlines. Add a due date to an open next step and it will show up here.
              </p>
            )}

            {unscheduledCount > 0 && !selectedDate && (
              <p className="mt-4 border-t border-line pt-3 text-[11px] text-muted-text">
                {unscheduledCount} open {unscheduledCount === 1 ? "next step has" : "next steps have"} no due date.
              </p>
            )}
          </div>

          <p className="mt-auto px-4 pb-3 text-[11px] text-muted-text">
            Click a task to jump to it in Next steps.
          </p>
        </div>
      </div>
    </section>
  );
}
