"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StatusBadge } from "@/components/shared/ui";
import type { AssistantProject } from "@/lib/assistant/types";

function spotsLabel(count: number): string {
  return `${count} spot${count === 1 ? "" : "s"} open`;
}

export function AssistantProjectCard({ project }: { project: AssistantProject }) {
  const roles = project.openRoles.slice(0, 2);
  const extraRoles = project.openRoles.length - roles.length;

  return (
    <Link
      href={project.url}
      className="block border bg-surface p-3 text-ink transition-colors hover:border-[var(--line-strong)]"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0 font-bold leading-snug break-words">{project.title}</span>
        <StatusBadge status={project.status} />
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-text">
        {project.isMine && (
          <span className="font-semibold" style={{ color: "var(--signal-text)" }}>
            {"You're on this"}
          </span>
        )}
        {project.isSample && <span>Sample</span>}
        {project.university && <span className="truncate">{project.university}</span>}
      </div>
      {project.matchedSkills.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {project.matchedSkills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="border px-1.5 py-0.5 text-[11px] font-semibold"
              style={{ borderColor: "var(--line)", background: "var(--raise)" }}
            >
              Matches {skill}
            </span>
          ))}
        </div>
      )}
      {roles.length > 0 ? (
        <ul className="mt-2 space-y-1 text-[11px]">
          {roles.map((role, index) => (
            <li key={`${role.id}-${index}`} className="flex items-center justify-between gap-2">
              <span className="truncate">
                <span className="font-semibold">{role.skill}</span> · {role.roleTitle}
              </span>
              <span className="shrink-0 text-muted-text">{role.spotsOpen} open</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[11px] text-muted-text">No open roles right now</p>
      )}
      {extraRoles > 0 && (
        <p className="mt-1 text-[11px] text-muted-text">
          +{extraRoles} more open role{extraRoles === 1 ? "" : "s"}
        </p>
      )}
      <div
        className="mt-2 flex items-center justify-between gap-2 border-t pt-2 text-[11px] font-semibold"
        style={{ borderColor: "var(--line)" }}
      >
        <span>{project.spotsOpen > 0 ? spotsLabel(project.spotsOpen) : "Team full"}</span>
        <span className="inline-flex items-center gap-1" style={{ color: "var(--signal-text)" }}>
          View project <ArrowUpRight size={12} className="pb-arrow" />
        </span>
      </div>
    </Link>
  );
}
