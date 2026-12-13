"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AddCollaborator } from "@/components/projects/add-collaborator";
import { useDeleteProject, useRemoveMember } from "@/hooks/use-team";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { X, ArrowRight, ChevronRight } from "lucide-react";
import { StatusBadge, FormField, inputCls, inputStyle } from "@/components/shared/ui";
import { useProject } from "@/hooks/use-projects";
import { useApply } from "@/hooks/use-applications";
import { useAuth } from "@/providers/auth-provider";

function Avatar({ initials, size = 40 }: { initials: string; size?: number }) {
  const palette = ["#E8A33D", "#5C8A66", "#16213E", "#C15B4A", "#4a7eb5"];
  const bg = palette[initials.charCodeAt(0) % palette.length];
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 font-semibold"
      style={{
        width: size,
        height: size,
        background: bg,
        color: bg === "#16213E" ? "var(--paper)" : "var(--ink)",
        fontFamily: "var(--font-mono)",
        fontSize: size * 0.35,
      }}
    >
      {initials}
    </div>
  );
}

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
    if (selectedNeed) {
      applyMutation.mutate(
        { projectId, needId: selectedNeed.id, note },
        { onSuccess: () => setSubmitted(true), onError: (error) => alert(error.message) },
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
          style={{ background: "rgba(22,33,62,0.65)", backdropFilter: "blur(6px)" }}
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg rounded-2xl overflow-hidden"
            style={{ background: "var(--paper)", border: "1px solid var(--line)", boxShadow: "0 24px 80px rgba(22,33,62,0.2)" }}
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
                  style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.55)" }}
                >
                  You applied for{" "}
                  <strong style={{ color: "var(--ink)" }}>{selectedNeed?.roleTitle}</strong> on{" "}
                  <strong style={{ color: "var(--ink)" }}>{projectTitle}</strong>.
                </p>
                <p
                  className="text-sm mb-8 leading-relaxed"
                  style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}
                >
                  The project owner will review your application and respond.
                </p>
                <div className="flex gap-3 justify-center">
                  <Link
                    href="/dashboard/applications"
                    onClick={handleClose}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90"
                    style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                  >
                    View my applications <ArrowRight size={14} />
                  </Link>
                  <button
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-full text-sm font-medium transition-all hover:opacity-70"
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
                      className="text-[11px] tracking-[0.1em] uppercase mb-1"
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
                    className="p-1.5 rounded-lg transition-all hover:opacity-60 mt-0.5"
                    style={{ color: "rgba(22,33,62,0.5)" }}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="px-8 py-6 space-y-5">
                  {needs.length === 1 ? (
                    <div>
                      <p
                        className="text-[11px] tracking-[0.08em] uppercase mb-2"
                        style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}
                      >
                        Role
                      </p>
                      <div
                        className="flex items-center gap-3 rounded-xl px-4 py-3"
                        style={{ background: "rgba(92,138,102,0.08)", border: "1px solid var(--growth)" }}
                      >
                        <span
                          className="text-[10px] tracking-[0.06em] uppercase px-2.5 py-1 rounded-full"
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
                          className="ml-auto text-[11px]"
                          style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}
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
                            className="w-full flex items-center gap-3 rounded-xl px-4 py-3 transition-all text-left"
                            style={{
                              border: `1px solid ${selectedNeedId === n.id ? "var(--signal)" : "var(--line)"}`,
                              background: selectedNeedId === n.id ? "rgba(232,163,61,0.07)" : "#fff",
                            }}
                          >
                            <span
                              className="text-[10px] tracking-[0.06em] uppercase px-2.5 py-1 rounded-full shrink-0"
                              style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--growth)", color: "var(--growth)" }}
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
                              className="text-[11px] shrink-0"
                              style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}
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
                      className="text-right text-[10px] -mt-1"
                      style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.3)" }}
                    >
                      {note.length}/500
                    </p>
                  </FormField>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={applyMutation.isPending}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline focus-visible:outline-2"
                      style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                    >
                      Submit application <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 rounded-full text-sm font-medium transition-all hover:opacity-70"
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
  const deletion = useDeleteProject(params.projectId);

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

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
        <div className="text-center">
          <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-4" style={{ borderColor: "var(--signal)", borderTopColor: "transparent" }} />
          <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>Loading project&hellip;</p>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main
        className="min-h-screen flex items-center justify-center px-6"
        style={{ background: "var(--paper)" }}
      >
        <div className="text-center">
          <p
            className="text-2xl font-semibold mb-3"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            Project not found
          </p>
          <Link href="/browse" className="text-sm underline" style={{ color: "var(--signal)" }}>
            Back to browse
          </Link>
        </div>
      </main>
    );
  }

  const isOwner = profile ? project.owner === profile.id : false;
  const openNeeds = project.needs.filter((n) => n.spotsOpen > 0);

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-3xl mx-auto">

        <Link
          href="/browse"
          className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.08em] uppercase mb-8 transition-opacity hover:opacity-60 focus-visible:outline"
          style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.45)" }}
        >
          &larr; Browse
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
          <div>
            <p
              className="text-[11px] tracking-[0.1em] uppercase mb-2"
              style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}
            >
              {project.university}
            </p>
            <h1
              className="text-3xl sm:text-4xl font-semibold leading-tight"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
            >
              {project.title}
            </h1>
          </div>
          {isOwner && (
            <div className="flex gap-2 shrink-0">
              <Link
                href={`/projects/${project.id}/edit`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all hover:opacity-70"
                style={{ border: "1px solid var(--line)", color: "var(--ink)" }}
              >
                Edit
              </Link>
              <Link
                href="/dashboard/applications"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all hover:opacity-90"
                style={{ background: "var(--signal)", color: "var(--ink)" }}
              >
                Review applications
              </Link>
              <button
                disabled={deletion.isPending}
                onClick={() => {
                  if (!window.confirm(`Delete "${project.title}"? Its team and applications are removed too. This cannot be undone.`)) return;
                  deletion.mutate(undefined, { onSuccess: () => router.push("/dashboard") });
                }}
                className="px-4 py-2 rounded-full text-sm font-medium hover:opacity-70 disabled:opacity-60"
                style={{ border: "1px solid var(--alert)", color: "var(--alert)" }}
              >
                {deletion.isPending ? "Deleting…" : "Delete"}
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          <StatusBadge status={project.status} />
          <span
            className="inline-flex items-center text-[11px] tracking-[0.08em] px-2 py-0.5 rounded"
            style={{ fontFamily: "var(--font-mono)", background: "var(--line)", color: "var(--ink)" }}
          >
            {project.scale === "industry_level" ? "INDUSTRY LEVEL" : "PERSONAL"}
          </span>
          {openNeeds.length > 0 && (
            <span
              className="inline-flex items-center text-[11px] tracking-[0.08em] px-2 py-0.5 rounded"
              style={{ fontFamily: "var(--font-mono)", background: "var(--signal)", color: "var(--ink)" }}
            >
              {project.spotsOpen} SPOT{project.spotsOpen !== 1 ? "S" : ""} OPEN
            </span>
          )}
        </div>

        <section className="mb-12">
          <p
            className="text-base leading-[1.75]"
            style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.72)" }}
          >
            {project.description}
          </p>
        </section>

        <section className="mb-12">
          <p
            className="text-[11px] tracking-[0.1em] uppercase mb-3"
            style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.38)" }}
          >
            Skills
          </p>
          <div className="flex flex-wrap gap-2">
            {project.skills.map((s) => (
              <span
                key={s}
                className="text-[11px] tracking-[0.04em] px-3 py-1 rounded-full"
                style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--growth)", color: "var(--growth)" }}
              >
                {s.toUpperCase()}
              </span>
            ))}
          </div>
        </section>

        <div style={{ height: 1, background: "var(--line)", marginBottom: 40 }} />

        <section className="mb-12">
          <p
            className="text-[11px] tracking-[0.1em] uppercase mb-5"
            style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.38)" }}
          >
            Team &mdash; {project.team.length}
          </p>
          <div className="flex flex-col gap-3">
            {project.team.map((m) => (
              <div key={m.userId} className="flex items-center gap-3">
                <Avatar initials={m.initials} size={38} />
                <div>
                  <Link
                    href={`/u/${m.userId}`}
                    className="text-sm font-semibold transition-opacity hover:opacity-60 block"
                    style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                  >
                    {m.name}
                  </Link>
                  <p
                    className="text-[11px] tracking-[0.04em] uppercase"
                    style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.42)" }}
                  >
                    {m.role}
                  </p>
                </div>
                {m.userId !== project.owner && (isOwner || m.userId === profile?.id) && (
                  <button
                    disabled={remove.isPending}
                    onClick={() => {
                      const question = m.userId === profile?.id ? "Leave this team?" : `Remove ${m.name} from the team?`;
                      if (window.confirm(question)) remove.mutate(m.userId);
                    }}
                    className="ml-auto px-3 py-1.5 rounded-full text-xs hover:opacity-70 disabled:opacity-60"
                    style={{ border: "1px solid var(--alert)", color: "var(--alert)" }}
                  >
                    {m.userId === profile?.id ? "Leave team" : "Remove"}
                  </button>
                )}
              </div>
            ))}
          </div>
          {isOwner && <AddCollaborator projectId={project.id} />}
        </section>

        {openNeeds.length > 0 && (
          <>
            <div style={{ height: 1, background: "var(--line)", marginBottom: 40 }} />
            <section className="mb-12">
              <div className="flex items-center justify-between mb-5">
                <p
                  className="text-[11px] tracking-[0.1em] uppercase"
                  style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.38)" }}
                >
                  Looking for &mdash; {openNeeds.length} open role{openNeeds.length !== 1 ? "s" : ""}
                </p>
              </div>

              <div className="space-y-3">
                {openNeeds.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-center justify-between gap-4 rounded-xl px-5 py-4"
                    style={{ background: "#fff", border: "1px solid var(--line)" }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="text-[10px] tracking-[0.05em] uppercase px-3 py-1.5 rounded-full shrink-0"
                        style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--growth)", color: "var(--growth)" }}
                      >
                        {n.skill}
                      </span>
                      <div className="min-w-0">
                        <p
                          className="text-sm font-semibold truncate"
                          style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                        >
                          {n.roleTitle}
                        </p>
                        <p
                          className="text-[11px]"
                          style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}
                        >
                          {n.spotsOpen} spot{n.spotsOpen !== 1 ? "s" : ""} open
                        </p>
                      </div>
                    </div>

                    {isOwner ? (
                      <span
                        className="text-[10px] tracking-[0.06em] uppercase shrink-0"
                        style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.3)" }}
                      >
                        Your project
                      </span>
                    ) : (
                      <button
                        onClick={() => openApply(n.id)}
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all hover:opacity-90 active:scale-[0.97] focus-visible:outline focus-visible:outline-2"
                        style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                      >
                        Apply <ChevronRight size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {!isOwner && openNeeds.length > 1 && (
                <div className="mt-4">
                  <button
                    onClick={() => openApply(openNeeds[0].id)}
                    className="w-full py-3 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-[0.99]"
                    style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                  >
                    Apply to {project.title} &mdash; choose your role
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {project.needs.length > 0 && openNeeds.length === 0 && (
          <>
            <div style={{ height: 1, background: "var(--line)", marginBottom: 40 }} />
            <section className="mb-12">
              <p
                className="text-[11px] tracking-[0.1em] uppercase mb-4"
                style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.38)" }}
              >
                Roles
              </p>
              <div
                className="rounded-xl px-5 py-4 text-center"
                style={{ background: "#fff", border: "1px solid var(--line)" }}
              >
                <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
                  All spots are filled &mdash; this team is complete.
                </p>
              </div>
            </section>
          </>
        )}

        <div
          className="flex items-center gap-2 pt-4"
          style={{ borderTop: "1px solid var(--line)" }}
        >
          <Avatar initials={project.team[0]?.initials ?? "??"} size={26} />
          <span
            className="text-xs"
            style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}
          >
            Posted by{" "}
            <Link
              href={`/u/${project.owner}`}
              className="font-medium hover:opacity-60 transition-opacity"
              style={{ color: "var(--ink)" }}
            >
              {project.ownerName}
            </Link>
            {" "}&middot; {project.university}
          </span>
        </div>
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
