"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { Models } from "appwrite";
import authService from "@/app/appwrite/auth";
import dbservice from "@/app/appwrite/dbservice";
import type { UserProfile, SkillDisplay, UserLink } from "@/lib/models";
import { setJWT, clearJWT } from "@/lib/jwt";

interface AuthContextValue {
  user: Models.User<Models.Preferences> | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  refreshUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function buildProfile(
  account: Models.User<Models.Preferences>,
  profileRow: Record<string, unknown> | null,
  skills: SkillDisplay[],
  links: UserLink[],
  projectIds: string[],
): UserProfile {
  return {
    id: account.$id,
    username: account.$id,
    name: account.name,
    email: account.email,
    department: (profileRow?.department as string) ?? "",
    university: (profileRow?.university as string) ?? "",
    skills,
    links,
    projectIds,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    const account = await authService.getCurrentUser();
    if (!account) {
      setUser(null);
      setProfile(null);
      return;
    }
    setUser(account);

    let profileRow = await dbservice.getUserProfile(account.$id);
    if (!profileRow) {
      await dbservice.createUserProfile(account.$id, {
        name: account.name,
        email: account.email ?? "",
        department: "",
        university: "",
      });
      profileRow = await dbservice.getUserProfile(account.$id);
    }

    const [userSkills, userLinks, memberships] = await Promise.all([
      dbservice.listUserSkills(account.$id),
      dbservice.listUserLinks(account.$id),
      dbservice.listMembershipsByUser(account.$id),
    ]);

    const skillsList = await dbservice.listSkills();
    const skillsMap = new Map(skillsList?.rows.map((s) => [s.$id, s]) ?? []);

    const skills: SkillDisplay[] = (userSkills?.rows ?? []).map((us) => {
      const skillRow = skillsMap.get(us.skillId);
      return {
        id: us.$id,
        label: skillRow?.name ?? us.skillId,
        proficiency: us.proficiencyLevel === "expert"
          ? "strong" as const
          : us.proficiencyLevel === "intermediate"
            ? "comfortable" as const
            : "learning" as const,
      };
    });

    const links: UserLink[] = (userLinks?.rows ?? []).map((l) => ({
      id: l.$id,
      platform: l.platform.charAt(0).toUpperCase() + l.platform.slice(1),
      url: l.url,
      icon: l.platform === "github" ? "github"
        : l.platform === "linkedin" ? "linkedin"
        : l.platform === "twitter" ? "twitter"
        : "globe",
    }));

    const projectIds = (memberships?.rows ?? []).map((m) => m.projectId);

    const p = buildProfile(account, (profileRow as unknown as Record<string, unknown>) ?? null, skills, links, projectIds);
    setProfile(p);

    authService.createJWT().then((jwt) => { if (jwt) setJWT(jwt); });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      setError(null);
      await refreshProfile();
    } catch (e) {
      console.error("Auth refresh error:", e);
      setError("Failed to load user session");
    } finally {
      setLoading(false);
    }
  }, [refreshProfile]);

  const logout = useCallback(async () => {
    await authService.logout();
    clearJWT();
    setUser(null);
    setProfile(null);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refreshUser(); }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, error, refreshUser, refreshProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
