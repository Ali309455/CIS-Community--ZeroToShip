import { tableIds, Query, listAll, listIn } from "../client";
import type { ProjectRow, ApplicationRow } from "@/app/types";
import type { DashboardStats } from "@/lib/models";

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const [owned, sent] = await Promise.all([
    listAll<ProjectRow>(tableIds.projects, [Query.equal("ownerId", userId)]),
    listAll<ApplicationRow>(tableIds.applications, [Query.equal("applicantId", userId)]),
  ]);
  const received = await listIn<ApplicationRow>(tableIds.applications, "projectId", owned.map((p) => p.$id));

  return {
    activeProjects: owned.filter((p) => p.status !== "completed").length,
    applicationsSent: sent.length,
    applicationsReceived: received.length,
    pendingReceived: received.filter((a) => a.status === "pending").length,
  };
}
