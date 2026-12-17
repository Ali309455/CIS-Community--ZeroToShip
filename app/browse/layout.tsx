import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse student projects and open roles",
  description:
    "Explore student side-projects on PeerBuild. Filter by skill, status and university to find a campus team that needs your skill.",
  alternates: { canonical: "/browse" },
  openGraph: {
    type: "website",
    url: "/browse",
    title: "Browse student projects and open roles | PeerBuild",
    description:
      "Explore student side-projects on PeerBuild. Filter by skill, status and university to find a campus team that needs your skill.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Browse student projects and open roles | PeerBuild",
    description:
      "Explore student side-projects on PeerBuild. Filter by skill, status and university to find a campus team that needs your skill.",
  },
};

export default function BrowseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
