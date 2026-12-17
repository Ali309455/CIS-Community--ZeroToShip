import type { Metadata } from "next";
import { getProjectForSeo } from "@/lib/seo-data";
import { absoluteUrl, jsonLdString, SITE_NAME, trimDescription } from "@/lib/seo";

type Props = { params: Promise<{ projectId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params;

  try {
    const project = await getProjectForSeo(projectId);
    const openRoles = project.needs.filter((need) => need.spotsOpen > 0);
    const roleText = openRoles.length
      ? ` Open roles: ${openRoles.slice(0, 5).map((need) => need.skill).join(", ")}.`
      : "";
    const description = trimDescription(
      `${project.title} — a student project by ${project.ownerName}. ${project.description}${roleText}`,
    );

    return {
      title: project.title,
      description,
      keywords: [
        ...project.skills,
        "student project",
        "campus project",
        "open roles",
        "find teammates",
        project.ownerName,
      ],
      alternates: { canonical: `/projects/${project.id}` },
      openGraph: {
        type: "article",
        url: `/projects/${project.id}`,
        siteName: SITE_NAME,
        title: project.title,
        description,
      },
      twitter: {
        card: "summary_large_image",
        title: project.title,
        description,
      },
    };
  } catch {
    return {
      title: "Project not found",
      robots: { index: false, follow: false },
    };
  }
}

export default async function ProjectLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { projectId } = await params;

  let structuredData: string | null = null;
  try {
    const project = await getProjectForSeo(projectId);
    structuredData = jsonLdString({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Project",
          "@id": `${absoluteUrl(`/projects/${project.id}`)}#project`,
          name: project.title,
          description: project.description,
          url: absoluteUrl(`/projects/${project.id}`),
          founder: { "@type": "Person", name: project.ownerName },
          member: project.team.map((member) => ({ "@type": "Person", name: member.name })),
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Browse projects", item: absoluteUrl("/browse") },
            { "@type": "ListItem", position: 3, name: project.title, item: absoluteUrl(`/projects/${project.id}`) },
          ],
        },
      ],
    });
  } catch {
    // Missing project: the page itself renders the not-found state.
  }

  return (
    <>
      {structuredData && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      )}
      {children}
    </>
  );
}
