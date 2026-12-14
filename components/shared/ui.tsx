"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { Project, ProjectStatus } from "@/lib/models";
import { STATUS_META } from "@/lib/models";

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const m = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center shrink-0 text-[11px] tracking-[0.08em] px-2 py-0.5 rounded"
      style={{ fontFamily: "var(--font-mono)", background: m.bg, color: m.fg }}
    >
      {m.label}
    </span>
  );
}

export function Skeleton({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <div
      className={`rounded-md ${dark ? "pb-shimmer-dark" : "pb-shimmer"} ${className}`}
      aria-hidden="true"
    />
  );
}

export function Spinner({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-3 py-16 ${className}`} role="status" aria-live="polite">
      <div
        className="w-8 h-8 border-2 rounded-full animate-spin"
        style={{ borderColor: "var(--signal)", borderTopColor: "transparent" }}
      />
      {label && (
        <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
          {label}
        </p>
      )}
    </div>
  );
}

export function ProjectCardSkeleton({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-3"
      style={{
        background: dark ? "rgba(243,245,241,0.05)" : "var(--paper)",
        border: `1px solid ${dark ? "rgba(243,245,241,0.1)" : "var(--line)"}`,
      }}
      aria-hidden="true"
    >
      <div className="flex items-start justify-between gap-2">
        <Skeleton dark={dark} className="h-4 w-2/3" />
        <Skeleton dark={dark} className="h-5 w-16 rounded-full shrink-0" />
      </div>
      <Skeleton dark={dark} className="h-3 w-full" />
      <Skeleton dark={dark} className="h-3 w-4/5" />
      <div className="flex flex-wrap gap-1.5">
        <Skeleton dark={dark} className="h-5 w-14 rounded-full" />
        <Skeleton dark={dark} className="h-5 w-16 rounded-full" />
        <Skeleton dark={dark} className="h-5 w-12 rounded-full" />
      </div>
      <div className="flex items-center justify-between pt-1">
        <Skeleton dark={dark} className="h-3 w-20" />
        <Skeleton dark={dark} className="h-3 w-12" />
      </div>
    </div>
  );
}

export function ProjectGridSkeleton({
  count = 6,
  dark = false,
  className = "",
}: {
  count?: number;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 ${className}`}
      aria-busy="true"
      aria-label="Loading projects"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProjectCardSkeleton key={i} dark={dark} />
      ))}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-2"
      style={{ background: "#fff", border: "1px solid var(--line)" }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-4 w-4 rounded" />
      </div>
      <Skeleton className="h-8 w-16" />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-3"
      style={{ background: "#fff", border: "1px solid var(--line)" }}
      aria-hidden="true"
    >
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

export function SkillTagSkeleton() {
  return <Skeleton className="h-6 w-20 rounded-full" />;
}

interface SkillTagProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  linkTo?: string;
}

export function SkillTag({ label, active, onClick, linkTo }: SkillTagProps) {
  const style = {
    fontFamily: "var(--font-mono)",
    border: `1px solid ${active ? "var(--signal)" : "var(--growth)"}`,
    background: active ? "var(--signal)" : "transparent",
    color: active ? "var(--ink)" : "var(--growth)",
  };
  const cls =
    "inline-block text-[11px] tracking-[0.04em] uppercase px-3 py-1 rounded-full transition-all duration-150 hover:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer";

  if (linkTo)
    return (
      <Link href={linkTo} className={cls} style={style}>
        {label}
      </Link>
    );
  return (
    <button onClick={onClick} className={cls} style={style} aria-pressed={active}>
      {label}
    </button>
  );
}

interface ProjectCardProps {
  project: Project;
  dark?: boolean;
}

export function ProjectCard({ project, dark }: ProjectCardProps) {
  const ink = dark ? "var(--paper)" : "var(--ink)";
  const sub = dark ? "rgba(243,245,241,0.45)" : "rgba(22,33,62,0.5)";
  const bg = dark ? "rgba(243,245,241,0.05)" : "var(--paper)";
  const border = dark ? "rgba(243,245,241,0.1)" : "var(--line)";

  return (
    <Link
      href={`/projects/${project.id}`}
      className="block rounded-xl p-5 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2"
      style={{ background: bg, border: `1px solid ${border}` }}
    >
      <div className="flex items-start justify-between gap-2">
        <h3
          className="font-semibold text-sm leading-snug"
          style={{ fontFamily: "var(--font-display)", color: ink }}
        >
          {project.title}
        </h3>
        <StatusBadge status={project.status} />
      </div>
      <p className="text-xs leading-relaxed flex-1" style={{ color: sub, fontFamily: "var(--font-body)" }}>
        {project.description.slice(0, 100)}…
      </p>
      <div className="flex flex-wrap gap-1.5">
        {project.skills.map((s) => (
          <span
            key={s}
            className="text-[10px] tracking-[0.04em] px-2 py-0.5 rounded"
            style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--growth)", color: "var(--growth)" }}
          >
            {s.toUpperCase()}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between pt-1">
        {project.spotsOpen > 0 ? (
          <span className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--signal)" }}>
            {project.spotsOpen} spot{project.spotsOpen !== 1 ? "s" : ""} open
          </span>
        ) : (
          <span className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: sub }}>
            Team full
          </span>
        )}
        <span className="text-[10px]" style={{ fontFamily: "var(--font-mono)", color: sub }}>
          by {project.ownerName}
        </span>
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
  eyebrow,
  title,
  sub,
  backTo,
  backLabel,
  action,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  backTo?: string;
  backLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-10">
      {backTo && (
        <Link
          href={backTo}
          className="inline-flex items-center gap-1 text-sm mb-6 transition-opacity hover:opacity-60 focus-visible:outline"
          style={{ fontFamily: "var(--font-mono)", color: "var(--ink)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}
        >
          ← {backLabel ?? "Back"}
        </Link>
      )}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          {eyebrow && (
            <p
              className="text-[11px] tracking-[0.12em] uppercase mb-2"
              style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}
            >
              {eyebrow}
            </p>
          )}
          <h1
            className="text-3xl sm:text-4xl font-semibold leading-tight mb-2"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            {title}
          </h1>
          {sub && (
            <p className="text-sm leading-relaxed max-w-xl" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.55)" }}>
              {sub}
            </p>
          )}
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
  icon,
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
    >
      {children}
      {icon ?? <ArrowRight size={15} />}
    </button>
  );
}

export function FormField({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className="text-[11px] tracking-[0.08em] uppercase"
        style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}
      >
        {label}
      </label>
      {children}
      {hint && (
        <p className="text-xs" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}>
          {hint}
        </p>
      )}
    </div>
  );
}

export const inputCls =
  "w-full px-3 py-2.5 rounded-lg text-sm border outline-none transition-all focus:ring-2 focus:ring-offset-1";
export const inputStyle = {
  fontFamily: "var(--font-body)",
  background: "#fff",
  borderColor: "var(--line)",
  color: "var(--ink)",
};
