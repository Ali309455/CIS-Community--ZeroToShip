"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, ClipboardList, TrendingUp, Users, Send } from "lucide-react";
import { ProjectCard, ProjectGridSkeleton, StatCardSkeleton, Skeleton, StaggerReveal, RevealItem } from "@/components/shared/ui";
import { useProjects } from "@/hooks/use-projects";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { useAuth } from "@/providers/auth-provider";
import type { ProjectStatus } from "@/lib/models";

const FEED_TABS = ["My University", "All Universities"] as const;
const STATUS_FILTERS: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "ALL" },
  { value: "recruiting", label: "RECRUITING NOW" },
  { value: "in_progress", label: "IN PROGRESS" },
  { value: "completed", label: "COMPLETED" },
];

export default function Dashboard() {
  const { profile, loading: authLoading } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: allProjects, isLoading: projectsLoading } = useProjects();
  const [feedTab, setFeedTab] = useState<"My University" | "All Universities">("My University");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">("all");

  const pendingReceived = stats?.pendingReceived ?? 0;

  const feedProjects = allProjects?.filter((p) => {
    const matchUni = feedTab === "All Universities" || p.university === profile?.university;
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    return matchUni && matchStatus;
  }) ?? [];

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-6xl mx-auto">

        <div className="mb-10">
          <p className="text-[11px] tracking-[0.12em] uppercase mb-2" style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}>
            Dashboard
          </p>
          {authLoading ? (
            <Skeleton className="h-9 sm:h-10 w-56" />
          ) : (
            <h1 className="text-3xl sm:text-4xl font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
              Hey, {profile?.name.split(" ")[0] ?? "there"}.
            </h1>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4 mb-10">
          {statsLoading ? (
            [0, 1, 2].map((i) => <StatCardSkeleton key={i} />)
          ) : (
            [
            { label: "Active projects", value: stats?.activeProjects ?? 0, icon: TrendingUp, color: "var(--growth)" },
            { label: "Applications sent", value: stats?.applicationsSent ?? 0, icon: Send, color: "var(--signal)" },
            { label: "Applications received", value: stats?.applicationsReceived ?? 0, icon: Users, color: "var(--alert)" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-xl p-5 flex flex-col gap-2"
              style={{ background: "#fff", border: "1px solid var(--line)" }}
            >
              <div className="flex items-center justify-between">
                <p className="text-[11px] tracking-[0.06em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.45)" }}>
                  {label}
                </p>
                <Icon size={15} style={{ color }} />
              </div>
              <p className="text-3xl font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                {value}
              </p>
            </div>
          ))
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
          <Link
            href="/new"
            className="flex items-center gap-4 rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
            style={{ background: "var(--signal)", border: "1px solid transparent" }}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: "rgba(22,33,62,0.12)" }}>
              <Plus size={20} color="var(--ink)" />
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                Post a new project
              </p>
              <p className="text-xs" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.6)" }}>
                Start recruiting teammates
              </p>
            </div>
          </Link>
          <Link
            href="/dashboard/applications"
            className="flex items-center gap-4 rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
            style={{ background: "#fff", border: "1px solid var(--line)" }}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: "rgba(22,33,62,0.06)" }}>
              <ClipboardList size={20} color="var(--ink)" />
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                Review applications
              </p>
              <p className="text-xs" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}>
                {statsLoading ? <Skeleton className="h-3 w-28 inline-block" /> : `${pendingReceived} pending to review`}
              </p>
            </div>
          </Link>
        </div>

        <div style={{ height: 1, background: "var(--line)", marginBottom: 40 }} />

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
          <div className="flex rounded-lg overflow-hidden border shrink-0" style={{ borderColor: "var(--line)" }}>
            {FEED_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setFeedTab(tab)}
                className="px-4 py-2 text-[11px] tracking-[0.06em] uppercase transition-all"
                style={{
                  fontFamily: "var(--font-mono)",
                  background: feedTab === tab ? "var(--ink)" : "#fff",
                  color: feedTab === tab ? "var(--paper)" : "rgba(22,33,62,0.5)",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setStatusFilter(value)}
                className="text-[10px] tracking-[0.08em] px-3 py-1.5 rounded-full transition-all"
                style={{
                  fontFamily: "var(--font-mono)",
                  background: statusFilter === value ? "var(--signal)" : "transparent",
                  color: statusFilter === value ? "var(--ink)" : "rgba(22,33,62,0.5)",
                  border: `1px solid ${statusFilter === value ? "var(--signal)" : "var(--line)"}`,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {projectsLoading ? (
          <ProjectGridSkeleton count={6} />
        ) : feedProjects.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl font-semibold mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
              No projects match this filter.
            </p>
            <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}>
              Try switching to All Universities or clearing the status filter.
            </p>
          </div>
        ) : (
          <StaggerReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {feedProjects.map((p) => (
                <RevealItem key={p.id}>
                  <ProjectCard project={p} />
                </RevealItem>
              ))}
            </div>
          </StaggerReveal>
        )}
      </div>
    </main>
  );
}
