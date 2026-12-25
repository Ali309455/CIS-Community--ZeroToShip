"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Award, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/shared/confirm";
import { SpinnerIcon, UserAvatar } from "@/components/shared/ui";
import { useUserProfile } from "@/hooks/use-profile";
import { useDeleteReview, useSaveReview } from "@/hooks/use-reviews";
import { MAX_REVIEW_SKILLS, REVIEW_MAX_LENGTH } from "@/lib/reviews";
import type { Review, TeamMember } from "@/lib/models";

export function ReviewDialog({
  projectId,
  projectTitle,
  reviewee,
  existing,
  onClose,
}: {
  projectId: string;
  projectTitle: string;
  reviewee: TeamMember | null;
  existing?: Review;
  onClose: () => void;
}) {
  const { data: profile, isLoading: profileLoading } = useUserProfile(reviewee?.userId ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(existing?.skills ?? []);
  const save = useSaveReview(projectId);
  const remove = useDeleteReview();

  const skillOptions: string[] = [];
  const seen = new Set<string>();
  for (const name of [
    ...(profile?.skills.map((skill) => skill.label) ?? []),
    ...(existing?.skills ?? []),
    ...selectedSkills,
  ]) {
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    skillOptions.push(name);
  }

  const toggleSkill = (name: string) => {
    const selected = selectedSkills.some((skill) => skill.toLowerCase() === name.toLowerCase());
    if (selected) {
      setSelectedSkills(selectedSkills.filter((skill) => skill.toLowerCase() !== name.toLowerCase()));
      return;
    }
    if (selectedSkills.length >= MAX_REVIEW_SKILLS) {
      toast.error(`Choose up to ${MAX_REVIEW_SKILLS} skills`);
      return;
    }
    setSelectedSkills([...selectedSkills, name]);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reviewee || save.isPending) return;
    save.mutate(
      { reviewId: existing?.id, revieweeId: reviewee.userId, body: body.trim(), skills: selectedSkills },
      { onSuccess: () => onClose() },
    );
  };

  const removeReview = () => {
    if (!existing || remove.isPending) return;
    remove.mutate({ projectId, reviewId: existing.id }, { onSuccess: () => onClose() });
  };

  return (
    <Dialog.Root
      open={!!reviewee}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="pb-fade fixed inset-0 z-[70] bg-[rgba(3,10,22,0.6)]" />
        <Dialog.Content className="pb-dialog fixed left-1/2 top-1/2 z-[70] w-[calc(100vw-2rem)] max-w-lg max-h-[90vh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 border bg-surface text-ink p-6 shadow-2xl">
          {reviewee && (
            <>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar name={reviewee.name} src={reviewee.avatar} className="w-10 h-10 text-xs shrink-0" />
                  <div className="min-w-0">
                    <Dialog.Title
                      className="flex items-center gap-1.5 text-lg font-bold leading-tight"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      <Award size={16} style={{ color: "var(--signal-text)" }} />
                      {existing ? "Edit review" : "Review teammate"}
                    </Dialog.Title>
                    <Dialog.Description className="text-sm text-muted-text mt-0.5 break-words">
                      {reviewee.name} · {reviewee.role} on {projectTitle}
                    </Dialog.Description>
                  </div>
                </div>
                <Dialog.Close asChild>
                  <button type="button" className="p-1.5 text-muted-text hover:opacity-70" aria-label="Close review dialog">
                    <X size={18} />
                  </button>
                </Dialog.Close>
              </div>

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label htmlFor={`review-body-${reviewee.userId}`} className="block text-xs font-bold mb-1.5">
                    Your review
                  </label>
                  <textarea
                    id={`review-body-${reviewee.userId}`}
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    rows={5}
                    maxLength={REVIEW_MAX_LENGTH}
                    required
                    placeholder="What did they do well? How were they to work with?"
                    className="pb-control w-full px-3 py-2.5 text-sm leading-relaxed resize-y"
                  />
                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-muted-text">
                      {body.length}/{REVIEW_MAX_LENGTH}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold mb-1.5">
                    Skills to endorse{" "}
                    <span className="font-normal text-muted-text">
                      (optional, up to {MAX_REVIEW_SKILLS})
                    </span>
                  </p>
                  {profileLoading ? (
                    <p className="text-xs text-muted-text">Loading their skills...</p>
                  ) : skillOptions.length === 0 ? (
                    <p className="text-xs text-muted-text">
                      They haven&apos;t listed skills on their profile yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {skillOptions.map((skill) => {
                        const selected = selectedSkills.some(
                          (item) => item.toLowerCase() === skill.toLowerCase(),
                        );
                        return (
                          <button
                            key={skill}
                            type="button"
                            className="pb-chip"
                            aria-pressed={selected}
                            onClick={() => toggleSkill(skill)}
                          >
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div>
                    {existing && (
                      <ConfirmButton
                        title="Remove this review?"
                        description="It will be removed from their profile."
                        action="Remove"
                        disabled={remove.isPending}
                        onConfirm={removeReview}
                        className="pb-btn pb-btn-line pb-btn-danger h-9 px-3 text-sm"
                      >
                        <Trash2 size={14} /> Remove
                      </ConfirmButton>
                    )}
                  </div>
                  <div className="flex gap-2 ml-auto">
                    <Dialog.Close asChild>
                      <button type="button" disabled={save.isPending} className="pb-btn pb-btn-line h-9 px-3 text-sm">
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button
                      type="submit"
                      disabled={save.isPending || !body.trim()}
                      className="pb-btn pb-btn-signal h-9 px-3 text-sm"
                    >
                      {save.isPending ? (
                        <>
                          <SpinnerIcon size={14} /> Saving...
                        </>
                      ) : existing ? (
                        "Update review"
                      ) : (
                        "Publish review"
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
