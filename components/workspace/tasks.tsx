"use client";

import { useState } from "react";
import { ListTodo, Plus, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/shared/confirm";
import { SpinnerIcon } from "@/components/shared/ui";
import { useCreateTask, useDeleteTask, useUpdateTask } from "@/hooks/use-workspace";
import type { TaskStatus, TeamMember, WorkspaceTask } from "@/lib/models";

const STATUS_LABEL: Record<TaskStatus, string> = { todo: "To do", doing: "Doing", done: "Done" };
const STATUSES: TaskStatus[] = ["todo", "doing", "done"];

export function WorkspaceTasks({
  projectId,
  tasks,
  members,
  currentUserId,
  isOwner,
}: {
  projectId: string;
  tasks: WorkspaceTask[];
  members: TeamMember[];
  currentUserId: string;
  isOwner: boolean;
}) {
  const [title, setTitle] = useState("");
  const create = useCreateTask(projectId);
  const update = useUpdateTask(projectId);
  const remove = useDeleteTask(projectId);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || create.isPending) return;
    create.mutate({ title: trimmed }, { onSuccess: () => setTitle("") });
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
          <form onSubmit={add} className="flex gap-2 mb-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={160}
              placeholder="Add a next step..."
              aria-label="New task"
              className="pb-control flex-1 min-w-0 px-3 h-10 text-sm"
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
          </form>
        ) : (
          <p className="text-xs text-muted-text mb-4">
            Only the project owner can add new tasks. You can update status and assignee.
          </p>
        )}

        {tasks.length === 0 ? (
          <p className="text-sm text-muted-text py-2">
            {isOwner
              ? "No next steps yet. Add the first thing the team should do."
              : "No next steps yet. The project owner can add them."}
          </p>
        ) : (
          <ul className="divide-y">
            {tasks.map((task) => {
              const assigneeMissing =
                task.assigneeId !== null && !members.some((member) => member.userId === task.assigneeId);
              return (
                <li key={task.id} className="py-3 first:pt-0 last:pb-0">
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
