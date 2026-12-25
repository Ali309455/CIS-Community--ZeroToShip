"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { MessageSquare, Trash2 } from "lucide-react";
import { PageLoader } from "@/components/shared/brand";
import { ConfirmButton } from "@/components/shared/confirm";
import { UserAvatar } from "@/components/shared/ui";
import { useUserProfile } from "@/hooks/use-profile";
import { useDeleteReview } from "@/hooks/use-reviews";
import { formatDate } from "@/lib/format";
import type { WorkHistoryStatus } from "@/lib/models";
import { useAuth } from "@/providers/auth-provider";
import { ShareProfile } from "@/components/profile/share-profile";

const LEVELS = { strong: "Strong", comfortable: "Comfortable", learning: "Learning" };

const EXPERIENCE_META: Record<WorkHistoryStatus, { label: string; bg: string; fg: string }> = {
  current: { label: "Current", bg: "var(--tint)", fg: "var(--signal-text)" },
  completed: { label: "Completed", bg: "color-mix(in srgb, var(--growth) 16%, transparent)", fg: "var(--growth)" },
  past: { label: "Past", bg: "var(--raise)", fg: "var(--ink)" },
};

export default function UserProfile() {
  const username = useParams<{ username: string }>().username ?? "";
  const { profile } = useAuth();
  const { data: user, isLoading } = useUserProfile(username);
  const removeReview = useDeleteReview();

  if (isLoading) return <PageLoader label="Loading profile" />;

  if (!user) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <p className="pb-h2">User not found</p>
      </main>
    );
  }

  const isOwnProfile = profile?.id === user.id;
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
            {isOwnProfile && (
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

        <h2 className="pb-h2 mb-4">Experience</h2>
        {user.experience.length === 0 ? (
          <p className="text-muted-text mb-10">No work history yet. Join or create a project to start building it.</p>
        ) : (
          <div className="space-y-3 mb-10">
            {user.experience.map((entry) => {
              const meta = EXPERIENCE_META[entry.status];
              return (
                <article key={entry.id} className={`pb-card p-5 ${entry.status === "current" ? "pb-match" : ""}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: "var(--signal-text)" }}
                      >
                        {entry.role}
                      </p>
                      <h3 className="pb-h2 break-words mt-1">{entry.projectTitle}</h3>
                    </div>
                    <span
                      className="inline-flex items-center shrink-0 text-xs font-bold px-2.5 py-1"
                      style={{ background: meta.bg, color: meta.fg }}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-sm text-muted-text mt-2">Owner: {entry.ownerName}</p>
                  <p className="text-sm text-muted-text mt-0.5">
                    {entry.endedAt
                      ? `${formatDate(entry.startedAt)} – ${formatDate(entry.endedAt)}`
                      : `Started ${formatDate(entry.startedAt)}`}
                  </p>
                  {entry.projectExists && (
                    <Link href={`/projects/${entry.projectId}`} className="pb-link inline-block mt-3 text-sm">
                      View project
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <h2 className="pb-h2 mb-4">Reviews</h2>
        {user.reviews.length === 0 ? (
          <p className="text-muted-text">
            {isOwnProfile
              ? "No reviews yet. Project owners and teammates can review you from the team workspace."
              : "No reviews yet."}
          </p>
        ) : (
          <div className="space-y-3">
            {user.reviews.map((review) => (
              <article key={review.id} className="pb-card p-5">
                <div className="flex items-start gap-3">
                  <UserAvatar
                    name={review.reviewerName}
                    src={review.reviewerAvatar}
                    className="w-10 h-10 text-xs shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/u/${review.reviewerId}`} className="font-bold hover:underline">
                          {review.reviewerName}
                        </Link>
                        <p className="text-xs text-muted-text mt-0.5 break-words">
                          {review.reviewerRole} · {review.projectTitle}
                        </p>
                      </div>
                      <span className="text-xs text-muted-text shrink-0">{formatDate(review.createdAt)}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap break-words">{review.body}</p>
                    {review.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {review.skills.map((skill) => (
                          <span key={skill} className="pb-chip inline-flex text-xs">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                    {isOwnProfile && (
                      <div className="mt-3 flex justify-end">
                        <ConfirmButton
                          title="Remove this review?"
                          description="It will be removed from your profile."
                          action="Remove"
                          disabled={removeReview.isPending}
                          onConfirm={() =>
                            removeReview.mutate({ projectId: review.projectId, reviewId: review.id })
                          }
                          className="inline-flex items-center gap-1 text-xs font-bold text-muted-text hover:text-[var(--alert)]"
                        >
                          <Trash2 size={13} /> Remove
                        </ConfirmButton>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
