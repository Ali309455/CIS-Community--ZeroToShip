"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SkillTag, ProjectCard, RoleCard, ProjectGridSkeleton, SkillTagSkeleton, Spinner } from "@/components/shared/ui";
import { useProjects } from "@/hooks/use-projects";
import { useSkills } from "@/hooks/use-skills";
import { useAuth } from "@/providers/auth-provider";
import { sameUniversity } from "@/lib/universities";
import type { ProjectStatus } from "@/lib/models";

export default function Browse() {
  return (
    <Suspense fallback={<main className="min-h-screen"><Spinner /></main>}>
      <BrowseContent />
    </Suspense>
  );
}

const STATUSES: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "recruiting", label: "Recruiting" },
  { value: "in_progress", label: "In progress" },
  { value: "idea", label: "Idea" },
  { value: "completed", label: "Completed" },
];

const tab = "font-semibold py-1 border-b-[3px] border-transparent text-muted-text aria-pressed:border-signal aria-pressed:text-ink";

function BrowseContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const { profile } = useAuth();
  const { data: projects, isLoading } = useProjects();
  const { data: allSkills, isLoading: skillsLoading } = useSkills();

  const initialSkill = searchParams.get("skill") ?? "";
  const [view, setView] = useState<"roles" | "projects">("roles");
  const [query, setQuery] = useState("");
  const [activeSkills, setActiveSkills] = useState<string[]>(initialSkill ? [initialSkill] : []);
  const [status, setStatus] = useState<ProjectStatus | "all">("all");
  const [mineOnly, setMineOnly] = useState(false);

  const mySkills = new Set(profile?.skills.map((s) => s.label.toLowerCase()));
  const matches = (skill: string) => mySkills.has(skill.toLowerCase());
  const q = query.trim().toLowerCase();
  const has = (text: string) => text.toLowerCase().includes(q);

  const visible = (projects ?? []).filter(
    (p) => (status === "all" || p.status === status) && (!mineOnly || sameUniversity(p.university, profile?.university)),
  );
  const shownProjects = visible.filter(
    (p) =>
      (!q || has(p.title) || has(p.description) || p.skills.some(has)) &&
      (activeSkills.length === 0 || p.skills.some((s) => activeSkills.includes(s))),
  );
  const shownRoles = visible
    .filter((p) => p.status !== "completed")
    .flatMap((p) => p.needs.filter((n) => n.spotsOpen > 0).map((need) => ({ project: p, need })))
    .filter(
      ({ project, need }) =>
        (!q || has(project.title) || has(project.description) || has(need.skill) || has(need.roleTitle)) &&
        (activeSkills.length === 0 || activeSkills.includes(need.skill)),
    )
    // Roles that fit your skills come first.
    .sort((a, b) => Number(matches(b.need.skill)) - Number(matches(a.need.skill)));

  const count = view === "roles" ? shownRoles.length : shownProjects.length;
  const hasFilters = q !== "" || activeSkills.length > 0 || status !== "all" || mineOnly;

  const toggleSkill = (s: string) =>
    setActiveSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const clearFilters = () => {
    setQuery("");
    setActiveSkills([]);
    setStatus("all");
    setMineOnly(false);
    router.replace("/browse");
  };

  return (
    <main className="min-h-screen">
      <div className="pb-wrap">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <h1 className="pb-h1">{view === "roles" ? "Open roles that need your skill" : "Student projects on campus"}</h1>
          <div className="flex flex-wrap gap-x-8 gap-y-2">
            <div className="flex gap-5">
              <button type="button" className={tab} aria-pressed={view === "roles"} onClick={() => setView("roles")}>Open roles</button>
              <button type="button" className={tab} aria-pressed={view === "projects"} onClick={() => setView("projects")}>Projects</button>
            </div>
            {profile?.university && (
              <div className="flex gap-5">
                <button type="button" className={tab} aria-pressed={!mineOnly} onClick={() => setMineOnly(false)}>All universities</button>
                <button type="button" className={tab} aria-pressed={mineOnly} onClick={() => setMineOnly(true)}>My university</button>
              </div>
            )}
          </div>
        </div>

        <input
          type="search"
          aria-label="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, roles or skills"
          className="pb-control w-full px-4 h-14 text-lg mb-3"
        />
        <div className="flex flex-wrap gap-1.5 mb-3">
          {STATUSES.map(({ value, label }) => (
            <button key={value} type="button" className="pb-chip" aria-pressed={status === value} onClick={() => setStatus(value)}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 mb-6">
          {skillsLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkillTagSkeleton key={i} />)
            : allSkills?.slice(0, 15).map((s) => (
                <SkillTag key={s.name} label={s.name} active={activeSkills.includes(s.name)} onClick={() => toggleSkill(s.name)} />
              ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-sm text-muted-text">
          <p>
            {isLoading ? "Loading" : `${count} ${view === "roles" ? "open role" : "project"}${count !== 1 ? "s" : ""}`}
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="pb-link ml-4 text-ink">
                Clear filters
              </button>
            )}
          </p>
          {view === "roles" && mySkills.size > 0 && (
            <p className="flex items-center gap-2">
              <span className="w-5 h-1.5 bg-signal" /> Matches your skills
            </p>
          )}
        </div>

        {isLoading ? (
          <ProjectGridSkeleton />
        ) : count === 0 ? (
          <div className="pb-panel text-center py-16">
            <p className="pb-h2 mb-2">{view === "roles" ? "No open roles here yet." : "No projects here yet."}</p>
            <p className="text-muted-text mb-6">
              {hasFilters ? "Try removing a filter." : "Post a project and be the first."}
            </p>
            {hasFilters && <button type="button" onClick={clearFilters} className="pb-btn">Clear filters</button>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {view === "roles"
              ? shownRoles.map(({ project, need }) => (
                  <RoleCard
                    key={need.id}
                    skill={need.skill}
                    roleTitle={need.roleTitle}
                    projectTitle={project.title}
                    description={project.description}
                    spotsOpen={need.spotsOpen}
                    href={`/projects/${project.id}`}
                    match={matches(need.skill)}
                  />
                ))
              : shownProjects.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        )}
      </div>
    </main>
  );
}
