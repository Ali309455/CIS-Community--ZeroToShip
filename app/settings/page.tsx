"use client";

import { toast } from "sonner";
import { useState, useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader, FormField, PrimaryButton, inputCls, Spinner, SpinnerIcon } from "@/components/shared/ui";
import { useAuth } from "@/providers/auth-provider";
import { useSkills } from "@/hooks/use-skills";
import authService from "@/app/appwrite/auth";
import { Combobox, Select } from "@/components/shared/select";
import { UniversitySelect } from "@/components/shared/university-select";
import { apiClient } from "@/lib/api-client";
import { AvatarPicker } from "@/components/profile/avatar-picker";
import { canonicalizeUniversity } from "@/lib/universities";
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
      <main className="min-h-screen flex items-center justify-center px-6" >
        <Spinner label="Loading profile&hellip;" />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" >
        <p className="text-sm" >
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
  const [university, setUniversity] = useState(() => canonicalizeUniversity(profile?.university ?? "") ?? "");
  const [avatar, setAvatar] = useState(profile?.avatar ?? "");
  const [skills, setSkills] = useState<SkillDisplay[]>(profile?.skills ?? []);
  const [links, setLinks] = useState<UserLink[]>(profile?.links ?? []);

  const profileKey = profile?.id;
  const [prevProfileKey, setPrevProfileKey] = useState(profileKey);
  if (profileKey && profileKey !== prevProfileKey) {
    setPrevProfileKey(profileKey);
    setName(profile.name);
    setDepartment(profile.department);
    setUniversity(canonicalizeUniversity(profile.university) ?? "");
    setAvatar(profile.avatar);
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
    const selectedUniversity = canonicalizeUniversity(university);
    if (!selectedUniversity) {
      toast.error("Choose your university from the list.");
      return;
    }
    savingRef.current = true;
    setSaving(true);

    try {
      await apiClient("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name, department, university: selectedUniversity, ...(avatar !== profile.avatar ? { avatar } : {}), skills: skills.filter((s) => s.label.trim()), links }),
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

  const skillNames = (allSkills ?? []).map((s) => s.name);

  return (
    <main className="min-h-screen">
      <div className="pb-wrap">
        <PageHeader title="Edit your profile" />

        <form onSubmit={handleSave} className="space-y-3">
          <Section title="About you" note="Shown on your public profile.">
            <div className="space-y-4">
              <AvatarPicker name={name} value={avatar} onChange={setAvatar} />
              <FormField label="Full name">
                <input aria-label="Full name" value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Department">
                  <input aria-label="Department" value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls} />
                </FormField>
                <FormField
                  label="University"
                  hint={
                    profile.university && !canonicalizeUniversity(profile.university)
                      ? "Your saved university isn't in the list. Choose the closest match or Other (not listed)."
                      : undefined
                  }
                >
                  <UniversitySelect value={university} onChange={setUniversity} className={`${inputCls} text-left`} />
                </FormField>
              </div>
            </div>
          </Section>

          <Section title="Skills" note="Matching roles are highlighted for you.">
            <div className="space-y-3">
              {skills.map((skill) => (
                <div key={skill.id} className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-48">
                    <Combobox label="Skill" value={skill.label} options={skillNames}
                      onChange={(v) => updateSkill(skill.id, "label", v)} />
                  </div>
                  <div role="group" aria-label="Level" className="pb-seg grid grid-cols-3 gap-1">
                    {PROFICIENCY_LEVELS.map((level) => (
                      <button key={level} type="button" aria-pressed={(skill.proficiency ?? "learning") === level}
                        onClick={() => updateSkill(skill.id, "proficiency", level)}>
                        {LEVEL_LABELS[level]}
                      </button>
                    ))}
                  </div>
                  <button type="button" aria-label="Remove skill" onClick={() => removeSkill(skill.id)} className="p-2 pb-btn-danger">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={addSkill} className="pb-btn pb-btn-line w-full">
                <Plus size={15} /> Add skill
              </button>
            </div>
          </Section>

          <Section title="Links" note="Where people can see your work.">
            <div className="space-y-3">
              {links.map((link, i) => (
                <div key={i} className="flex flex-wrap items-center gap-2">
                  <Select label="Link type" className="w-40!" value={link.platform}
                    options={LINK_PLATFORMS} onChange={(v) => updateLink(i, "platform", v)} />
                  <input aria-label="Link address" value={link.url} onChange={(e) => updateLink(i, "url", e.target.value)}
                    placeholder="https://" className="pb-control h-12 px-3 flex-1 min-w-48" />
                  <button type="button" aria-label="Remove link" onClick={() => removeLink(i)} className="p-2 pb-btn-danger">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={addLink} className="pb-btn pb-btn-line w-full">
                <Plus size={15} /> Add link
              </button>
            </div>
          </Section>

          <div className="flex justify-end pt-3">
            <PrimaryButton type="submit" disabled={saving} className="px-10">
              {saving ? (
                <>
                  <SpinnerIcon size={15} /> Saving…
                </>
              ) : (
                "Save changes"
              )}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </main>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-[18rem_1fr] gap-x-3 gap-y-px">
      <div className="pb-panel">
        <h2 className="pb-h2">{title}</h2>
        <p className="text-sm text-muted-text mt-1">{note}</p>
      </div>
      <div className="pb-panel">{children}</div>
    </section>
  );
}
