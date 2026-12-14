"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { ArrowRight } from "lucide-react";
import { LogoLoader } from "@/components/shared/brand";
import type { Project, ProjectStatus } from "@/lib/models";
import { STATUS_META } from "@/lib/models";

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const m = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full"
      style={{ fontFamily: "var(--font-mono)", background: m.bg, color: m.fg }}
    >
      {m.label}
    </span>
  );
}

export function Skeleton({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    // A span, so it is valid inside paragraphs and links as well as layout blocks.
    <span
      className={`rounded-md ${className.includes("inline-block") ? "" : "block"} ${dark ? "pb-shimmer-dark" : "pb-shimmer"} ${className}`}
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

export function ProjectCardSkeleton({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-3"
      style={{
        background: dark ? "rgba(255,255,255,0.05)" : "var(--paper)",
        border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "var(--line)"}`,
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
    border: `1px solid ${active ? "var(--ink)" : "var(--line)"}`,
    background: active ? "var(--ink)" : "#fff",
    color: active ? "#fff" : "var(--ink)",
  };
  const cls = "inline-block text-xs font-medium px-3 py-1.5 rounded-full transition-colors cursor-pointer";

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
  const sub = dark ? "rgba(255,255,255,0.45)" : "rgba(0,32,72,0.68)";
  const bg = dark ? "rgba(255,255,255,0.05)" : "#fff";
  const border = dark ? "rgba(255,255,255,0.1)" : "var(--line)";

  return (
    <Link
      href={`/projects/${project.id}`}
      className={`rounded-2xl p-5 flex flex-col gap-3 h-full ${dark ? "transition-colors hover:bg-white/10!" : "pb-card"}`}
      style={dark ? { background: bg, border: `1px solid ${border}` } : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <h3
          className="font-bold text-base leading-snug"
          style={{ fontFamily: "var(--font-display)", color: ink }}
        >
          {project.title}
        </h3>
        <StatusBadge status={project.status} />
      </div>
      <p className="text-sm leading-relaxed flex-1 line-clamp-3" style={{ color: sub, fontFamily: "var(--font-body)" }}>
        {project.description}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {project.skills.map((s) => (
          <span
            key={s}
            className="text-xs font-medium px-2 py-0.5 rounded-md"
            style={{ background: dark ? "rgba(255,255,255,0.1)" : "var(--paper)", color: ink }}
          >
            {s}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between pt-1">
        {project.spotsOpen > 0 ? (
          <span className="text-xs" style={{ color: dark ? "var(--signal)" : "var(--signal-text)", fontWeight: 600 }}>
            {project.spotsOpen} spot{project.spotsOpen !== 1 ? "s" : ""} open
          </span>
        ) : (
          <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: sub }}>
            Team full
          </span>
        )}
        <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: sub }}>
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
    <div className="mb-10">
      {backTo && (
        <Link
          href={backTo}
          className="inline-flex items-center gap-1 text-sm mb-6 transition-opacity hover:opacity-60 focus-visible:outline"
          style={{ color: "var(--ink)", fontSize: 11, textTransform: "", letterSpacing: "0.06em" }}
        >
          ← {backLabel ?? "Back"}
        </Link>
      )}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1
            className="text-3xl sm:text-4xl font-bold leading-tight mb-2"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            {title}
          </h1>
          {sub && (
            <p className="text-sm leading-relaxed max-w-xl" style={{ fontFamily: "var(--font-body)", color: "rgba(0,32,72,0.68)" }}>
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
      className={`disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2 px-5 h-11 justify-center rounded-lg text-sm font-semibold transition-[filter] hover:brightness-95 ${className}`}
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
        className="text-sm font-medium"
        style={{ color: "var(--ink)" }}
      >
        {label}
      </label>
      {children}
      {hint && (
        <p className="text-xs" style={{ fontFamily: "var(--font-body)", color: "rgba(0,32,72,0.64)" }}>
          {hint}
        </p>
      )}
    </div>
  );
}

export const inputCls = "pb-control w-full px-3 h-11 rounded-lg text-sm";
export const inputStyle: React.CSSProperties = {};
