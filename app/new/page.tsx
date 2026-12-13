"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2, CheckCircle } from "lucide-react";
import { PageHeader, PrimaryButton, FormField, inputCls, inputStyle } from "@/components/shared/ui";
import { useCreateProject } from "@/hooks/use-projects";
import { useSkills } from "@/hooks/use-skills";
import type { ProjectStatus, ProjectScale } from "@/lib/models";

interface SkillNeedRow {
  id: string;
  skill: string;
  roleTitle: string;
  spotsOpen: number;
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string; desc: string }[] = [
  { value: "idea", label: "IDEA", desc: "Just sketching it out" },
  { value: "in_progress", label: "IN PROGRESS", desc: "Actively building" },
  { value: "recruiting", label: "RECRUITING", desc: "Looking for team members" },
  { value: "completed", label: "COMPLETED", desc: "Shipped and done" },
];

const SCALE_OPTIONS: { value: ProjectScale; label: string; desc: string }[] = [
  { value: "personal", label: "PERSONAL", desc: "Side project / learning" },
  { value: "industry_level", label: "INDUSTRY LEVEL", desc: "Production-ready goal" },
];

export default function NewProject() {
  const { data: allSkills, isLoading: skillsLoading } = useSkills();
  const createProject = useCreateProject();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("recruiting");
  const [scale, setScale] = useState<ProjectScale>("personal");
  const [needs, setNeeds] = useState<SkillNeedRow[]>([
    { id: "1", skill: "", roleTitle: "", spotsOpen: 1 },
  ]);
  const [submitted, setSubmitted] = useState(false);

  const addNeed = () => {
    setNeeds((prev) => [
      ...prev,
      { id: String(Date.now()), skill: "", roleTitle: "", spotsOpen: 1 },
    ]);
  };

  const removeNeed = (id: string) => {
    setNeeds((prev) => prev.filter((n) => n.id !== id));
  };

  const updateNeed = (id: string, field: keyof SkillNeedRow, value: string | number) => {
    setNeeds((prev) => prev.map((n) => (n.id === id ? { ...n, [field]: value } : n)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const skillMap = new Map(allSkills?.map((s) => [s.name, s.id]) ?? []);

    const needsPayload = needs
      .filter((n) => n.skill && n.roleTitle)
      .map((n) => ({
        skillId: skillMap.get(n.skill) ?? n.skill,
        roleTitle: n.roleTitle,
        spotsOpen: n.spotsOpen,
      }));

    createProject.mutate(
      {
        title: title.trim(),
        description: description.trim(),
        status,
        scale,
        needs: needsPayload,
      },
      {
        onSuccess: () => setSubmitted(true),
        onError: () => alert("Failed to create project. Please try again."),
      },
    );
  };

  if (submitted) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
        <div className="text-center max-w-md">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
            style={{ background: "var(--growth)" }}
          >
            <CheckCircle size={28} color="var(--paper)" />
          </div>
          <h2 className="text-3xl font-semibold mb-3" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
            Project posted.
          </h2>
          <p className="text-sm mb-8 leading-relaxed" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.55)" }}>
            Your project is now live in the directory. Students with the skills you need can find and apply to it.
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90"
              style={{ background: "var(--signal)", color: "var(--ink)" }}
            >
              See it in the directory
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all hover:opacity-70"
              style={{ border: "1px solid var(--line)", color: "var(--ink)" }}
            >
              Go to dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-2xl mx-auto">
        <PageHeader
          eyebrow="Post a project"
          title="What are you building?"
          sub="You'll be set as the project owner automatically. Add skill needs to start recruiting teammates."
        />

        <form onSubmit={handleSubmit} className="space-y-8">
          <FormField label="Project title">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="CampusLens AR, OpenGrade, Lattice OS&#8230;"
              className={inputCls}
              style={inputStyle}
            />
          </FormField>

          <FormField label="Description" hint="What are you building and why? One clear paragraph is enough.">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={5}
              placeholder="Describe your project &#8212; what it does, what stage it's at, what you're aiming for."
              className={`${inputCls} resize-none`}
              style={inputStyle}
            />
          </FormField>

          <FormField label="Status">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STATUS_OPTIONS.map(({ value, label, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatus(value)}
                  className="flex flex-col items-start px-3 py-3 rounded-xl border transition-all text-left"
                  style={{
                    borderColor: status === value ? "var(--signal)" : "var(--line)",
                    background: status === value ? "rgba(232,163,61,0.08)" : "#fff",
                  }}
                >
                  <span
                    className="text-[10px] tracking-[0.08em] mb-1"
                    style={{ fontFamily: "var(--font-mono)", color: status === value ? "var(--signal)" : "rgba(22,33,62,0.5)" }}
                  >
                    {label}
                  </span>
                  <span className="text-xs leading-snug" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.6)" }}>
                    {desc}
                  </span>
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Scale">
            <div className="grid grid-cols-2 gap-2">
              {SCALE_OPTIONS.map(({ value, label, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setScale(value)}
                  className="flex flex-col items-start px-3 py-3 rounded-xl border transition-all text-left"
                  style={{
                    borderColor: scale === value ? "var(--signal)" : "var(--line)",
                    background: scale === value ? "rgba(232,163,61,0.08)" : "#fff",
                  }}
                >
                  <span
                    className="text-[10px] tracking-[0.08em] mb-1"
                    style={{ fontFamily: "var(--font-mono)", color: scale === value ? "var(--signal)" : "rgba(22,33,62,0.5)" }}
                  >
                    {label}
                  </span>
                  <span className="text-xs leading-snug" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.6)" }}>
                    {desc}
                  </span>
                </button>
              ))}
            </div>
          </FormField>

          <div style={{ height: 1, background: "var(--line)" }} />

          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[11px] tracking-[0.1em] uppercase mb-0.5" style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
                  Skills needed
                </p>
                <p className="text-xs" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}>
                  Each row is one open role. Leave empty if not recruiting yet.
                </p>
              </div>
              <button
                type="button"
                onClick={addNeed}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all hover:opacity-70"
                style={{ border: "1px solid var(--line)", color: "var(--ink)" }}
              >
                <Plus size={14} /> Add role
              </button>
            </div>

            <div className="space-y-3">
              {needs.map((n, i) => (
                <div
                  key={n.id}
                  className="rounded-xl p-4 space-y-3"
                  style={{ background: "#fff", border: "1px solid var(--line)" }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}>
                      Role {i + 1}
                    </span>
                    {needs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeNeed(n.id)}
                        className="p-1 rounded transition-all hover:opacity-60"
                        style={{ color: "var(--alert)" }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <FormField label="Skill">
                        <select
                          value={n.skill}
                          onChange={(e) => updateNeed(n.id, "skill", e.target.value)}
                          className={inputCls}
                          style={{ ...inputStyle, appearance: "none" }}
                        >
                          <option value="">Select skill&#8230;</option>
                          {skillsLoading && <option disabled>Loading skills&#8230;</option>}
                          {(allSkills ?? []).map((s) => (
                            <option key={s.id} value={s.name}>{s.name}</option>
                          ))}
                        </select>
                      </FormField>
                    </div>
                    <div className="sm:col-span-1">
                      <FormField label="Role title">
                        <input
                          value={n.roleTitle}
                          onChange={(e) => updateNeed(n.id, "roleTitle", e.target.value)}
                          placeholder="Frontend Engineer"
                          className={inputCls}
                          style={inputStyle}
                        />
                      </FormField>
                    </div>
                    <div>
                      <FormField label="Spots open">
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={n.spotsOpen}
                          onChange={(e) => updateNeed(n.id, "spotsOpen", Number(e.target.value))}
                          className={inputCls}
                          style={inputStyle}
                        />
                      </FormField>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <PrimaryButton type="submit" icon={null}>
              Post project
            </PrimaryButton>
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all hover:opacity-70"
              style={{ border: "1px solid var(--line)", color: "var(--ink)" }}
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
