"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Layers, Tag, Users, Menu, X } from "lucide-react";
import { StatusBadge, SkillTag, ProjectCard, ProjectGridSkeleton, ProjectCardSkeleton, SkillTagSkeleton, StaggerReveal, RevealItem } from "@/components/shared/ui";
import { useProjects } from "@/hooks/use-projects";
import { useSkills } from "@/hooks/use-skills";

const HOW_IT_WORKS = [
  {
    icon: Layers,
    title: "Post your project",
    body: "Describe what you're building, set a live status, and define the scale — side experiment to industry-ready.",
  },
  {
    icon: Tag,
    title: "Tag what you need",
    body: "List every open role with a skill tag and spots count. Recruitable seats are visible to everyone on campus.",
  },
  {
    icon: Users,
    title: "Get discovered",
    body: "Students searching by skill land directly on your project. No inboxes, no cold outreach — just a direct Apply.",
  },
];

function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(22,33,62,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(243,245,241,0.1)" : "none",
      }}
    >
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: "var(--signal)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink)", fontWeight: 700 }}>PB</span>
          </div>
          <span className="text-base font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--paper)" }}>
            PeerBuild
          </span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <Link href="/browse" className="text-sm font-medium transition-opacity hover:opacity-60" style={{ color: "rgba(243,245,241,0.8)" }}>
            Browse Projects
          </Link>
          <Link
            href="/sign-in"
            className="text-sm font-medium px-4 py-2 rounded-full transition-all hover:opacity-90"
            style={{ background: "var(--signal)", color: "var(--ink)" }}
          >
            Sign In
          </Link>
        </div>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} style={{ color: "var(--paper)" }}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>
      {open && (
        <div className="md:hidden px-6 py-4 flex flex-col gap-3" style={{ background: "var(--ink)", borderTop: "1px solid rgba(243,245,241,0.1)" }}>
          <Link href="/browse" className="text-sm" style={{ color: "var(--paper)" }}>Browse Projects</Link>
          <Link href="/sign-in" className="text-sm px-4 py-2 rounded-full text-center" style={{ background: "var(--signal)", color: "var(--ink)" }}>Sign In</Link>
        </div>
      )}
    </header>
  );
}

