"use client";

import { useEffect, useState } from "react";
import { ListTodo, Plus, Trash2, X } from "lucide-react";
import { ConfirmButton } from "@/components/shared/confirm";
import { SpinnerIcon } from "@/components/shared/ui";
import { useCreateTask, useDeleteTask, useUpdateTask } from "@/hooks/use-workspace";
import { formatDueLabel, getDueState } from "@/lib/task-dates";
import type { TaskStatus, TeamMember, WorkspaceTask } from "@/lib/models";

const STATUS_LABEL: Record<TaskStatus, string> = { todo: "To do", doing: "Doing", done: "Done" };
const STATUSES: TaskStatus[] = ["todo", "doing", "done"];

export interface TaskFocusRequest {
  id: string;
  nonce: number;
}

export function WorkspaceTasks({
  projectId,
  tasks,
  members,
  currentUserId,
  isOwner,
  today,
  focusRequest,
}: {
  projectId: string;
  tasks: WorkspaceTask[];
  members: TeamMember[];
  currentUserId: string;
  isOwner: boolean;
  today: string;
  focusRequest: TaskFocusRequest | null;
}) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const create = useCreateTask(projectId);
  const update = useUpdateTask(projectId);
  const remove = useDeleteTask(projectId);

  useEffect(() => {
    if (!focusRequest) return;
    const taskId = focusRequest.id;
    let highlightTimer: number | undefined;
    const frame = window.requestAnimationFrame(() => {
      const element = document.getElementById(`workspace-task-${taskId}`);
      if (!element) return;
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.focus({ preventScroll: true });
      setHighlightedId(taskId);
      highlightTimer = window.setTimeout(() => {
        setHighlightedId((current) => (current === taskId ? null : current));
      }, 2400);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      if (highlightTimer !== undefined) window.clearTimeout(highlightTimer);
    };
  }, [focusRequest]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || create.isPending) return;
    create.mutate(
      { title: trimmed, ...(dueDate ? { dueDate } : {}) },
      {
        onSuccess: () => {
          setTitle("");
          setDueDate("");
        },
      },
    );
  };

  const done = tasks.filter((task) => task.status === "done").length;
  const isUpdating = (taskId: string) => update.isPending && update.variables?.taskId === taskId;

  return (
    <section className="border bg-surface min-w-0" aria-label="Next steps">
      <header className="flex items-center justify-between gap-3 px-5 py-4 border-b">
        <div className="flex items-center gap-2">
          <ListTodo size={18} style={{ color: "var(--signal-text)" }} />
          <h2 className="text-lg font-extrabold leading-tight">Next steps</h2>
        </div>
        {tasks.length > 0 && (
          <span className="text-xs font-semibold text-muted-text shrink-0">
            {done}/{tasks.length} done
          </span>
        )}
      </header>

      <div className="px-5 py-4">
        {isOwner ? (
          <form onSubmit={add} className="mb-4 flex flex-col gap-2 sm:flex-row">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={160}
              placeholder="Add a next step..."
              aria-label="New task"
              className="pb-control flex-1 min-w-0 px-3 h-10 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Due date (optional)"
                title="Due date (optional)"
                className="pb-control h-10 min-w-0 flex-1 px-2 text-sm sm:w-[9.5rem] sm:flex-none"
              />
              <button
                type="submit"
                disabled={!title.trim() || create.isPending}
                className="pb-btn pb-btn-signal h-10 px-3 shrink-0"
              >
                {create.isPending ? <SpinnerIcon size={14} /> : <Plus size={15} />}
                <span className="hidden sm:inline">Add</span>
                <span className="sr-only sm:hidden">Add task</span>
              </button>
            </div>
          </form>
        ) : (
          <p className="text-xs text-muted-text mb-4">
            Only the project owner can add new tasks. You can update status, assignee and due date.
          </p>
        )}

        {tasks.length === 0 ? (
          <p className="text-sm text-muted-text py-2">
            {isOwner
              ? "No next steps yet. Add the first thing the team should do, with an optional due date."
              : "No next steps yet. The project owner can add them."}
          </p>
        ) : (
          <ul className="divide-y">
            {tasks.map((task) => {
              const assigneeMissing =
                task.assigneeId !== null && !members.some((member) => member.userId === task.assigneeId);
              const state = getDueState(task.dueDate, task.status, today);
              const dueLabel = formatDueLabel(task.dueDate, task.status, today);
              const dueLabelColor =
                state === "overdue"
                  ? "var(--alert)"
                  : state === "today"
                    ? "var(--signal-text)"
                    : "var(--muted-foreground)";
              const highlighted = highlightedId === task.id;
              return (
                <li
                  key={task.id}
                  id={`workspace-task-${task.id}`}
                  tabIndex={-1}
                  className={`-mx-2 rounded-sm px-2 py-3 transition-colors first:pt-0 last:pb-0 focus:outline-none ${
                    highlighted ? "bg-raise" : ""
                  }`}
                  style={highlighted ? { boxShadow: "inset 3px 0 0 var(--signal)" } : undefined}
                >
                  <div className="flex items-start gap-2">
                    <p
                      className={`flex-1 min-w-0 text-sm font-semibold break-words ${
                        task.status === "done" ? "line-through text-muted-text" : ""
                      }`}
                    >
                      {task.title}
                    </p>
                    {(task.createdBy === currentUserId || isOwner) && (
                      <ConfirmButton
                        title="Delete this task?"
                        description="It will be removed for everyone on the team."
                        action="Delete"
                        disabled={remove.isPending}
                        onConfirm={() => remove.mutate(task.id)}
                        className="shrink-0 p-1 text-muted-text hover:text-[var(--alert)]"
                      >
                        <Trash2 size={13} />
                        <span className="sr-only">Delete task</span>
                      </ConfirmButton>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <select
                      value={task.status}
                      aria-label={`Status for ${task.title}`}
                      disabled={isUpdating(task.id)}
                      onChange={(e) => update.mutate({ taskId: task.id, status: e.target.value as TaskStatus })}
                      className="pb-control h-9 px-2 text-xs font-semibold"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABEL[status]}
                        </option>
                      ))}
                    </select>
                    <select
                      value={task.assigneeId ?? ""}
                      aria-label={`Assignee for ${task.title}`}
                      disabled={isUpdating(task.id)}
                      onChange={(e) => update.mutate({ taskId: task.id, assigneeId: e.target.value })}
                      className="pb-control h-9 px-2 text-xs font-semibold min-w-0 flex-1 max-w-[13rem]"
                    >
                      <option value="">Unassigned</option>
                      {assigneeMissing && task.assigneeId && (
                        <option value={task.assigneeId}>{task.assigneeName} (former member)</option>
                      )}
                      {members.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {member.userId === currentUserId ? `${member.name} (you)` : member.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-0.5">
                      <input
                        type="date"
                        value={task.dueDate ?? ""}
                        aria-label={`Due date for ${task.title}`}
                        title="Due date"
                        disabled={isUpdating(task.id)}
                        onChange={(e) =>
                          update.mutate({ taskId: task.id, dueDate: e.target.value || null })
                        }
                        className="pb-control h-9 w-[9.5rem] px-2 text-xs font-semibold"
                      />
                      {task.dueDate && (
                        <button
                          type="button"
                          aria-label={`Clear due date for ${task.title}`}
                          title="Clear due date"
                          disabled={isUpdating(task.id)}
                          onClick={() => update.mutate({ taskId: task.id, dueDate: null })}
                          className="p-1 text-muted-text transition-colors hover:text-[var(--alert)] disabled:opacity-50"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                    {dueLabel && (
                      <span className="text-xs font-semibold shrink-0" style={{ color: dueLabelColor }}>
                        {dueLabel}
                      </span>
                    )}
                    {task.assigneeId === currentUserId && (
                      <span className="text-xs font-semibold shrink-0" style={{ color: "var(--signal-text)" }}>
                        Assigned to you
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
