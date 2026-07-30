import { getTables, databaseId, tableIds, Query } from "../client";
import type {
  UserRow,
  UserLinkRow,
  UserSkillRow,
  SkillRow,
  ProjectMemberRow,
  ProjectRow,
} from "@/app/types";
import type { UserProfile, SkillDisplay, UserLink } from "@/lib/models";

function makeInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const user = await getTables().getRow<UserRow>({
      databaseId,
      tableId: tableIds.users,
      rowId: userId,
    });

    const [userSkills, userLinks, memberships] = await Promise.all([
      getTables().listRows<UserSkillRow>({
        databaseId,
        tableId: tableIds.userSkills,
        queries: [Query.equal("userId", userId)],
      }),
      getTables().listRows<UserLinkRow>({
        databaseId,
        tableId: tableIds.userLinks,
        queries: [Query.equal("userId", userId)],
      }),
      getTables().listRows<ProjectMemberRow>({
        databaseId,
        tableId: tableIds.projectMembers,
        queries: [Query.equal("userId", userId)],
      }),
    ]);

    const skillIds = [...new Set(userSkills.rows.map((us) => us.skillId))];
    let skillsMap = new Map<string, string>();
    if (skillIds.length > 0) {
      const skillsResult = await getTables().listRows<SkillRow>({
        databaseId,
        tableId: tableIds.skills,
        queries: [Query.equal("$id", skillIds)],
      });
      for (const s of skillsResult.rows) {
        skillsMap.set(s.$id, s.name);
      }
    }

    const skills: SkillDisplay[] = userSkills.rows.map((us) => ({
      id: us.$id,
      label: skillsMap.get(us.skillId) ?? us.skillId,
      proficiency: us.proficiencyLevel === "expert"
        ? "strong" as const
        : us.proficiencyLevel === "intermediate"
          ? "comfortable" as const
          : "learning" as const,
    }));

    const links: UserLink[] = userLinks.rows.map((l) => ({
      id: l.$id,
      platform: l.platform.charAt(0).toUpperCase() + l.platform.slice(1),
      url: l.url,
      icon: l.platform === "github" ? "github"
        : l.platform === "linkedin" ? "linkedin"
        : l.platform === "twitter" ? "twitter"
        : "globe",
    }));

    const projectIds = memberships.rows.map((m) => m.projectId);

    return {
      id: user.$id,
      username: user.$id,
      name: user.name,
      email: user.email,
      department: user.department,
      university: user.university,
      skills,
      links,
      projectIds,
    };
  } catch {
    return null;
  }
}
