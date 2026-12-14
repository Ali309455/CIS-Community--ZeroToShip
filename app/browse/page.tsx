"use client";

import { Suspense, useState, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SkillTag, ProjectCard, ProjectGridSkeleton, SkillTagSkeleton, Spinner, StaggerReveal, RevealItem } from "@/components/shared/ui";
import { useProjects } from "@/hooks/use-projects";
import { useSkills } from "@/hooks/use-skills";
import { useAuth } from "@/providers/auth-provider";
import type { ProjectStatus } from "@/lib/models";

export default function Browse() {
  return (
    <Suspense fallback={<main className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}><Spinner label="Loading&hellip;" /></main>}>
      <BrowseContent />
    </Suspense>
  );
}

const STATUSES: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "ALL" },
  { value: "recruiting", label: "RECRUITING" },
  { value: "in_progress", label: "IN PROGRESS" },
  { value: "idea", label: "IDEA" },
  { value: "completed", label: "COMPLETED" },
];

function BrowseContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const { profile } = useAuth();
  const { data: allProjects, isLoading: projectsLoading } = useProjects();
  const { data: allSkills, isLoading: skillsLoading } = useSkills();

  const POPULAR_SKILLS = allSkills?.slice(0, 15) ?? [];

  const initialSkill = searchParams.get("skill") ?? "";
  const [query, setQuery] = useState("");
  const [activeSkills, setActiveSkills] = useState<Set<string>>(
    initialSkill ? new Set([initialSkill]) : new Set()
  );
  const [activeStatus, setActiveStatus] = useState<ProjectStatus | "all">("all");
  const [university, setUniversity] = useState<"all" | "mine">("all");

  const toggleSkill = (s: string) => {
    setActiveSkills((prev) => {
      const next = new Set(prev);
      if (next.has(s)) { next.delete(s); } else { next.add(s); }
      return next;
    });
  };

  const clearFilters = () => {
    setQuery("");
    setActiveSkills(new Set());
    setActiveStatus("all");
    setUniversity("all");
    router.replace("/browse");
  };

  const filtered = useMemo(() => {
    if (!allProjects) return [];
    return allProjects.filter((p) => {
      const matchQuery = query === "" || p.title.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase());
      const matchSkills = activeSkills.size === 0 || p.skills.some((s) => activeSkills.has(s));
      const matchStatus = activeStatus === "all" || p.status === activeStatus;
      const matchUni = university === "all" || p.university === profile?.university;
      return matchQuery && matchSkills && matchStatus && matchUni;
    });
  }, [query, activeSkills, activeStatus, university, allProjects, profile?.university]);

  const hasFilters = query !== "" || activeSkills.size > 0 || activeStatus !== "all" || university !== "all";

  return (
    <main className="min-h-screen" style={{ background: "var(--paper)" }}>
      <div
        className="sticky top-14 z-40 px-6 py-4 border-b"
        style={{ background: "rgba(243,245,241,0.95)", backdropFilter: "blur(12px)", borderColor: "var(--line)" }}
      >
        <div className="max-w-6xl mx-auto space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(22,33,62,0.4)" }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects…"
                className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border outline-none focus:ring-2 transition-all"
                style={{ fontFamily: "var(--font-body)", background: "#fff", borderColor: "var(--line)", color: "var(--ink)" }}
              />
            </div>
            <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: "var(--line)" }}>
              {(profile?.university ? (["all", "mine"] as const) : (["all"] as const)).map((u) => (
                <button
                  key={u}
                  onClick={() => setUniversity(u)}
                  className="px-4 py-2 text-[11px] tracking-[0.06em] uppercase transition-all"
                  style={{
                    fontFamily: "var(--font-mono)",
                    background: university === u ? "var(--signal)" : "#fff",
                    color: university === u ? "var(--ink)" : "rgba(22,33,62,0.5)",
                  }}
                >
                  {u === "all" ? "All Universities" : "My University"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <SlidersHorizontal size={14} className="self-center mr-1" style={{ color: "rgba(22,33,62,0.4)" }} />
            {STATUSES.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setActiveStatus(value)}
                className="text-[10px] tracking-[0.08em] px-3 py-1 rounded-full transition-all"
                style={{
                  fontFamily: "var(--font-mono)",
                  background: activeStatus === value ? "var(--ink)" : "transparent",
                  color: activeStatus === value ? "var(--paper)" : "rgba(22,33,62,0.5)",
                  border: `1px solid ${activeStatus === value ? "var(--ink)" : "var(--line)"}`,
                }}
              >
                {label}
              </button>
            ))}
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-[10px] tracking-[0.06em] uppercase px-3 py-1 rounded-full transition-all hover:opacity-70"
                style={{ fontFamily: "var(--font-mono)", color: "var(--alert)", border: "1px solid var(--alert)" }}
              >
                <X size={10} /> Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {skillsLoading ? (
              <div className="flex flex-wrap gap-2" aria-busy="true">
                {Array.from({ length: 8 }).map((_, i) => <SkillTagSkeleton key={i} />)}
              </div>
            ) : (
              POPULAR_SKILLS.map((s) => (
                <SkillTag key={s.name} label={s.name} active={activeSkills.has(s.name)} onClick={() => toggleSkill(s.name)} />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
              Project Directory
            </h1>
            <p className="text-sm mt-1" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.45)", fontSize: 11 }}>
              {projectsLoading ? "LOADING PROJECTS&hellip;" : `${filtered.length} PROJECT${filtered.length !== 1 ? "S" : ""}`}
            </p>
          </div>
          {activeSkills.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>Filtering by:</span>
              {Array.from(activeSkills).map((s) => (
                <span key={s} className="text-[10px] tracking-[0.04em] px-2 py-0.5 rounded" style={{ fontFamily: "var(--font-mono)", background: "var(--signal)", color: "var(--ink)" }}>
                  {s.toUpperCase()}
                </span>
              ))}
            </div>
          )}
        </div>

        {projectsLoading ? (
          <ProjectGridSkeleton count={6} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-2xl mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
              No projects match these filters.
            </p>
            <p className="text-sm mb-6" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
              Try clearing some filters to see more results.
            </p>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90"
              style={{ background: "var(--signal)", color: "var(--ink)" }}
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <StaggerReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p) => (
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
