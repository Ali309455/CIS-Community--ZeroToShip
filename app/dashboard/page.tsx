"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ProjectCard, ProjectGridSkeleton, Skeleton, SpinnerIcon } from "@/components/shared/ui";
import { useProjects } from "@/hooks/use-projects";
import { useAcceptApplication, useReceivedApplications, useRejectApplication, useSentApplications } from "@/hooks/use-applications";
import { useAuth } from "@/providers/auth-provider";
import { matchProjectsBySkills } from "@/lib/skill-match";

export default function Dashboard() {
  const { profile } = useAuth();
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const { data: received, isLoading: receivedLoading } = useReceivedApplications();
  const { data: sent } = useSentApplications();
  const accept = useAcceptApplication();
  const reject = useRejectApplication();

  const waiting = received?.filter((a) => a.status === "pending") ?? [];
  const mine = projects?.filter((p) => p.owner === profile?.id || p.team.some((m) => m.userId === profile?.id)) ?? [];
  const mySkills = profile?.skills.map((s) => s.label) ?? [];
  const recommended = matchProjectsBySkills(projects ?? [], mySkills, mine.map((p) => p.id)).slice(0, 6);
  const busy = accept.isPending || reject.isPending;
  const onError = (error: Error) => toast.error(error.message);

  const firstName = profile?.name.split(" ")[0] ?? "there";
  const headline = receivedLoading
    ? `Hi ${firstName}`
    : waiting.length === 0
      ? `Hi ${firstName}, you're all caught up`
      : `Hi ${firstName}, ${waiting.length} ${waiting.length === 1 ? "person wants" : "people want"} to join`;

  return (
    <main className="min-h-screen">
      <div className="pb-wrap">
        <h1 className="pb-h1 mb-6">{headline}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-3 mb-10">
          <section className="pb-panel" aria-label="Waiting for your answer">
            {receivedLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : waiting.length === 0 ? (
              <div className="h-full flex flex-col justify-center gap-3 items-start">
                <p className="text-muted-text">No one is waiting for an answer. New applications show up here.</p>
                <Link href="/dashboard/applications" className="pb-link">Past applications</Link>
              </div>
            ) : (
              <>
                <ul className="divide-y">
                  {waiting.slice(0, 4).map((a) => (
                    <li key={a.id} className="flex flex-col sm:flex-row sm:items-center gap-3 py-4 first:pt-0">
                      <div className="flex-1 min-w-0">
                        <Link href={`/u/${a.applicantUsername}`} className="text-lg font-bold hover:underline">
                          {a.applicantName}
                        </Link>
                        <p className="text-sm">
                          {a.skill} for <b>{a.roleTitle}</b> on {a.projectTitle}
                        </p>
                        {a.note && <p className="text-sm text-muted-text line-clamp-2">“{a.note}”</p>}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          aria-busy={accept.isPending && accept.variables === a.id}
                          onClick={() => accept.mutate(a.id, { onError })}
                          className="pb-btn pb-btn-signal"
                        >
                          {accept.isPending && accept.variables === a.id ? (
                            <>
                              <SpinnerIcon size={14} /> Accepting…
                            </>
                          ) : (
                            "Accept"
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          aria-busy={reject.isPending && reject.variables === a.id}
                          onClick={() => reject.mutate(a.id, { onError })}
                          className="pb-btn pb-btn-line"
                        >
                          {reject.isPending && reject.variables === a.id ? (
                            <>
                              <SpinnerIcon size={14} /> Declining…
                            </>
                          ) : (
                            "Decline"
                          )}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <Link href="/dashboard/applications" className="pb-link">All applications</Link>
              </>
            )}
          </section>

          <section className="p-6 text-white flex flex-col gap-4" style={{ background: "var(--brand-navy)" }}>
            <h2 className="pb-h2">Your applications</h2>
            {sent?.length ? (
              sent.slice(0, 2).map((a) => (
                <div key={a.id}>
                  <p className="text-lg font-bold">{a.roleTitle}</p>
                  <p className="text-sm text-white/75">
                    {a.projectTitle}: {a.status === "pending" ? "waiting for a reply" : a.status}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-white/75">You haven&apos;t applied to a project yet.</p>
            )}
            <Link href={sent?.length ? "/dashboard/applications" : "/browse"} className="pb-link self-start mt-auto">
              {sent?.length ? `See all ${sent.length} sent` : "Find open roles"}
            </Link>
          </section>
        </div>

        <h2 className="pb-h2 mb-4">Your projects</h2>
        {projectsLoading ? (
          <ProjectGridSkeleton count={3} />
        ) : mine.length === 0 ? (
          <div className="pb-panel text-center py-14">
            <p className="text-muted-text mb-5">You&apos;re not on a project yet.</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/new" className="pb-btn pb-btn-signal">Start one</Link>
              <Link href="/browse" className="pb-btn pb-btn-line">Join one</Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {mine.map((p) => (
              <ProjectCard key={p.id} project={p} role={p.team.find((m) => m.userId === profile?.id)?.role} />
            ))}
          </div>
        )}

        {profile && mySkills.length > 0 && (
          <section className="mt-10" aria-label="Projects that need your skills">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="pb-h2">Projects that need your skills</h2>
                <p className="text-sm text-muted-text mt-1 flex items-center gap-2">
                  <span className="w-5 h-1.5 bg-signal" /> Matches your skills
                </p>
              </div>
              <Link href="/browse" className="pb-link">Browse all roles</Link>
            </div>
            {projectsLoading ? (
              <ProjectGridSkeleton count={3} />
            ) : recommended.length === 0 ? (
              <p className="pb-panel text-muted-text">No open projects match your skills right now.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {recommended.map(({ project }) => (
                  <ProjectCard key={project.id} project={project} match />
                ))}
              </div>
            )}
          </section>
        )}

        {profile && mySkills.length === 0 && (
          <p className="text-muted-text mt-10">
            Add your skills in <Link href="/settings" className="pb-link">Settings</Link> to see projects that need them.
          </p>
        )}
      </div>
    </main>
  );
}
