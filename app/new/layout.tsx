import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Post a student project",
  description:
    "Post what you're building on PeerBuild, list the roles you still need, and let students with those skills apply to join your team.",
  robots: { index: false, follow: false },
};

export default function NewProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
