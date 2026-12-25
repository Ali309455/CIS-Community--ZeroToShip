import { getTables, databaseId, tableIds, Query, ID, listAll, listIn, findRow } from "../client";
import { HttpError, text } from "../http";
import { isMockProjectId } from "@/mocks/ids";
import { REVIEW_MAX_LENGTH, normalizeReviewSkills, parseReviewSkills } from "@/lib/reviews";
import { findWorkHistory } from "./history.service";
import { notify } from "./notification.service";
import type {
  ProjectRow,
  ProjectMemberRow,
  ReviewRow,
  SkillRow,
  UserRow,
  UserSkillRow,
  WorkHistoryRow,
} from "@/app/types";
import type { Review } from "@/lib/models";

async function getProjectForReview(projectId: string): Promise<ProjectRow> {
  if (isMockProjectId(projectId)) throw new HttpError(404, "Sample projects don't have reviews");
  const project = await findRow<ProjectRow>(tableIds.projects, projectId);
  if (!project) throw new HttpError(404, "Project not found");
  return project;
}

async function skillNamesFor(userId: string): Promise<string[]> {
  const userSkills = await listAll<UserSkillRow>(tableIds.userSkills, [Query.equal("userId", userId)]);
  if (!userSkills.length) return [];
  const skills = await listIn<SkillRow>(tableIds.skills, "$id", userSkills.map((row) => row.skillId));
  return skills.map((skill) => skill.name);
}

async function hydrateReviews(rows: ReviewRow[], projectTitles: Map<string, string>): Promise<Review[]> {
  if (!rows.length) return [];
  const userIds = [...new Set(rows.flatMap((row) => [row.reviewerId, row.revieweeId]))];
  const users = await listIn<UserRow>(tableIds.users, "$id", userIds);
  const userMap = new Map(users.map((user) => [user.$id, user]));

  return rows.map((row) => {
    const reviewer = userMap.get(row.reviewerId);
    const reviewee = userMap.get(row.revieweeId);
    return {
      id: row.$id,
      projectId: row.projectId,
      projectTitle: projectTitles.get(row.projectId) ?? "Project",
      reviewerId: row.reviewerId,
      reviewerName: reviewer?.name ?? "Former member",
      reviewerRole: row.reviewerRole || "Teammate",
      ...(reviewer?.avatar ? { reviewerAvatar: reviewer.avatar } : {}),
      revieweeId: row.revieweeId,
      revieweeName: reviewee?.name ?? "Former member",
      body: row.body,
      skills: parseReviewSkills(row.skills),
      createdAt: row.$createdAt,
      updatedAt: row.$updatedAt,
    };
  });
}

export async function listProjectReviews(project: ProjectRow): Promise<Review[]> {
  const rows = await listAll<ReviewRow>(tableIds.reviews, [
    Query.equal("projectId", project.$id),
    Query.orderDesc("$createdAt"),
  ]);
  return hydrateReviews(rows, new Map([[project.$id, project.title]]));
}

export async function listProfileReviews(userId: string, historyRows: WorkHistoryRow[]): Promise<Review[]> {
  const rows = await listAll<ReviewRow>(tableIds.reviews, [
    Query.equal("revieweeId", userId),
    Query.orderDesc("$createdAt"),
  ]);
  if (!rows.length) return [];
  const titles = new Map<string, string>();
  for (const row of historyRows) {
    if (row.userId === userId) titles.set(row.projectId, row.projectTitle);
  }
  return hydrateReviews(rows, titles);
}

async function projectTitleForReview(row: ReviewRow): Promise<string> {
  const project = await findRow<ProjectRow>(tableIds.projects, row.projectId);
  if (project) return project.title;
  const history = await findWorkHistory(row.projectId, row.revieweeId);
  return history?.projectTitle ?? "Project";
}

