"use client";

import { ConfirmButton } from "@/components/shared/confirm";
import { toast } from "sonner";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useRemoveMember } from "@/hooks/use-team";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { X, ArrowRight, ArrowLeft } from "lucide-react";
import { StatusBadge, FormField, inputCls, inputStyle, UserAvatar, SpinnerIcon } from "@/components/shared/ui";
import { useProject } from "@/hooks/use-projects";
import { useApply } from "@/hooks/use-applications";
import { PageLoader } from "@/components/shared/brand";
import { useAuth } from "@/providers/auth-provider";
import { isMockProjectId } from "@/mocks/ids";

interface Need {
  id: string;
  skillId: string;
  skill: string;
  roleTitle: string;
  spotsOpen: number;
}

function ApplyModal({
  open,
  onClose,
  projectTitle,
  projectId,
  needs,
  preselectedId,
  applyMutation,
}: {
  open: boolean;
  onClose: () => void;
  projectTitle: string;
  projectId: string;
  needs: Need[];
  preselectedId: string;
  applyMutation: {
    mutate: (
      data: { projectId: string; needId: string; note: string },
      opts?: { onSuccess?: () => void; onError?: (error: Error) => void },
    ) => void;
    isPending: boolean;
  };
}) {
  const [selectedNeedId, setSelectedNeedId] = useState(preselectedId);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const selectedNeed = needs.find((n) => n.id === selectedNeedId) ?? needs[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyMutation.isPending) return;
    if (selectedNeed) {
      applyMutation.mutate(
        { projectId, needId: selectedNeed.id, note },
        { onSuccess: () => setSubmitted(true), onError: (error) => toast.error(error.message) },
      );
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setSubmitted(false);
      setNote("");
    }, 300);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
          style={{ background: "rgba(4,10,22,0.7)", backdropFilter: "blur(6px)" }}
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg rounded-sm overflow-hidden"
            style={{ background: "var(--surface)", border: "1px solid var(--line)", boxShadow: "0 24px 80px rgba(0,0,0,0.35)" }}
          >
            {submitted ? (
              <div className="px-8 py-10 text-center">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
                  style={{ background: "var(--growth)" }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--paper)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </motion.div>
                <h3
                  className="text-2xl font-semibold mb-2"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                >
                  Application sent
                </h3>
                <p
                  className="text-sm mb-2 leading-relaxed"
                  style={{ fontFamily: "var(--font-body)", color: "var(--muted-foreground)" }}
                >
                  You applied for{" "}
                  <strong style={{ color: "var(--ink)" }}>{selectedNeed?.roleTitle}</strong> on{" "}
                  <strong style={{ color: "var(--ink)" }}>{projectTitle}</strong>.
                </p>
                <p
                  className="text-sm mb-8 leading-relaxed"
                  style={{ fontFamily: "var(--font-body)", color: "var(--muted-foreground)" }}
                >
                  The project owner will review your application and respond.
                </p>
                <div className="flex gap-3 justify-center">
                  <Link
                    href="/dashboard/applications"
                    onClick={handleClose}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-semibold transition-all hover:opacity-90"
                    style={{ background: "var(--signal)", color: "var(--on-signal)", fontFamily: "var(--font-body)" }}
                  >
                    View my applications <ArrowRight size={14} className="pb-arrow" />
                  </Link>
                  <button
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-sm text-sm font-medium transition-all hover:opacity-70"
                    style={{ border: "1px solid var(--line)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className="flex items-start justify-between px-8 py-5 border-b"
                  style={{ borderColor: "var(--line)" }}
                >
                  <div>
                    <p
                      className="text-xs mb-1"
                      style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}
                    >
                      Apply to
                    </p>
                    <h3
                      className="text-xl font-semibold"
                      style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                    >
                      {projectTitle}
                    </h3>
                  </div>
                  <button
                    onClick={handleClose}
                    className="p-1.5 rounded-sm transition-all hover:opacity-60 mt-0.5"
                    style={{ color: "var(--muted-foreground)" }}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="px-8 py-6 space-y-5">
                  {needs.length === 1 ? (
                    <div>
                      <p
                        className="text-xs mb-2"
                        style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}
                      >
                        Role
                      </p>
                      <div
                        className="flex items-center gap-3 rounded-sm px-4 py-3"
                        style={{ background: "rgba(31,122,90,0.08)", border: "1px solid var(--growth)" }}
                      >
                        <span
                          className="text-xs px-2.5 py-1 rounded-full"
                          style={{ fontFamily: "var(--font-mono)", background: "var(--growth)", color: "var(--paper)" }}
                        >
                          {needs[0].skill}
                        </span>
                        <span
                          className="text-sm font-semibold"
                          style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                        >
                          {needs[0].roleTitle}
                        </span>
                        <span
                          className="ml-auto text-xs"
                          style={{ fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}
                        >
                          {needs[0].spotsOpen} spot{needs[0].spotsOpen !== 1 ? "s" : ""} open
                        </span>
                      </div>
                    </div>
                  ) : (
                    <FormField label="Select a role">
                      <div className="space-y-2">
                        {needs.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setSelectedNeedId(n.id)}
                            className="w-full flex items-center gap-3 rounded-sm px-4 py-3 transition-all text-left"
                            style={{
                              border: `1px solid ${selectedNeedId === n.id ? "var(--signal)" : "var(--line)"}`,
                              background: selectedNeedId === n.id ? "var(--tint)" : "var(--surface)",
                            }}
                          >
                            <span
                              className="text-xs px-2.5 py-1 rounded-full shrink-0"
                              style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--line)", color: "var(--ink)" }}
                            >
                              {n.skill}
                            </span>
                            <span
                              className="text-sm font-medium flex-1"
                              style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                            >
                              {n.roleTitle}
                            </span>
                            <span
                              className="text-xs shrink-0"
                              style={{ fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}
                            >
                              {n.spotsOpen} open
                            </span>
                            {selectedNeedId === n.id && (
                              <div
                                className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                                style={{ background: "var(--signal)" }}
                              >
                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </FormField>
                  )}

                  <FormField
                    label="Note (optional)"
                    hint="What makes you the right fit? Relevant experience, projects, or links."
                  >
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={4}
                      placeholder="e.g. I shipped ARKit features in two App Store apps and know RealityKit well&#8230;"
                      className={`${inputCls} resize-none`}
                      style={inputStyle}
                      maxLength={500}
                    />
                    <p
                      className="text-right text-xs -mt-1"
                      style={{ fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}
                    >
                      {note.length}/500
                    </p>
                  </FormField>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={applyMutation.isPending}
                      aria-busy={applyMutation.isPending}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm text-sm font-semibold transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 focus-visible:outline focus-visible:outline-2"
                      style={{ background: "var(--signal)", color: "var(--on-signal)", fontFamily: "var(--font-body)" }}
                    >
                      {applyMutation.isPending ? (
                        <>
                          <SpinnerIcon size={15} /> Submitting&hellip;
                        </>
                      ) : (
                        <>Submit application <ArrowRight size={14} className="pb-arrow" /></>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 rounded-sm text-sm font-medium transition-all hover:opacity-70"
                      style={{ border: "1px solid var(--line)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function ProjectDetail() {
  const params = useParams<{ projectId: string }>();
  const { data: project, isLoading } = useProject(params.projectId);
  const { profile } = useAuth();
  const router = useRouter();
  const applyMutation = useApply();
  const remove = useRemoveMember(params.projectId);

  const [applyOpen, setApplyOpen] = useState(false);
  const [preselectedNeedId, setPreselectedNeedId] = useState("");

  const openApply = (needId: string) => {
    if (!profile) {
      router.push("/sign-in");
      return;
    }
    setPreselectedNeedId(needId);
    setApplyOpen(true);
  };

  if (isLoading) return <PageLoader label="Loading project" />;

  if (!project) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="text-center">
          <p className="pb-h2 mb-3">Project not found</p>
          <Link href="/browse" className="pb-link">Back to browse</Link>
        </div>
      </main>
    );
  }

  const isSample = isMockProjectId(project.id);
  const isOwner = profile ? project.owner === profile.id : false;
  const openNeeds = project.needs.filter((n) => n.spotsOpen > 0);
  const mySkills = new Set(profile?.skills.map((s) => s.label.toLowerCase()));
  const onTeam = project.team.some((m) => m.userId === profile?.id);

  return (
    <main className="min-h-screen">
      <div className="pb-wrap">
        <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 hover:underline"><ArrowLeft size={15} className="pb-arrow pb-arrow-back" /> Browse</Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-3">
          <h1 className="pb-h1 break-words min-w-0">{project.title}</h1>
          {!isSample && (isOwner || onTeam) && (
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href={`/projects/${project.id}/workspace`} className="pb-btn pb-btn-signal">
                Open team workspace
              </Link>
              {isOwner && (
                <>
                  <Link href={`/projects/${project.id}/edit`} className="pb-btn">Edit project</Link>
                  <Link href="/dashboard/applications" className="pb-btn pb-btn-line">Applications</Link>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6 text-sm font-semibold">
          <StatusBadge status={project.status} />
          <span>{project.scale === "industry_level" ? "Industry level" : "Personal"}</span>
          {project.university && <span>{project.university}</span>}
          <span>
            By{" "}
            {isSample ? (
              project.ownerName
            ) : (
              <Link href={`/u/${project.owner}`} className="pb-link">{project.ownerName}</Link>
            )}
          </span>
        </div>

        <p className="text-lg leading-relaxed max-w-3xl mb-10 whitespace-pre-line">{project.description}</p>

        {isSample && (
          <p className="pb-panel text-muted-text mb-10">
            This is a sample project for demo purposes. Applications are disabled.
          </p>
        )}

        {project.needs.length > 0 && (
          <section className="mb-10">
            <h2 className="pb-h2 mb-4">Looking for</h2>
            {openNeeds.length === 0 ? (
              <p className="pb-panel text-muted-text">All spots are filled. This team is complete.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {openNeeds.map((n) => (
                  <div key={n.id} className={`pb-card p-6 flex flex-col gap-1 ${mySkills.has(n.skill.toLowerCase()) ? "pb-match" : ""}`}>
                    <p className="text-4xl font-extrabold leading-none tracking-tight break-words">{n.skill}</p>
                    <p className="text-lg font-semibold mt-1">{n.roleTitle}</p>
                    <div className="flex items-center justify-between gap-3 border-t mt-5 pt-3">
                      <span className="font-semibold">{n.spotsOpen} spot{n.spotsOpen !== 1 ? "s" : ""}</span>
                      {!isSample && !isOwner && !onTeam && (
                        <button type="button" onClick={() => openApply(n.id)} className="pb-btn pb-btn-signal">Apply</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section>
          <h2 className="pb-h2 mb-4">Team</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {project.team.map((m) => (
              <div key={m.userId} className="pb-card p-4 flex items-center gap-3">
                <UserAvatar name={m.name} src={m.avatar} className="w-11 h-11 text-sm" />
                <div className="flex-1 min-w-0">
                  {isSample ? (
                    <span className="font-bold block truncate">{m.name}</span>
                  ) : (
                    <Link href={`/u/${m.userId}`} className="font-bold hover:underline block truncate">{m.name}</Link>
                  )}
                  <p className="text-sm text-muted-text truncate">{m.role}</p>
                </div>
                {m.userId !== project.owner && m.userId === profile?.id && (
                  <ConfirmButton
                    title="Leave this team?"
                    description="Your spot opens up for someone else."
                    action="Leave team"
                    disabled={remove.isPending}
                    onConfirm={() => remove.mutate(m.userId)}
                    className="pb-btn pb-btn-line pb-btn-danger"
                  >
                    {remove.isPending ? "Leaving…" : "Leave team"}
                  </ConfirmButton>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <ApplyModal
        key={preselectedNeedId}
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        projectTitle={project.title}
        projectId={project.id}
        needs={openNeeds}
        preselectedId={preselectedNeedId}
        applyMutation={applyMutation}
      />
    </main>
  );
}
