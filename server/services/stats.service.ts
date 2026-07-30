import { getTables, databaseId, tableIds, Query } from "../client";
import type { ProjectRow, ApplicationRow } from "@/app/types";
import type { DashboardStats } from "@/lib/models";

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const ownedProjects = await getTables().listRows<ProjectRow>({
    databaseId,
    tableId: tableIds.projects,
    queries: [Query.equal("ownerId", userId)],
  });

  const activeProjects = ownedProjects.rows.filter(
    (p) => p.status !== "completed",
  ).length;

  const sentResult = await getTables().listRows<ApplicationRow>({
    databaseId,
    tableId: tableIds.applications,
    queries: [Query.equal("applicantId", userId)],
  });

  const applicationsSent = sentResult.rows.length;

  const ownedProjectIds = ownedProjects.rows.map((p) => p.$id);
  let applicationsReceived = 0;
  let pendingReceived = 0;

  if (ownedProjectIds.length > 0) {
    const receivedResult = await getTables().listRows<ApplicationRow>({
      databaseId,
      tableId: tableIds.applications,
      queries: [Query.equal("projectId", ownedProjectIds)],
    });

    applicationsReceived = receivedResult.rows.length;
    pendingReceived = receivedResult.rows.filter(
      (a) => a.status === "pending",
    ).length;
  }

  return {
    activeProjects,
    applicationsSent,
    applicationsReceived,
    pendingReceived,
  };
}