/** A project owner or current/former member can review a teammate from the same project. */
export async function createReview(projectId: string, reviewerId: string, body: Record<string, unknown>): Promise<Review> {
  const project = await getProjectForReview(projectId);
  const revieweeId = text(body.revieweeId, "Teammate", 36);
  if (revieweeId === reviewerId) throw new HttpError(400, "You can't review yourself");
  const reviewBody = text(body.body, "Review", REVIEW_MAX_LENGTH);

  const [members, historyRows, existing] = await Promise.all([
    listAll<ProjectMemberRow>(tableIds.projectMembers, [Query.equal("projectId", projectId)]),
    listAll<WorkHistoryRow>(tableIds.workHistory, [Query.equal("projectId", projectId)]),
    listAll<ReviewRow>(tableIds.reviews, [
      Query.equal("projectId", projectId),
      Query.equal("reviewerId", reviewerId),
      Query.equal("revieweeId", revieweeId),
    ]),
  ]);
  const participants = new Set([
    project.ownerId,
    ...members.map((member) => member.userId),
    ...historyRows.map((row) => row.userId),
  ]);
  if (!participants.has(reviewerId)) {
    throw new HttpError(403, "You can only review teammates from this project");
  }
  if (!participants.has(revieweeId)) {
    throw new HttpError(400, "That teammate isn't part of this project");
  }
  if (existing.length) {
    throw new HttpError(409, "You already reviewed this teammate for this project. Edit your review instead.");
  }

  const allowedSkills = await skillNamesFor(revieweeId);
  const normalized = normalizeReviewSkills(body.skills, allowedSkills);
  if (normalized.invalid) throw new HttpError(400, normalized.invalid);

  const reviewerRole =
    reviewerId === project.ownerId
      ? "Owner"
      : members.find((member) => member.userId === reviewerId)?.role ??
        historyRows.find((row) => row.userId === reviewerId)?.role ??
        "Teammate";

  const row = await getTables().createRow<ReviewRow>({
    databaseId,
    tableId: tableIds.reviews,
    rowId: ID.unique(),
    data: {
      projectId,
      reviewerId,
      revieweeId,
      reviewerRole,
      body: reviewBody,
      skills: JSON.stringify(normalized.skills),
    },
  });

  const reviewer = await findRow<UserRow>(tableIds.users, reviewerId);
  await notify({
    userId: revieweeId,
    type: "review_received",
    title: `${reviewer?.name ?? "A teammate"} reviewed you`,
    body: `They left a review for your work on ${project.title}.`,
    href: `/u/${revieweeId}`,
  });

  return (await hydrateReviews([row], new Map([[projectId, project.title]])))[0];
}

export async function updateReview(
  projectId: string,
  reviewId: string,
  actorId: string,
  body: Record<string, unknown>,
): Promise<Review> {
  const row = await findRow<ReviewRow>(tableIds.reviews, reviewId);
  if (!row || row.projectId !== projectId) throw new HttpError(404, "Review not found");
  if (row.reviewerId !== actorId) throw new HttpError(403, "Only the author can edit this review");

  const reviewBody = body.body === undefined ? row.body : text(body.body, "Review", REVIEW_MAX_LENGTH);
  const currentSkills = parseReviewSkills(row.skills);
  const normalized =
    body.skills === undefined
      ? { skills: currentSkills, invalid: null }
      : normalizeReviewSkills(body.skills, await skillNamesFor(row.revieweeId), currentSkills);
  if (normalized.invalid) throw new HttpError(400, normalized.invalid);

  const updated = await getTables().updateRow<ReviewRow>({
    databaseId,
    tableId: tableIds.reviews,
    rowId: reviewId,
    data: { body: reviewBody, skills: JSON.stringify(normalized.skills) },
  });
  return (await hydrateReviews([updated], new Map([[projectId, await projectTitleForReview(row)]])))[0];
}

export async function deleteReview(projectId: string, reviewId: string, actorId: string) {
  const row = await findRow<ReviewRow>(tableIds.reviews, reviewId);
  if (!row || row.projectId !== projectId) throw new HttpError(404, "Review not found");
  if (actorId !== row.reviewerId && actorId !== row.revieweeId) {
    throw new HttpError(403, "Only the reviewer or the profile owner can remove this review");
  }
  await getTables().deleteRow({ databaseId, tableId: tableIds.reviews, rowId: reviewId });
  return { ok: true };
}
