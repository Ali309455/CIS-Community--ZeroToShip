"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageLoader } from "@/components/shared/brand";
import { StatusBadge } from "@/components/shared/ui";
import { WorkspaceChat } from "@/components/workspace/chat";
import { WorkspaceDeadlines } from "@/components/workspace/deadlines";
import { WorkspaceTasks, type TaskFocusRequest } from "@/components/workspace/tasks";
import { WorkspaceBriefing, WorkspaceLinks, WorkspaceTeam } from "@/components/workspace/sidebar";
import { useWorkspace } from "@/hooks/use-workspace";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api-client";
import { todayKey } from "@/lib/task-dates";

export default function WorkspacePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { profile } = useAuth();
  const { data: workspace, isLoading, isError, error, refetch } = useWorkspace(projectId);
  const [focusRequest, setFocusRequest] = useState<TaskFocusRequest | null>(null);
  const today = todayKey();

  if (isLoading) return <PageLoader label="Opening workspace" />;

  const status = error instanceof ApiError ? error.status : 0;

  if (isError && status === 403) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p className="pb-h2 mb-3">This workspace is for the team</p>
          <p className="text-muted-text mb-6">
            Only the project owner and its members can open the team workspace.
          </p>
          <Link href={`/projects/${projectId}`} className="pb-btn pb-btn-signal">
            Back to project
          </Link>
        </div>
      </main>
    );
  }

  if (isError && status === 404) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p className="pb-h2 mb-3">Workspace not found</p>
          <p className="text-muted-text mb-6">This project may have been removed, or the link is wrong.</p>
          <Link href="/dashboard" className="pb-btn pb-btn-line">
            Go to dashboard
          </Link>
        </div>
      </main>
    );
  }

  if (isError && status === 401) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p className="pb-h2 mb-3">Please sign in again</p>
          <p className="text-muted-text mb-6">Your session has expired, so the workspace couldn&apos;t be opened.</p>
          <Link href="/sign-in" className="pb-btn pb-btn-signal">
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (!workspace) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p className="pb-h2 mb-3">Couldn&apos;t open the workspace</p>
          <p className="text-muted-text mb-6">
            {error instanceof Error ? error.message : "Check your connection and try again."}
          </p>
          <button type="button" className="pb-btn pb-btn-signal" onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      </main>
    );
  }

  const { project, isOwner, myRole, note, members, tasks, links, reviews } = workspace;
  const currentUserId = profile?.id ?? "";

  const selectTask = (taskId: string) => {
    setFocusRequest((prev) => ({ id: taskId, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  return (
    <main className="min-h-screen">
      <div className="pb-wrap">
        <Link
          href={`/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 hover:underline"
        >
          <ArrowLeft size={15} className="pb-arrow pb-arrow-back" /> Back to project
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
          <div className="min-w-0">
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1"
              style={{ color: "var(--signal-text)" }}
            >
              Team workspace
            </p>
            <h1 className="pb-h1 break-words">{project.title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <StatusBadge status={project.status} />
            <span
              className="inline-flex items-center text-xs font-semibold px-2.5 py-1 border"
              style={{ borderColor: "var(--line)", color: "var(--muted-foreground)" }}
            >
              {isOwner ? "Owner" : myRole}
            </span>
          </div>
        </div>

        {project.description && (
          <p className="text-sm text-muted-text max-w-3xl leading-relaxed mb-8 line-clamp-2">
            {project.description}
          </p>
        )}

        <div className="mb-4">
          <WorkspaceDeadlines tasks={tasks} today={today} onSelectTask={selectTask} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 items-start">
          <div className="space-y-4 min-w-0">
            <WorkspaceChat projectId={projectId} currentUserId={currentUserId} isOwner={isOwner} />
            <WorkspaceTasks
              projectId={projectId}
              tasks={tasks}
              members={members}
              currentUserId={currentUserId}
              isOwner={isOwner}
              today={today}
              focusRequest={focusRequest}
            />
          </div>
          <aside className="space-y-4 min-w-0">
            <WorkspaceBriefing projectId={projectId} note={note} isOwner={isOwner} />
            <WorkspaceLinks
              projectId={projectId}
              links={links}
              currentUserId={currentUserId}
              isOwner={isOwner}
            />
            <WorkspaceTeam
              projectId={projectId}
              projectTitle={project.title}
              members={members}
              reviews={reviews}
              currentUserId={currentUserId}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
