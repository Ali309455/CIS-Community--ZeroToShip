"use client";

import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { PageHeader, FormField, PrimaryButton, inputCls, inputStyle, Spinner } from "@/components/shared/ui";
import { useAuth } from "@/providers/auth-provider";
import { useSkills } from "@/hooks/use-skills";
import authService from "@/app/appwrite/auth";
import dbservice from "@/app/appwrite/dbservice";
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

const proficiencyMap: Record<string, string> = {
  learning: "beginner",
  comfortable: "intermediate",
  strong: "expert",
};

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
        <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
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
  const [saved, setSaved] = useState(false);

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await authService.updateName(name);
      await dbservice.updateUserProfile(profile.id, {
        name,
        email: profile.email,
        department,
        university,
      });

      const existingSkills = (await dbservice.listUserSkills(profile.id))?.rows ?? [];
      for (const s of existingSkills) {
        await dbservice.removeUserSkill(s.$id);
      }
      for (const s of skills) {
        if (!s.label) continue;
        let skillRow = allSkills?.find((sk) => sk.name === s.label);
        if (!skillRow) {
          const created = await dbservice.createSkill({ name: s.label, category: "Other" });
          if (created) skillRow = { id: created.$id, name: created.name, category: created.category };
        }
        if (skillRow) {
          await dbservice.addUserSkill({
            userId: profile.id,
            skillId: skillRow.id,
            proficiencyLevel: proficiencyMap[s.proficiency ?? "learning"] as "beginner" | "intermediate" | "expert",
          });
        }
      }

      const existingLinks = (await dbservice.listUserLinks(profile.id))?.rows ?? [];
      for (const l of existingLinks) {
        await dbservice.deleteUserLink(l.$id);
      }
      for (const link of links) {
        if (link.url) {
          const plat = link.platform.toLowerCase();
          const platform = (["github", "linkedin", "portfolio", "twitter", "other"].includes(plat) ? plat : "other") as "linkedin" | "github" | "portfolio" | "twitter" | "other";
          await dbservice.addUserLink({
            userId: profile.id,
            platform: ["github", "linkedin", "portfolio", "twitter", "other"].includes(platform)
              ? platform : "other",
            url: link.url,
          });
        }
      }

      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      alert("Failed to save settings. Please try again.");
    }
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
                  <input
                    value={skill.label}
                    onChange={(e) => updateSkill(skill.id, "label", e.target.value)}
                    placeholder="Type a skill or select one…"
                    list={`skill-list-${skill.id}`}
                    className={inputCls}
                    style={inputStyle}
                  />
                  <datalist id={`skill-list-${skill.id}`}>
                    {(allSkills ?? []).map((s) => <option key={s.id} value={s.name} />)}
                  </datalist>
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
                <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <select
                      value={link.platform}
                      onChange={(e) => updateLink(i, "platform", e.target.value)}
                      className={`${inputCls} sm:w-1/2`}
                      style={{ ...inputStyle, appearance: "none" }}
                    >
                      {LINK_PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                    </select>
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
