import { getTables, databaseId, tableIds, Query, ID, listAll, listIn, findRow } from "../client";
import { HttpError, text } from "../http";
import { canonicalizeUniversity } from "@/lib/universities";
import { sortWorkHistory, workHistoryStatus } from "@/lib/work-history";
import { skillIdsByName } from "./skill.service";
import { listProfileReviews } from "./review.service";
import type {
  UserRow,
  UserLinkRow,
  UserSkillRow,
  SkillRow,
  ProjectMemberRow,
  ProjectRow,
  WorkHistoryRow,
} from "@/app/types";
import type { UserProfile, UserLink } from "@/lib/models";

const PLATFORMS = ["linkedin", "github", "portfolio", "twitter", "other"];
const TO_DB = { learning: "beginner", comfortable: "intermediate", strong: "expert" } as const;
const FROM_DB = { beginner: "learning", intermediate: "comfortable", expert: "strong" } as const;

const same = (a?: string | null, b?: string | null) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

/**
 * Creates the profile row the first time an account is seen. Returns true when it was just created.
 * Accounts that arrive already verified (Google, GitHub) are marked verified here too.
 */
export async function ensureProfile(account: { $id: string; name: string; email: string; emailVerification?: boolean }) {
  const existing = await findRow<UserRow>(tableIds.users, account.$id);
  if (existing) {
    if (account.emailVerification && !same(existing.verifiedEmail, existing.email)) {
      await getTables().updateRow({ databaseId, tableId: tableIds.users, rowId: account.$id, data: { verifiedEmail: existing.email } });
    }
    return false;
  }
  try {
    await getTables().createRow({
      databaseId,
      tableId: tableIds.users,
      rowId: account.$id,
      data: {
        name: account.name || account.email.split("@")[0] || "Student",
        email: account.email,
        department: "",
        university: "",
        ...(account.emailVerification ? { verifiedEmail: account.email } : {}),
      },
    });
    return true;
  } catch (error) {
    if ((error as { code?: number }).code !== 409) throw error; // created by a parallel request
    return false; // created by a parallel request
  }
}

/** Stops people with an unconfirmed email from posting or applying. */
export async function assertEmailVerified(userId: string) {
  const user = await findRow<UserRow>(tableIds.users, userId);
  if (!user || !same(user.verifiedEmail, user.email)) {
    throw new HttpError(403, "Confirm your email first. Use the banner at the top of the page to get a link.");
  }
}

/** Marks an address confirmed, if it is still the one on the account. */
export async function markEmailVerified(userId: string, email: string) {
  const user = await findRow<UserRow>(tableIds.users, userId);
  if (!user || !same(user.email, email)) {
    throw new HttpError(400, "This link is for an email address that is no longer on your account.");
  }
  if (!same(user.verifiedEmail, user.email)) {
    await getTables().updateRow({ databaseId, tableId: tableIds.users, rowId: userId, data: { verifiedEmail: user.email } });
  }
}

export async function getUserProfile(userId: string, includeEmail = false): Promise<UserProfile> {
  const user = await findRow<UserRow>(tableIds.users, userId);
  if (!user) throw new HttpError(404, "User not found");

  const byUser = [Query.equal("userId", userId)];
  const [userSkills, userLinks, memberships, owned, historyRows] = await Promise.all([
    listAll<UserSkillRow>(tableIds.userSkills, byUser),
    listAll<UserLinkRow>(tableIds.userLinks, byUser),
    listAll<ProjectMemberRow>(tableIds.projectMembers, byUser),
    listAll<ProjectRow>(tableIds.projects, [Query.equal("ownerId", userId)]),
    listAll<WorkHistoryRow>(tableIds.workHistory, [Query.equal("userId", userId)]),
  ]);
  const historyProjectIds = [...new Set(historyRows.map((row) => row.projectId))];
  const [skills, historyProjects, reviews] = await Promise.all([
    listIn<SkillRow>(tableIds.skills, "$id", userSkills.map((s) => s.skillId)),
    listIn<ProjectRow>(tableIds.projects, "$id", historyProjectIds),
    listProfileReviews(userId, historyRows),
  ]);
  const skillMap = new Map(skills.map((s) => [s.$id, s.name]));
  const historyProjectMap = new Map(historyProjects.map((project) => [project.$id, project]));
  const experience = sortWorkHistory(
    historyRows.map((row) => {
      const project = historyProjectMap.get(row.projectId);
      return {
        id: row.$id,
        projectId: row.projectId,
        projectTitle: project?.title ?? row.projectTitle,
        role: row.role,
        ownerId: row.ownerId,
        ownerName: project?.ownerName ?? row.ownerName,
        startedAt: row.startedAt,
        endedAt: row.endedAt?.trim() || null,
        status: workHistoryStatus(row.active, !!project, project?.status ?? null),
        projectExists: !!project,
      };
    }),
  );

  return {
    id: user.$id,
    username: user.$id,
    name: user.name,
    email: includeEmail ? user.email : "",
    department: user.department ?? "",
    university: canonicalizeUniversity(user.university ?? "") ?? user.university ?? "",
    avatar: user.avatar ?? "",
    emailVerified: same(user.verifiedEmail, user.email),
    skills: userSkills.map((s) => ({
      id: s.$id,
      label: skillMap.get(s.skillId) ?? "Other",
      proficiency: FROM_DB[s.proficiencyLevel],
    })),
    links: userLinks.map((l): UserLink => ({
      id: l.$id,
      platform:
        { github: "GitHub", linkedin: "LinkedIn", twitter: "Twitter", portfolio: "Portfolio", other: "Other" }[
          l.platform
        ] ?? "Other",
      url: l.url,
      icon: l.platform === "other" || l.platform === "portfolio" ? "globe" : l.platform,
    })),
    projectIds: [...new Set([...owned.map((p) => p.$id), ...memberships.map((m) => m.projectId)])],
    experience,
    reviews,
  };
}

