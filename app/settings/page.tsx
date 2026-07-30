"use client";

import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { PageHeader, FormField, PrimaryButton, inputCls, inputStyle } from "@/components/shared/ui";
import { CURRENT_USER, SKILLS_LIST, type Skill, type UserLink } from "@/lib/data";

const LINK_PLATFORMS = ["GitHub", "LinkedIn", "Twitter", "Portfolio", "Website", "Other"];
const ICON_MAP: Record<string, string> = {
  GitHub: "github",
  LinkedIn: "linkedin",
  Twitter: "twitter",
  Portfolio: "globe",
  Website: "globe",
  Other: "globe",
};
const PROFICIENCY_LEVELS = ["learning", "comfortable", "strong"] as const;

export default function Settings() {
  const [name, setName] = useState(CURRENT_USER.name);
  const [department, setDepartment] = useState(CURRENT_USER.department);
  const [university, setUniversity] = useState(CURRENT_USER.university);
  const [skills, setSkills] = useState<Skill[]>(CURRENT_USER.skills);
  const [links, setLinks] = useState<UserLink[]>(CURRENT_USER.links);
  const [saved, setSaved] = useState(false);

  const addSkill = () => {
    setSkills((prev) => [...prev, { id: String(Date.now()), label: "", proficiency: "learning" }]);
  };

  const removeSkill = (id: string) => setSkills((prev) => prev.filter((s) => s.id !== id));

  const updateSkill = (id: string, field: keyof Skill, value: string) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const addLink = () => {
    setLinks((prev) => [...prev, { platform: "GitHub", url: "", icon: "github" }]);
  };

  const removeLink = (i: number) => setLinks((prev) => prev.filter((_, idx) => idx !== i));

  const updateLink = (i: number, field: keyof UserLink, value: string) => {
    setLinks((prev) =>
      prev.map((l, idx) => {
        if (idx !== i) return l;
        const updated = { ...l, [field]: value };
        if (field === "platform") updated.icon = ICON_MAP[value] ?? "globe";
        return updated;
      })
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-2xl mx-auto">
        <PageHeader eyebrow="Account" title="Settings" sub="Changes to your profile are reflected on your public page immediately." />

        <form onSubmit={handleSave} className="space-y-10">

          <section>
            <p className="text-[11px] tracking-[0.1em] uppercase mb-5" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}>
              Profile
            </p>
            <div className="space-y-4">
              <FormField label="Full name">
                <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} style={inputStyle} />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Department">
                  <input value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls} style={inputStyle} />
                </FormField>
                <FormField label="University">
                  <input value={university} onChange={(e) => setUniversity(e.target.value)} className={inputCls} style={inputStyle} />
                </FormField>
              </div>
            </div>
          </section>

          <div style={{ height: 1, background: "var(--line)" }} />

          <section>
            <div className="flex items-center justify-between mb-5">
              <p className="text-[11px] tracking-[0.1em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}>
                Skills
              </p>
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-70"
                style={{ border: "1px solid var(--line)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
              >
                <Plus size={13} /> Add skill
              </button>
            </div>
            <div className="space-y-2">
              {skills.map((skill) => (
                <div key={skill.id} className="flex items-center gap-2">
                  <select
                    value={skill.label}
                    onChange={(e) => updateSkill(skill.id, "label", e.target.value)}
                    className={`${inputCls} flex-1`}
                    style={{ ...inputStyle, appearance: "none" }}
                  >
                    <option value="">Select skill&#8230;</option>
                    {SKILLS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <div className="flex rounded-lg overflow-hidden border shrink-0" style={{ borderColor: "var(--line)" }}>
                    {PROFICIENCY_LEVELS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateSkill(skill.id, "proficiency", p)}
                        className="px-2.5 py-2 text-[10px] tracking-[0.06em] uppercase transition-all"
                        style={{
                          fontFamily: "var(--font-mono)",
                          background: skill.proficiency === p ? "var(--growth)" : "#fff",
                          color: skill.proficiency === p ? "var(--paper)" : "rgba(22,33,62,0.45)",
                        }}
                        title={p}
                      >
                        {p === "learning" ? "L" : p === "comfortable" ? "C" : "S"}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill.id)}
                    className="p-2 rounded transition-all hover:opacity-60"
                    style={{ color: "var(--alert)" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[10px] mt-2" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.35)" }}>
              L = Learning &middot; C = Comfortable &middot; S = Strong
            </p>
          </section>

          <div style={{ height: 1, background: "var(--line)" }} />

          <section>
            <div className="flex items-center justify-between mb-5">
              <p className="text-[11px] tracking-[0.1em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}>
                Links
              </p>
              <button
                type="button"
                onClick={addLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-70"
                style={{ border: "1px solid var(--line)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
              >
                <Plus size={13} /> Add link
              </button>
            </div>
            <div className="space-y-2">
              {links.map((link, i) => (
                <div key={i} className="flex items-center gap-2">
                  <select
                    value={link.platform}
                    onChange={(e) => updateLink(i, "platform", e.target.value)}
                    className={`${inputCls} w-36 shrink-0`}
                    style={{ ...inputStyle, appearance: "none" }}
                  >
                    {LINK_PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                  <input
                    value={link.url}
                    onChange={(e) => updateLink(i, "url", e.target.value)}
                    placeholder="https://&#8230;"
                    className={`${inputCls} flex-1`}
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => removeLink(i)}
                    className="p-2 rounded transition-all hover:opacity-60 shrink-0"
                    style={{ color: "var(--alert)" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="flex items-center gap-4 pt-2">
            <PrimaryButton type="submit" icon={<Save size={14} />}>
              Save changes
            </PrimaryButton>
            {saved && (
              <span
                className="text-sm font-medium"
                style={{ fontFamily: "var(--font-body)", color: "var(--growth)" }}
              >
                Saved &#10003;
              </span>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
