"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  ClipboardList,
  ExternalLink,
  Link2,
  MessageSquare,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { ConfirmButton } from "@/components/shared/confirm";
import { SpinnerIcon, UserAvatar } from "@/components/shared/ui";
import { ReviewDialog } from "@/components/workspace/review-dialog";
import { useAddLink, useDeleteLink, useSaveWorkspaceNote } from "@/hooks/use-workspace";
import type { Review, TeamMember, WorkspaceLink } from "@/lib/models";

function PanelHeader({
  icon,
  title,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-3 px-5 py-4 border-b">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="text-lg font-extrabold leading-tight">{title}</h2>
      </div>
      {action}
    </header>
  );
}

export function WorkspaceBriefing({
  projectId,
  note,
  isOwner,
}: {
  projectId: string;
  note: string;
  isOwner: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note);
  const save = useSaveWorkspaceNote(projectId);

  const startEditing = () => {
    setDraft(note);
    setEditing(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (save.isPending) return;
    save.mutate(draft.trim(), { onSuccess: () => setEditing(false) });
  };

  return (
    <section className="border bg-surface min-w-0" aria-label="Team briefing">
      <PanelHeader
        icon={<ClipboardList size={18} style={{ color: "var(--signal-text)" }} />}
        title="Briefing"
        action={
          isOwner && !editing ? (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline"
              style={{ color: "var(--signal-text)" }}
            >
              <Pencil size={13} /> {note ? "Edit" : "Write"}
            </button>
          ) : undefined
        }
      />
      <div className="px-5 py-4">
        {editing ? (
          <form onSubmit={submit}>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={6}
              maxLength={2000}
              placeholder="What are we building? What should a new teammate do first?"
              aria-label="Team briefing"
              className="pb-control w-full px-3 py-2.5 text-sm leading-relaxed resize-y"
            />
            <div className="flex items-center justify-between gap-2 mt-2">
              <span className="text-xs text-muted-text">{draft.length}/2000</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  disabled={save.isPending}
                  className="pb-btn pb-btn-line h-9 px-3 text-sm"
                >
                  <X size={14} /> Cancel
                </button>
                <button type="submit" disabled={save.isPending} className="pb-btn pb-btn-signal h-9 px-3 text-sm">
                  {save.isPending ? (
                    <>
                      <SpinnerIcon size={14} /> Saving...
                    </>
                  ) : (
                    <>
                      <Save size={14} /> Save
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        ) : note ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{note}</p>
        ) : (
          <p className="text-sm text-muted-text">
            {isOwner
              ? "Add a short welcome note: goals, where to start, and how the team works."
              : "The owner hasn't added a briefing yet."}
          </p>
        )}
      </div>
    </section>
  );
}

export function WorkspaceLinks({
  projectId,
  links,
  currentUserId,
  isOwner,
}: {
  projectId: string;
  links: WorkspaceLink[];
  currentUserId: string;
  isOwner: boolean;
}) {
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const add = useAddLink(projectId);
  const remove = useDeleteLink(projectId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (add.isPending) return;
    add.mutate(
      { label: label.trim(), url: url.trim() },
      {
        onSuccess: () => {
          setLabel("");
          setUrl("");
        },
      },
    );
  };

  return (
    <section className="border bg-surface min-w-0" aria-label="Shared links">
      <PanelHeader icon={<Link2 size={18} style={{ color: "var(--signal-text)" }} />} title="Shared links" />
      {links.length === 0 ? (
        <p className="px-5 py-4 text-sm text-muted-text">No links yet. Share the repo, design file, or docs.</p>
      ) : (
        <ul className="divide-y">
          {links.map((link) => (
            <li key={link.id} className="flex items-start gap-2 px-5 py-3">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                title={link.url}
                className="flex-1 min-w-0 group"
              >
                <span className="flex items-center gap-1.5 text-sm font-bold break-words group-hover:underline">
                  {link.label}
                  <ExternalLink size={12} className="shrink-0 text-muted-text" />
                </span>
                <span className="block text-xs text-muted-text truncate mt-0.5">
                  {link.addedByName} · {link.url}
                </span>
              </a>
              {(link.addedBy === currentUserId || isOwner) && (
                <ConfirmButton
                  title="Remove this link?"
                  description="It will be removed for everyone on the team."
                  action="Remove"
                  disabled={remove.isPending}
                  onConfirm={() => remove.mutate(link.id)}
                  className="shrink-0 p-1 text-muted-text hover:text-[var(--alert)]"
                >
                  <Trash2 size={13} />
                  <span className="sr-only">Remove link</span>
                </ConfirmButton>
              )}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="border-t px-5 py-4 space-y-2">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={80}
          required
          placeholder="Label (e.g. Figma)"
          aria-label="Link label"
          className="pb-control w-full px-3 h-10 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            maxLength={512}
            required
            placeholder="https://..."
            aria-label="Link URL"
            className="pb-control flex-1 min-w-0 px-3 h-10 text-sm"
          />
          <button
            type="submit"
            disabled={add.isPending || !label.trim() || !url.trim()}
            className="pb-btn pb-btn-signal h-10 px-3 shrink-0"
          >
            {add.isPending ? <SpinnerIcon size={14} /> : <Plus size={15} />}
            <span className="sr-only">Add link</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export function WorkspaceTeam({
  projectId,
  projectTitle,
  members,
  reviews,
  currentUserId,
}: {
  projectId: string;
  projectTitle: string;
  members: TeamMember[];
  reviews?: Review[];
  currentUserId: string;
}) {
  const reviewList = reviews ?? [];
  const [reviewTarget, setReviewTarget] = useState<{ member: TeamMember; existing?: Review } | null>(null);

  return (
    <section className="border bg-surface min-w-0" aria-label="Team">
      <PanelHeader icon={<Users size={18} style={{ color: "var(--signal-text)" }} />} title="Team" />
      <ul className="divide-y">
        {members.map((member) => {
          const existing = reviewList.find(
            (review) => review.reviewerId === currentUserId && review.revieweeId === member.userId,
          );
          return (
            <li key={member.userId} className="flex items-center gap-3 px-5 py-3">
              <UserAvatar name={member.name} src={member.avatar} className="w-9 h-9 text-xs" />
              <div className="min-w-0 flex-1">
                <Link href={`/u/${member.userId}`} className="block truncate text-sm font-bold hover:underline">
                  {member.name}
                </Link>
                <p className="text-xs text-muted-text truncate">{member.role}</p>
              </div>
              {member.userId !== currentUserId && (
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setReviewTarget({ member, existing })}
                    aria-label={`${existing ? "Edit review for" : "Review"} ${member.name}`}
                    className="inline-flex items-center gap-1 text-xs font-bold hover:underline"
                    style={{ color: "var(--signal-text)" }}
                  >
                    <Award size={13} /> {existing ? "Edit review" : "Review"}
                  </button>
                  <Link
                    href={`/messages/${member.userId}`}
                    aria-label={`Message ${member.name}`}
                    className="inline-flex items-center gap-1 text-xs font-bold hover:underline text-muted-text"
                  >
                    <MessageSquare size={13} /> Message
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <ReviewDialog
        key={reviewTarget ? `${reviewTarget.member.userId}:${reviewTarget.existing?.id ?? "new"}` : "closed"}
        projectId={projectId}
        projectTitle={projectTitle}
        reviewee={reviewTarget?.member ?? null}
        existing={reviewTarget?.existing}
        onClose={() => setReviewTarget(null)}
      />
    </section>
  );
}
