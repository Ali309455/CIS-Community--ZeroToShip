"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { PageLoader } from "@/components/shared/brand";
import { ProjectCard, ProjectGridSkeleton, UserAvatar } from "@/components/shared/ui";
import { useUserProfile } from "@/hooks/use-profile";
import { useProjects } from "@/hooks/use-projects";
import { useAuth } from "@/providers/auth-provider";
import { ShareProfile } from "@/components/profile/share-profile";

const LEVELS = { strong: "Strong", comfortable: "Comfortable", learning: "Learning" };

export default function UserProfile() {
  const username = useParams<{ username: string }>().username ?? "";
  const { profile } = useAuth();
  const { data: user, isLoading } = useUserProfile(username);
  const { data: allProjects, isLoading: projectsLoading } = useProjects();

  if (isLoading) return <PageLoader label="Loading profile" />;

  if (!user) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <p className="pb-h2">User not found</p>
      </main>
    );
  }

  const userProjects =
    allProjects?.filter((p) => user.projectIds?.includes(p.id) || p.team.some((m) => m.userId === username)) ?? [];
  const canMessage =
    !!profile && profile.id !== user.id && !!profile.projectIds?.some((id) => user.projectIds?.includes(id));

  return (
    <main className="min-h-screen">
      <div className="text-white" style={{ background: "var(--brand-navy)" }}>
        <div className="max-w-[80rem] mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row sm:items-center gap-6">
          <UserAvatar name={user.name} src={user.avatar} className="w-28 h-28 text-4xl" />
          <div className="flex-1 min-w-0">
            <h1 className="pb-h1 break-words">{user.name}</h1>
            <p className="text-lg">{[user.department, user.university].filter(Boolean).join(", ")}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3">
              {user.links.map((l, i) => (
                <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="pb-link">
                  {l.platform}
                </a>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 self-start sm:self-center">
            {profile?.id === username && (
              <Link href="/settings" className="pb-btn pb-btn-signal">Edit profile</Link>
            )}
            {canMessage && (
              <Link href={`/messages/${user.id}`} className="pb-btn pb-btn-signal">
                <MessageSquare size={15} /> Message
              </Link>
            )}
            <ShareProfile username={username} name={user.name} />
          </div>
        </div>
      </div>

      <div className="pb-wrap">
        <h2 className="pb-h2 mb-4">Skills</h2>
        {user.skills.length === 0 ? (
          <p className="text-muted-text mb-10">No skills added yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
            {user.skills.map((s) => (
              <div key={s.id} className={`pb-card p-5 min-h-28 flex flex-col justify-between gap-3 ${s.proficiency === "strong" ? "pb-match" : ""}`}>
                <p className="pb-h2 break-words">{s.label}</p>
                {s.proficiency && <p className="text-sm font-bold text-muted-text">{LEVELS[s.proficiency]}</p>}
              </div>
            ))}
          </div>
        )}

        <h2 className="pb-h2 mb-4">Projects</h2>
        {projectsLoading ? (
          <ProjectGridSkeleton count={3} />
        ) : userProjects.length === 0 ? (
          <p className="text-muted-text">No projects yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {userProjects.map((p) => (
              <ProjectCard key={p.id} project={p} role={p.team.find((m) => m.userId === username)?.role} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