export default function Landing() {
  const { data: recruitingProjects, isLoading: recruitingLoading } = useProjects({ status: "recruiting" });
  const { data: allProjects, isLoading: allLoading } = useProjects();
  const { data: allSkills, isLoading: skillsLoading } = useSkills();

  const LIVE = recruitingProjects?.slice(0, 3) ?? [];
  const popularSkills = allSkills?.slice(0, 15) ?? [];
  const discoverProjects = allProjects?.slice(0, 6) ?? [];

  return (
    <div>
      <LandingNav />

      <section
        className="relative min-h-screen flex flex-col justify-center pt-24 pb-20 px-6 overflow-hidden"
        style={{ background: "var(--ink)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.055] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(var(--paper) 1px, transparent 1px), linear-gradient(90deg, var(--paper) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative max-w-6xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p
              className="text-[11px] tracking-[0.14em] uppercase mb-5"
              style={{ fontFamily: "var(--font-mono)", color: "var(--signal)" }}
            >
              Campus Project Directory
            </p>
            <h1
              className="text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.05] mb-6 max-w-3xl"
              style={{ fontFamily: "var(--font-display)", color: "var(--paper)" }}
            >
              Find the project that needs exactly your skill.
            </h1>
            <p className="text-lg leading-relaxed mb-10 max-w-xl" style={{ fontFamily: "var(--font-body)", color: "rgba(243,245,241,0.6)" }}>
              PeerBuild is a live directory of student side-projects. Post your team, tag what you need, and watch collaborators find you.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all hover:opacity-90 focus-visible:outline"
                style={{ background: "var(--signal)", color: "var(--ink)" }}
              >
                Create your project <ArrowRight size={16} />
              </Link>
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all hover:opacity-70 focus-visible:outline"
                style={{ border: "1px solid rgba(243,245,241,0.25)", color: "var(--paper)" }}
              >
                Browse without account
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-20"
          >
<p className="text-[10px] tracking-[0.12em] uppercase mb-4" style={{ fontFamily: "var(--font-mono)", color: "rgba(243,245,241,0.35)" }}>
                Recruiting now
              </p>
              {recruitingLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-busy="true">
                  {[0, 1, 2].map((i) => <ProjectCardSkeleton key={i} dark />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {LIVE.map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.45 + i * 0.08 }}
                    >
                      <Link
                        href={`/projects/${p.id}`}
                        className="block rounded-xl p-4 transition-all hover:-translate-y-0.5"
                        style={{ background: "rgba(243,245,241,0.06)", border: "1px solid rgba(243,245,241,0.1)" }}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--paper)" }}>
                            {p.title}
                          </h3>
                          <StatusBadge status={p.status} />
                        </div>
                        <p className="text-xs mb-3 leading-relaxed" style={{ color: "rgba(243,245,241,0.45)", fontFamily: "var(--font-body)" }}>
                          {p.description.slice(0, 90)}…
                        </p>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {p.skills.slice(0, 3).map((s) => (
                            <span key={s} className="text-[10px] tracking-[0.04em] px-2 py-0.5 rounded"
                              style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--growth)", color: "var(--growth)" }}>
                              {s.toUpperCase()}
                            </span>
                          ))}
                        </div>
                        <p className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--signal)" }}>
                          {p.spotsOpen} spot{p.spotsOpen !== 1 ? "s" : ""} open
                        </p>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
        </div>
      </section>

      <section className="py-28 px-6" style={{ background: "var(--paper)" }}>
        <div className="max-w-6xl mx-auto">
          <StaggerReveal>
            <RevealItem>
              <p className="text-[11px] tracking-[0.12em] uppercase mb-3" style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}>
                How it works
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold mb-16 max-w-lg" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                Three things, all at once.
              </h2>
            </RevealItem>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {HOW_IT_WORKS.map(({ icon: Icon, title, body }) => (
                <RevealItem key={title}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-5" style={{ background: "var(--signal)" }}>
                    <Icon size={18} color="var(--ink)" strokeWidth={2} />
                  </div>
                  <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.58)" }}>
                    {body}
                  </p>
                </RevealItem>
              ))}
            </div>
          </StaggerReveal>
        </div>
      </section>

      <section className="py-24 px-6" style={{ background: "var(--paper)", borderTop: "1px solid var(--line)" }}>
        <div className="max-w-6xl mx-auto">
          <StaggerReveal>
            <RevealItem>
              <p className="text-[11px] tracking-[0.12em] uppercase mb-3" style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}>
                Browse by skill
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold mb-3" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                Jump straight to what you know.
              </h2>
              <p className="text-sm mb-10 max-w-md" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
                Each tag filters the full directory to projects with an open spot in that skill.
              </p>
            </RevealItem>
            <RevealItem>
              <div className="flex flex-wrap gap-2.5 mb-10">
                {skillsLoading ? (
                  <div className="flex flex-wrap gap-2.5" aria-busy="true">
                    {Array.from({ length: 8 }).map((_, i) => <SkillTagSkeleton key={i} />)}
                  </div>
                ) : (
                  popularSkills.map((s) => (
                    <SkillTag key={s.name} label={s.name} linkTo={`/browse?skill=${encodeURIComponent(s.name)}`} />
                  ))
                )}
              </div>
            </RevealItem>
            <RevealItem>
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all hover:opacity-90 focus-visible:outline"
                style={{ background: "var(--signal)", color: "var(--ink)" }}
              >
                Browse all projects <ArrowRight size={16} />
              </Link>
            </RevealItem>
          </StaggerReveal>
        </div>
      </section>

      <section className="py-28 px-6" style={{ background: "var(--ink)" }}>
        <div className="max-w-6xl mx-auto">
          <StaggerReveal>
            <RevealItem>
              <p className="text-[11px] tracking-[0.12em] uppercase mb-3" style={{ fontFamily: "var(--font-mono)", color: "var(--signal)" }}>
                Live directory
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold mb-12" style={{ fontFamily: "var(--font-display)", color: "var(--paper)" }}>
                What&apos;s building right now.
              </h2>
            </RevealItem>
          </StaggerReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allLoading ? (
              <ProjectGridSkeleton count={6} dark className="sm:grid-cols-2" />
            ) : (
              discoverProjects.map((p) => (
                <ProjectCard key={p.id} project={p} dark />
              ))
            )}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold transition-all hover:opacity-90"
              style={{ background: "var(--signal)", color: "var(--ink)" }}
            >
              See all projects <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-28 px-6 text-center" style={{ background: "var(--paper)", borderTop: "1px solid var(--line)" }}>
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[11px] tracking-[0.12em] uppercase mb-4" style={{ fontFamily: "var(--font-mono)", color: "var(--signal)" }}>
              Ready to build?
            </p>
            <h2 className="text-4xl sm:text-5xl font-semibold mb-5 leading-tight" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
              Your next teammate is already on campus.
            </h2>
            <p className="text-base mb-10 leading-relaxed" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
              Post your project in under five minutes. No pitch deck required.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold transition-all hover:opacity-90"
                style={{ background: "var(--signal)", color: "var(--ink)" }}
              >
                Create account <ArrowRight size={16} />
              </Link>
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium transition-all hover:opacity-70"
                style={{ border: "1px solid var(--line)", color: "var(--ink)" }}
              >
                Browse first
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
