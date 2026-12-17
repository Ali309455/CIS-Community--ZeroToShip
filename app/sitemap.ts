import type { MetadataRoute } from "next";
import { listAll, Query, tableIds } from "@/server/client";
import { absoluteUrl } from "@/lib/seo";
import type { ProjectRow, UserRow } from "@/app/types";

// Rebuild hourly. The public pages change as students post projects and update profiles.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/browse"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
  ];

  try {
    const [projects, users] = await Promise.all([
      listAll<ProjectRow>(tableIds.projects, [Query.orderDesc("$updatedAt")]),
      listAll<UserRow>(tableIds.users, [Query.orderDesc("$updatedAt")]),
    ]);

    return [
      ...staticRoutes,
      ...projects.map((project) => ({
        url: absoluteUrl(`/projects/${project.$id}`),
        lastModified: project.$updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...users.map((user) => ({
        url: absoluteUrl(`/u/${user.$id}`),
        lastModified: user.$updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    // Never break the sitemap (or a build without database credentials) over the dynamic entries.
    return staticRoutes;
  }
}
