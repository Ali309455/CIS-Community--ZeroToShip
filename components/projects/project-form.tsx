"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { PrimaryButton, FormField, inputCls, inputStyle } from "@/components/shared/ui";
import { Combobox } from "@/components/shared/select";
import { toast } from "sonner";
import { useSkills } from "@/hooks/use-skills";
import type { Project, ProjectStatus, ProjectScale } from "@/lib/models";

export interface ProjectFormValues {
  title: string;
  description: string;
  status: ProjectStatus;
  scale: ProjectScale;
  needs: { id?: string; skill: string; roleTitle: string; spotsOpen: number }[];
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string; desc: string }[] = [
  { value: "idea", label: "Idea", desc: "Just sketching it out" },
  { value: "in_progress", label: "In progress", desc: "Actively building" },
  { value: "recruiting", label: "Recruiting", desc: "Looking for team members" },
  { value: "completed", label: "Completed", desc: "Shipped and done" },
];

const SCALE_OPTIONS: { value: ProjectScale; label: string; desc: string }[] = [
  { value: "personal", label: "Personal", desc: "Side project / learning" },
  { value: "industry_level", label: "Industry level", desc: "Production-ready goal" },
];

function Choice<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; desc: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className="flex flex-col items-start px-3 py-3 rounded-xl border transition-all text-left"
          style={{
            borderColor: value === o.value ? "var(--signal)" : "var(--line)",
            background: value === o.value ? "rgba(248,120,8,0.08)" : "#fff",
          }}
        >
          <span className="text-xs mb-1" style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
            {o.label}
          </span>
          <span className="text-xs leading-snug" style={{ color: "rgba(0,32,72,0.68)" }}>{o.desc}</span>
        </button>
      ))}
    </div>
  );
}

export function ProjectForm({
  project,
  submitLabel,
  cancelHref,
  pending,
  onSubmit,
}: {
  project?: Project;
  submitLabel: string;
  cancelHref: string;
  pending: boolean;
  onSubmit: (values: ProjectFormValues) => void;
}) {
  const { data: skills } = useSkills();
  const [title, setTitle] = useState(project?.title ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "recruiting");
  const [scale, setScale] = useState<ProjectScale>(project?.scale ?? "personal");
  const [needs, setNeeds] = useState(() =>
    (project?.needs ?? []).map((n) => ({
      key: n.id,
      id: n.id as string | undefined,
      skill: n.skill,
      roleTitle: n.roleTitle,
      spotsOpen: n.spotsOpen,
    })),
  );

  const addNeed = () =>
    setNeeds((prev) => [...prev, { key: String(Date.now()), id: undefined, skill: "", roleTitle: "", spotsOpen: 1 }]);
  const updateNeed = (key: string, patch: { skill?: string; roleTitle?: string; spotsOpen?: number }) =>
    setNeeds((prev) => prev.map((n) => (n.key === key ? { ...n, ...patch } : n)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (needs.some((n) => !n.skill.trim())) {
      toast.error("Choose a skill for every role, or remove the empty row.");
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      status,
      scale,
      needs: needs.map(({ id, skill, roleTitle, spotsOpen }) => ({ id, skill, roleTitle, spotsOpen })),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <FormField label="Project title">
        <input aria-label="Project title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={128}
          className={inputCls} style={inputStyle} />
      </FormField>

      <FormField label="Description" hint="What are you building and why? One clear paragraph is enough.">
        <textarea aria-label="Description" value={description} onChange={(e) => setDescription(e.target.value)} required rows={5}
          maxLength={5000} className={`${inputCls} resize-none`} style={inputStyle} />
      </FormField>

      <FormField label="Status">
        <Choice options={STATUS_OPTIONS} value={status} onChange={setStatus} />
      </FormField>
      <FormField label="Scale">
        <Choice options={SCALE_OPTIONS} value={scale} onChange={setScale} />
      </FormField>

      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs mb-0.5" style={{ fontFamily: "var(--font-mono)" }}>
              Skills needed
            </p>
            <p className="text-xs" style={{ color: "rgba(0,32,72,0.64)" }}>
              Each row is one open role. Leave empty if not recruiting.
            </p>
          </div>
          <button type="button" onClick={addNeed}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
            style={{ border: "1px solid var(--line)" }}>
            <Plus size={14} /> Add role
          </button>
        </div>

        <div className="space-y-3">
          {needs.map((n) => (
            <div key={n.key} className="rounded-xl p-4 grid grid-cols-1 sm:grid-cols-[1fr_1fr_90px_auto] gap-3 items-end"
              style={{ background: "#fff", border: "1px solid var(--line)" }}>
              <FormField label="Skill">
                <Combobox label="Skill" value={n.skill} options={(skills ?? []).map((s) => s.name)}
                  onChange={(skill) => updateNeed(n.key, { skill })} />
              </FormField>
              <FormField label="Role title">
                <input aria-label="Role title" required maxLength={64} value={n.roleTitle} placeholder="Frontend Engineer"
                  onChange={(e) => updateNeed(n.key, { roleTitle: e.target.value })} className={inputCls} style={inputStyle} />
              </FormField>
              <FormField label="Spots">
                <input aria-label="Spots" type="number" min={0} max={10} value={n.spotsOpen}
                  onChange={(e) => updateNeed(n.key, { spotsOpen: Number(e.target.value) })} className={inputCls} style={inputStyle} />
              </FormField>
              <button type="button" aria-label="Remove role" className="p-2.5" style={{ color: "var(--alert)" }}
                onClick={() => setNeeds((prev) => prev.filter((x) => x.key !== n.key))}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <PrimaryButton type="submit" icon={null} disabled={pending}>{pending ? "Saving…" : submitLabel}</PrimaryButton>
        <Link href={cancelHref} className="inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-medium"
          style={{ border: "1px solid var(--line)" }}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
