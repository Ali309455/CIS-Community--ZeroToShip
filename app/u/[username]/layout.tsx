import type { Metadata } from "next";
import { getUserForSeo } from "@/lib/seo-data";
import { absoluteUrl, jsonLdString, SITE_NAME, trimDescription } from "@/lib/seo";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;

  try {
    const user = await getUserForSeo(username);
    const details = [user.department, user.university].filter(Boolean).join(", ");
    const skills = user.skills.slice(0, 8).map((skill) => skill.label).join(", ");
    const description = trimDescription(
      `${user.name}${details ? ` — ${details}` : ""} on PeerBuild.${skills ? ` Skills: ${skills}.` : ""} See their student projects and open roles.`,
    );

    return {
      title: user.name,
      description,
      keywords: [
        user.name,
        ...user.skills.map((skill) => skill.label),
        ...(user.university ? [user.university] : []),
        "student profile",
        "PeerBuild",
      ],
      alternates: { canonical: `/u/${user.username}` },
      openGraph: {
        type: "profile",
        url: `/u/${user.username}`,
        siteName: SITE_NAME,
        title: `${user.name} | PeerBuild`,
        description,
      },
      twitter: {
        card: "summary_large_image",
        title: `${user.name} | PeerBuild`,
        description,
      },
    };
  } catch {
    return {
      title: "Profile not found",
      robots: { index: false, follow: false },
    };
  }
}

export default async function ProfileLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { username } = await params;

  let structuredData: string | null = null;
  try {
    const user = await getUserForSeo(username);
    const sameAs = user.links.map((link) => link.url).filter((url) => /^https?:\/\//i.test(url));
    structuredData = jsonLdString({
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${absoluteUrl(`/u/${user.username}`)}#person`,
      name: user.name,
      url: absoluteUrl(`/u/${user.username}`),
      ...(user.department ? { jobTitle: user.department } : {}),
      ...(user.university
        ? { affiliation: { "@type": "CollegeOrUniversity", name: user.university } }
        : {}),
      ...(user.skills.length ? { knowsAbout: user.skills.map((skill) => skill.label) } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    });
  } catch {
    // Missing profile: the page itself renders the not-found state.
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
