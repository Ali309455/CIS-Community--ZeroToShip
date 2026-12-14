"use client";

import { toast } from "sonner";
import { useState, useRef } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { PageHeader, FormField, PrimaryButton, inputCls, inputStyle, Spinner } from "@/components/shared/ui";
import { useAuth } from "@/providers/auth-provider";
import { useSkills } from "@/hooks/use-skills";
import authService from "@/app/appwrite/auth";
import { Combobox, Select } from "@/components/shared/select";
import { apiClient } from "@/lib/api-client";
import type { SkillDisplay, UserLink, UserProfile } from "@/lib/models";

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
const LEVEL_LABELS = { learning: "Learning", comfortable: "Comfortable", strong: "Strong" };

export default function Settings() {
  const { profile, loading: authLoading } = useAuth();

  if (authLoading && !profile) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
        <Spinner label="Loading profile&hellip;" />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
        <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(0,32,72,0.68)" }}>
          Sign in to view your settings.
        </p>
      </main>
    );
  }

  return <SettingsForm profile={profile} />;
}

function SettingsForm({ profile }: { profile: UserProfile }) {
  const { refreshProfile } = useAuth();
  const { data: allSkills } = useSkills();

  const [name, setName] = useState(profile?.name ?? "");
  const [department, setDepartment] = useState(profile?.department ?? "");
  const [university, setUniversity] = useState(profile?.university ?? "");
  const [skills, setSkills] = useState<SkillDisplay[]>(profile?.skills ?? []);
  const [links, setLinks] = useState<UserLink[]>(profile?.links ?? []);

  const profileKey = profile?.id;
  const [prevProfileKey, setPrevProfileKey] = useState(profileKey);
  if (profileKey && profileKey !== prevProfileKey) {
    setPrevProfileKey(profileKey);
    setName(profile.name);
    setDepartment(profile.department);
    setUniversity(profile.university);
    setSkills(profile.skills);
    setLinks(profile.links);
  }

  const addSkill = () => {
    setSkills((prev) => [...prev, { id: String(Date.now()), label: "", proficiency: "learning" }]);
  };

  const removeSkill = (id: string) => setSkills((prev) => prev.filter((s) => s.id !== id));

  const updateSkill = (id: string, field: keyof SkillDisplay, value: string) => {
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

  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || savingRef.current) return; // a save is already running
    savingRef.current = true;
    setSaving(true);

    try {
      await apiClient("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name, department, university, skills: skills.filter((s) => s.label.trim()), links }),
      });
      await authService.updateName(name);
      await refreshProfile();
      toast.success("Changes saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save settings. Please try again.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Settings" sub="Changes to your profile are reflected on your public page immediately." />

        <form onSubmit={handleSave} className="space-y-10">

          <section>
            <p className="text-base font-bold mb-5" style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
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
              <p className="text-base font-bold" style={{ color: "var(--ink)" }}>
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
                <div key={skill.id} className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-48">
                    <Combobox label="Skill" value={skill.label} options={(allSkills ?? []).map((s) => s.name)}
                      onChange={(v) => updateSkill(skill.id, "label", v)} />
                  </div>
                  <Select label="Level" className="w-40!" value={LEVEL_LABELS[skill.proficiency ?? "learning"]}
                    options={PROFICIENCY_LEVELS.map((p) => LEVEL_LABELS[p])}
                    onChange={(v) => updateSkill(skill.id, "proficiency", v.toLowerCase())} />
                  <button
                    type="button"
                    aria-label="Remove skill"
                    onClick={() => removeSkill(skill.id)}
                    className="p-2 rounded transition-all hover:opacity-60"
                    style={{ color: "var(--alert)" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div style={{ height: 1, background: "var(--line)" }} />

          <section>
            <div className="flex items-center justify-between mb-5">
              <p className="text-base font-bold" style={{ color: "var(--ink)" }}>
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
                <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <Select label="Link type" className="sm:w-1/2" value={link.platform}
                      options={LINK_PLATFORMS} onChange={(v) => updateLink(i, "platform", v)} />
                    <input
                      value={link.url}
                      onChange={(e) => updateLink(i, "url", e.target.value)}
                      placeholder="https://&#8230;"
                      className={`${inputCls} sm:w-1/2`}
                      style={inputStyle}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLink(i)}
                    className="p-2 rounded transition-all hover:opacity-60 shrink-0 self-end sm:self-center"
                    style={{ color: "var(--alert)" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="flex items-center gap-4 pt-2">
            <PrimaryButton type="submit" icon={<Save size={14} />} disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </main>
  );
}
