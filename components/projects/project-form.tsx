"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { PrimaryButton, FormField, RoleCard, inputCls, inputStyle, SpinnerIcon } from "@/components/shared/ui";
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
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; desc: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className={`pb-seg grid grid-cols-2 gap-1 ${options.length > 2 ? "sm:grid-cols-4" : ""}`}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
          <span className="block text-xs font-normal opacity-75">{o.desc}</span>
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
  team,
  danger,
}: {
  project?: Project;
  submitLabel: string;
  cancelHref: string;
  pending: boolean;
  onSubmit: (values: ProjectFormValues) => void;
  /** Team panel and delete button, shown when editing. They sit outside the form element. */
  team?: React.ReactNode;
  danger?: React.ReactNode;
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

  const previewRoles = needs.filter((n) => n.skill.trim() && n.spotsOpen > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem] gap-6 items-start">
      <div className="min-w-0 space-y-3">
        <form id="project-form" onSubmit={submit} className="pb-panel space-y-6">
          <FormField label="Project title">
            <input aria-label="Project title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={128}
              placeholder="Name your project" className="pb-control w-full px-3 h-14 text-xl font-bold" />
          </FormField>

          <FormField label="Description" hint="One clear paragraph is enough.">
            <textarea aria-label="Description" value={description} onChange={(e) => setDescription(e.target.value)} required rows={4}
              maxLength={5000} placeholder="What are you building, and why?" className="pb-control w-full px-3 py-2.5 resize-y" />
          </FormField>

          <FormField label="Status">
            <Choice label="Status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
          </FormField>
          <FormField label="Scale">
            <Choice label="Scale" options={SCALE_OPTIONS} value={scale} onChange={setScale} />
          </FormField>

          <div>
            <p className="text-sm font-bold">Open roles</p>
            <p className="text-xs text-muted-text mb-3">One row for each role. Leave empty if you aren&apos;t recruiting.</p>
            <div className="space-y-3">
              {needs.map((n) => (
                <div key={n.key} className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr_5rem_auto] gap-2 items-end">
                  <FormField label="Skill">
                    <Combobox label="Skill" value={n.skill} options={(skills ?? []).map((s) => s.name)}
                      onChange={(skill) => updateNeed(n.key, { skill })} />
                  </FormField>
                  <FormField label="Role title">
                    <input aria-label="Role title" required maxLength={64} value={n.roleTitle} placeholder="Frontend developer"
                      onChange={(e) => updateNeed(n.key, { roleTitle: e.target.value })} className={inputCls} style={inputStyle} />
                  </FormField>
                  <FormField label="Spots">
                    <input aria-label="Spots" type="number" min={0} max={10} value={n.spotsOpen}
                      onChange={(e) => updateNeed(n.key, { spotsOpen: Number(e.target.value) })} className={inputCls} style={inputStyle} />
                  </FormField>
                  <button type="button" aria-label="Remove role" className="p-3 pb-btn-danger justify-self-end"
                    onClick={() => setNeeds((prev) => prev.filter((x) => x.key !== n.key))}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={addNeed} className="pb-btn pb-btn-line w-full">
                <Plus size={15} /> Add role
              </button>
            </div>
          </div>
        </form>

        {team}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <div>{danger}</div>
          <div className="flex gap-2 ml-auto">
            <Link href={cancelHref} className="pb-btn pb-btn-line">Cancel</Link>
            <PrimaryButton type="submit" form="project-form" disabled={pending} className="px-8">
              {pending ? (
                <>
                  <SpinnerIcon size={15} /> Saving…
                </>
              ) : (
                submitLabel
              )}
            </PrimaryButton>
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 space-y-3" aria-label="Preview">
        <h2 className="text-lg font-bold">How students will see it</h2>
        {previewRoles.length === 0 ? (
          <p className="pb-panel text-muted-text text-sm">Add a role with a skill to see its card.</p>
        ) : (
          previewRoles.map((n) => (
            <RoleCard key={n.key} skill={n.skill} roleTitle={n.roleTitle || "Role title"} spotsOpen={n.spotsOpen}
              projectTitle={title || "Your project"} description={description || "Your description appears here."} />
          ))
        )}
      </aside>
    </div>
  );
}