/** Makes the stored rows match `rows`, touching only what changed (each write is a slow round trip). */
async function replaceRows(tableId: string, userId: string, rows: Record<string, unknown>[]) {
  const keyOf = (r: Record<string, unknown>) => JSON.stringify([r.platform, r.url, r.skillId, r.proficiencyLevel]);
  const old = await listAll(tableId, [Query.equal("userId", userId)]);
  const wanted = new Set(rows.map(keyOf));
  const kept = new Set<string>();
  const stale = old.filter((row) => {
    const key = keyOf(row as unknown as Record<string, unknown>);
    if (wanted.has(key) && !kept.has(key)) return !kept.add(key); // keep the first match only
    return true;
  });
  const fresh = rows.filter((r) => !kept.has(keyOf(r)));
  await Promise.all([
    ...stale.map((row) => getTables().deleteRow({ databaseId, tableId, rowId: row.$id })),
    ...fresh.map((data) =>
      getTables().createRow({ databaseId, tableId, rowId: ID.unique(), data: { userId, ...data } }),
    ),
  ]);
}

/** Updates only the fields that are present. Everything is validated before any write. */
export async function updateProfile(userId: string, body: Record<string, unknown>) {
  const data: Record<string, string> = {};
  if (body.name !== undefined) data.name = text(body.name, "Name", 128);
  if (body.department !== undefined) data.department = text(body.department, "Department", 128, false);
  if (body.university !== undefined) {
    const raw = text(body.university, "University", 128, false);
    const university = canonicalizeUniversity(raw);
    if (!university) throw new HttpError(400, "Choose a university from the list");
    data.university = university;
  }

  if (body.avatar !== undefined) {
    const avatar = typeof body.avatar === "string" ? body.avatar : "";
    // Only small images the app itself produced, so nothing else can be stored here.
    if (avatar && (avatar.length > 150_000 || !/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(avatar))) {
      throw new HttpError(400, "That photo could not be used. Pick another image.");
    }
    data.avatar = avatar;
  }

  let links: { platform: string; url: string }[] | null = null;
  if (Array.isArray(body.links)) {
    links = (body.links as Record<string, unknown>[])
      .filter((l) => typeof l?.url === "string" && l.url.trim())
      .slice(0, 10)
      .map((l) => {
        const url = text(l.url, "Link", 2000);
        // Only web links: blocks javascript: URLs on public profiles.
        if (!/^https?:\/\//i.test(url)) throw new HttpError(400, "Links must start with http:// or https://");
        const platform = String(l.platform ?? "").toLowerCase();
        return { platform: PLATFORMS.includes(platform) ? platform : "other", url };
      });
  }

  let wanted: { name: string; level: string }[] | null = null;
  if (Array.isArray(body.skills)) {
    wanted = (body.skills as Record<string, unknown>[])
      .filter((s) => typeof s?.label === "string" && s.label.trim())
      .slice(0, 30)
      .map((s) => ({
        name: text(s.label, "Skill", 64),
        level: TO_DB[s.proficiency as keyof typeof TO_DB] ?? "beginner",
      }));
  }

  if (Object.keys(data).length) {
    await getTables().updateRow({ databaseId, tableId: tableIds.users, rowId: userId, data });
  }
  if (links) await replaceRows(tableIds.userLinks, userId, links);
  if (wanted) {
    const ids = await skillIdsByName(wanted.map((s) => s.name));
    const rows = new Map<string, { skillId: string; proficiencyLevel: string }>();
    for (const s of wanted) {
      const skillId = ids.get(s.name.toLowerCase())!;
      rows.set(skillId, { skillId, proficiencyLevel: s.level });
    }
    await replaceRows(tableIds.userSkills, userId, [...rows.values()]);
  }
  return getUserProfile(userId, true);
}
