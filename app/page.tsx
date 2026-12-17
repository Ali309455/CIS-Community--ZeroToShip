"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import { SkillTag, ProjectCard, RoleCard, ProjectGridSkeleton, SkillTagSkeleton } from "@/components/shared/ui";
import { useProjects } from "@/hooks/use-projects";
import { useSkills } from "@/hooks/use-skills";
import { useAuth } from "@/providers/auth-provider";

// Loaded after the headline is on screen, so the animation never delays first paint.
const TeamCanvas = dynamic(() => import("@/components/home/team-canvas").then((m) => m.TeamCanvas), { ssr: false });

const HOW_IT_WORKS = [
  { title: "Post your project", body: "Say what you're building and list the roles you still need." },
  { title: "Students apply", body: "People with those skills find your project and apply to a role." },
  { title: "Pick your team", body: "Accept who fits. The project shows on everyone's profile." },
];

/** Shown on the canvas until the directory has skills of its own. */
const SAMPLE_SKILLS = [
  "React", "Python", "UI/UX", "Figma", "Node.js", "Flutter",
  "Machine Learning", "TypeScript", "Arduino", "Video editing", "Data analysis", "Marketing",
  "Swift", "Kotlin", "Java", "C++", "Django", "Firebase",
  "Cybersecurity", "3D modelling", "Robotics", "Copywriting", "DevOps", "Game design",
];

export default function Landing() {
  const { profile } = useAuth();
  const { data: projects, isLoading } = useProjects();
  const { data: allSkills, isLoading: skillsLoading } = useSkills();
  const textRef = useRef<HTMLDivElement>(null);

  const all = projects ?? [];
  // One open role per project, so three different teams show.
  const roles = all
    .filter((p) => p.status !== "completed")
    .flatMap((p) => p.needs.filter((n) => n.spotsOpen > 0).slice(0, 1).map((need) => ({ project: p, need })))
    .slice(0, 3);
  const popular = allSkills?.slice(0, 15) ?? [];
  // Real skills first, then samples, without repeating one that differs only in case.
  const names = [...new Map([...popular.map((s) => s.name), ...SAMPLE_SKILLS].map((n) => [n.toLowerCase(), n])).values()].slice(0, 24);
  const mine = new Set(profile?.skills.map((s) => s.label.toLowerCase()));

  const post = profile ? "/new" : "/sign-up";

  return (
    <main>
      <section className="relative overflow-hidden border-b">
        <TeamCanvas skills={names} clear={textRef} />
        <div className="relative pointer-events-none max-w-[80rem] mx-auto px-4 sm:px-8 pt-12 pb-72 lg:py-28 lg:min-h-[38rem] flex items-center">
          <div ref={textRef} className="pointer-events-auto max-w-xl">
            <h1 className="text-[clamp(2.75rem,7vw,5.25rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
              Find the team that needs your skill.
            </h1>
            <p className="text-lg text-muted-text mt-6 max-w-md">
              PeerBuild lists student projects on campus and the roles they still need filled.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/browse" className="pb-btn pb-btn-signal">Browse open roles <ArrowRight size={18} className="pb-arrow" /></Link>
              <Link href={post} className="pb-btn pb-btn-line">Post a project</Link>
            </div>
          </div>
        </div>
      </section>

      {(isLoading || roles.length > 0) && (
        <section className="max-w-[80rem] mx-auto px-4 sm:px-8 py-16">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <h2 className="pb-h2">Open right now</h2>
            <Link href="/browse" className="pb-link inline-flex items-center gap-1.5">See all roles <ArrowRight size={16} className="pb-arrow" /></Link>
          </div>
          {isLoading ? (
            <ProjectGridSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {roles.map(({ project, need }) => (
                <RoleCard
                  key={need.id}
                  skill={need.skill}
                  roleTitle={need.roleTitle}
                  projectTitle={project.title}
                  description={project.description}
                  spotsOpen={need.spotsOpen}
                  href={`/projects/${project.id}`}
                  match={mine.has(need.skill.toLowerCase())}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="bg-surface border-y">
        <div className="max-w-[80rem] mx-auto px-4 sm:px-8 py-16 grid lg:grid-cols-[1fr_2fr] gap-10">
          <h2 className="pb-h1">How a team forms</h2>
          <ol>
            {HOW_IT_WORKS.map((step, i) => (
              <li key={step.title} className="flex gap-6 py-6 border-t first:border-t-0 first:pt-0">
                <span className="text-5xl font-extrabold leading-none w-10 shrink-0" style={{ color: "var(--signal)" }} aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-2xl font-extrabold">{step.title}</h3>
                  <p className="text-muted-text mt-1 max-w-md">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {(skillsLoading || popular.length > 0) && (
        <section className="max-w-[80rem] mx-auto px-4 sm:px-8 pt-16">
          <h2 className="pb-h2 mb-4">Start from what you know</h2>
          <div className="flex flex-wrap gap-2" aria-busy={skillsLoading}>
            {skillsLoading
              ? Array.from({ length: 8 }).map((_, i) => <SkillTagSkeleton key={i} />)
              : popular.map((s) => (
                  <SkillTag key={s.name} label={s.name} linkTo={`/browse?skill=${encodeURIComponent(s.name)}`} />
                ))}
          </div>
        </section>
      )}

      {all.length > 0 && (
        <section className="max-w-[80rem] mx-auto px-4 sm:px-8 pt-16">
          <h2 className="pb-h2 mb-4">What students are building</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {all.slice(0, 6).map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}

      <section className="max-w-[80rem] mx-auto px-4 sm:px-8 py-20">
        <h2 className="pb-h1 max-w-2xl">Your next teammate is already on campus.</h2>
        <div className="flex flex-wrap gap-3 mt-7">
          <Link href={post} className="pb-btn">{profile ? "Post a project" : "Create account"} <ArrowRight size={18} className="pb-arrow" /></Link>
          <Link href="/browse" className="pb-btn pb-btn-line">Browse first</Link>
        </div>
      </section>
    </main>
  );
}
