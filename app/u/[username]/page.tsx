"use client";

import { useParams } from "next/navigation";
import { ExternalLink, Globe } from "lucide-react";
import { ProjectCard, ProjectGridSkeleton, StaggerReveal, RevealItem } from "@/components/shared/ui";
import { useUserProfile } from "@/hooks/use-profile";
import { useProjects } from "@/hooks/use-projects";


function GithubSmall() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.09.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" /></svg>; }
function LinkedinSmall() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>; }
function TwitterSmall() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" /></svg>; }

const ICON_MAP: Record<string, React.ReactNode> = {
  github: <GithubSmall />,
  linkedin: <LinkedinSmall />,
  portfolio: <Globe size={15} />,
  twitter: <TwitterSmall />,
  globe: <Globe size={15} />,
};

const PROFICIENCY_WEIGHT: Record<string, number> = {
  strong: 3,
  comfortable: 2,
  learning: 1,
};

function ProficiencyDots({ level }: { level: "strong" | "comfortable" | "learning" }) {
  const filled = PROFICIENCY_WEIGHT[level];
  return (
    <span className="inline-flex gap-0.5 ml-1.5">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: i <= filled ? "var(--growth)" : "var(--line)" }}
        />
      ))}
    </span>
  );
}

export default function UserProfile() {
  const params = useParams<{ username: string }>();
  const username = params.username ?? "";

  const { data: user, isLoading } = useUserProfile(username);
  const { data: allProjects, isLoading: projectsLoading } = useProjects();

  const userProjects = allProjects?.filter((p) =>
    user?.projectIds?.includes(p.id) || p.team.some((m) => m.userId === username)
  ) ?? [];

  const initials = user?.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() ?? "??";

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
        <div className="text-center">
          <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: "var(--signal)", borderTopColor: "transparent" }} />
          <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>Loading profile&hellip;</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
        <div className="text-center">
          <p className="text-2xl font-semibold mb-3" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
            User not found
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-14" style={{ background: "var(--paper)" }}>
      <div className="max-w-3xl mx-auto">

        <StaggerReveal>
          <RevealItem>
            <div className="flex flex-col sm:flex-row items-start gap-6 mb-12">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0"
                style={{ background: "var(--signal)", fontFamily: "var(--font-mono)", color: "var(--ink)" }}
              >
                {initials}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl font-semibold leading-tight mb-1" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                  {user.name}
                </h1>
                <p className="text-sm mb-1" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.6)" }}>
                  {user.department}
                </p>
                <p
                  className="text-[11px] tracking-[0.08em] uppercase"
                  style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}
                >
                  {user.university}
                </p>
              </div>
            </div>
          </RevealItem>

          <RevealItem>
            <section className="mb-10">
              <p className="text-[11px] tracking-[0.1em] uppercase mb-4" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}>
                Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {user.skills.map((s) => (
                  <div
                    key={s.id}
                    className="inline-flex items-center text-[11px] tracking-[0.04em] px-3 py-1.5 rounded-full"
                    style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--growth)", color: "var(--growth)" }}
                  >
                    {s.label.toUpperCase()}
                    {s.proficiency && <ProficiencyDots level={s.proficiency} />}
                  </div>
                ))}
              </div>
            </section>
          </RevealItem>

          <RevealItem>
            <section className="mb-12">
              <p className="text-[11px] tracking-[0.1em] uppercase mb-4" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}>
                Links
              </p>
              <div className="flex flex-wrap gap-3">
                {user.links.map((l) => (
                  <a
                    key={l.platform}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-70 focus-visible:outline"
                    style={{ border: "1px solid var(--line)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                  >
                    {ICON_MAP[l.icon.toLowerCase()] ?? <ExternalLink size={14} />}
                    {l.platform}
                    <ExternalLink size={11} style={{ opacity: 0.4 }} />
                  </a>
                ))}
              </div>
            </section>
          </RevealItem>

          <RevealItem>
            <div style={{ height: 1, background: "var(--line)", marginBottom: 40 }} />
            <section>
              <p className="text-[11px] tracking-[0.1em] uppercase mb-6" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}>
                Projects &mdash; {userProjects.length}
              </p>
              {projectsLoading ? (
                <ProjectGridSkeleton count={2} />
              ) : userProjects.length === 0 ? (
                <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}>
                  No projects yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {userProjects.map((p) => (
                    <ProjectCard key={p.id} project={p} />
                  ))}
                </div>
              )}
            </section>
          </RevealItem>
        </StaggerReveal>
      </div>
    </main>
  );
}
