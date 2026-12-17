"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { initials } from "@/lib/format";
import { LogoLoader } from "@/components/shared/brand";
import type { Project, ProjectStatus } from "@/lib/models";
import { STATUS_META } from "@/lib/models";

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const m = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center shrink-0 text-xs font-medium px-2.5 py-0.5 "
      style={{ background: m.bg, color: m.fg }}
    >
      {m.label}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    // A span, so it is valid inside paragraphs and links as well as layout blocks.
    <span
      className={`rounded-md ${className.includes("inline-block") ? "" : "block"} pb-shimmer ${className}`}
      aria-hidden="true"
    />
  );
}

export function Spinner({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`py-16 flex justify-center ${className}`}>
      <LogoLoader size={72} label={label} />
    </div>
  );
}

export function SpinnerIcon({ size = 15, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={`animate-spin shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="pb-panel flex flex-col gap-3 min-h-60" aria-hidden="true">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-3 w-full mt-auto" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  );
}

export function ProjectGridSkeleton({ count = 6, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${className}`} aria-busy="true" aria-label="Loading projects">
      {Array.from({ length: count }).map((_, i) => (
        <ProjectCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="pb-panel flex flex-col gap-3" aria-hidden="true">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

export function SkillTagSkeleton() {
  return <Skeleton className="h-9 w-20" />;
}

interface SkillTagProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  linkTo?: string;
}

export function SkillTag({ label, active, onClick, linkTo }: SkillTagProps) {
  if (linkTo)
    return (
      <Link href={linkTo} className="pb-chip inline-block hover:border-signal">
        {label}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className="pb-chip" aria-pressed={!!active}>
      {label}
    </button>
  );
}

const spots = (n: number) => `${n} spot${n !== 1 ? "s" : ""}`;

/** One open role. The skill is the headline; the orange line marks a match with your skills. */
export function RoleCard({
  skill,
  roleTitle,
  projectTitle,
  description,
  spotsOpen,
  href,
  match,
}: {
  skill: string;
  roleTitle: string;
  projectTitle: string;
  description: string;
  spotsOpen: number;
  href?: string;
  match?: boolean;
}) {
  const body = (
    <>
      <h3 className="text-[2.6rem] font-extrabold leading-none tracking-tight break-words">{skill}</h3>
      <p className="text-lg font-semibold mt-1.5">{roleTitle}</p>
      <div className="mt-auto pt-6">
        <p className="text-lg font-bold">{projectTitle}</p>
        <p className="text-sm text-muted-text line-clamp-2">{description}</p>
      </div>
      <div className="flex justify-between items-center border-t mt-4 pt-3 font-semibold">
        <span>{spots(spotsOpen)}</span>
        <span className="pb-link inline-flex items-center gap-1.5">{href ? "Apply" : "Preview"}<ArrowRight size={16} className="pb-arrow" /></span>
      </div>
      {match && <span className="sr-only">Matches your skills</span>}
    </>
  );
  const cls = `pb-card flex flex-col p-6 min-h-64 h-full ${match ? "pb-match" : ""}`;
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function ProjectCard({ project, role, match }: { project: Project; role?: string; match?: boolean }) {
  return (
    <Link href={`/projects/${project.id}`} className={`pb-card flex flex-col gap-3 p-6 h-full ${match ? "pb-match" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-2xl font-extrabold leading-tight break-words min-w-0">{project.title}</h3>
        <StatusBadge status={project.status} />
      </div>
      {role && <p className="font-semibold">{role}</p>}
      <p className="text-sm text-muted-text flex-1 line-clamp-3">{project.description}</p>
      {project.skills.length > 0 && <p className="text-sm font-semibold">{project.skills.join(", ")}</p>}
      <div className="flex items-center justify-between gap-3 border-t pt-3 text-sm font-semibold">
        <span>{project.spotsOpen > 0 ? `${spots(project.spotsOpen)} open` : "Team full"}</span>
        <span className="text-muted-text truncate">by {project.ownerName}</span>
      </div>
    </Link>
  );
}

export function StaggerReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <div ref={ref} className={className}>
      <motion.div
        className="contents"
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function RevealItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function PageHeader({
  title,
  sub,
  backTo,
  backLabel,
  action,
}: {
  title: string;
  sub?: string;
  backTo?: string;
  backLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      {backTo && (
        <Link href={backTo} className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 hover:underline">
          <ArrowLeft size={15} className="pb-arrow pb-arrow-back" /> {backLabel ?? "Back"}
        </Link>
      )}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="pb-h1">{title}</h1>
          {sub && <p className="text-muted-text max-w-xl mt-2">{sub}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  className = "",
  disabled,
  form,
}: {
  form?: string;
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button type={type} form={form} onClick={onClick} disabled={disabled} className={`pb-btn pb-btn-signal ${className}`}>
      {children}
    </button>
  );
}

export function FormField({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <label className="text-sm font-bold">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-text">{hint}</p>}
    </div>
  );
}

export const inputCls = "pb-control w-full px-3 h-12 text-base";
export const inputStyle: React.CSSProperties = {};

/** A profile photo, or the person's initials until they add one. The photo is always centred and cropped to fit. */
export function UserAvatar({ name, src, className = "w-10 h-10 text-sm" }: { name: string; src?: string; className?: string }) {
  const base = `${className} shrink-0 overflow-hidden flex items-center justify-center font-extrabold`;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- small data URL, nothing to optimise
    return <img src={src} alt={name} className={`${base} object-cover object-center`} />;
  }
  return (
    <span className={base} style={{ background: "var(--signal)", color: "var(--on-signal)" }} aria-label={name}>
      {initials(name)}
    </span>
  );
}
