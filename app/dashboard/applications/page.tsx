"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, XCircle, Clock, Check, X } from "lucide-react";
import { CardSkeleton } from "@/components/shared/ui";
import { useSentApplications, useReceivedApplications, useAcceptApplication, useRejectApplication } from "@/hooks/use-applications";
import { formatDate } from "@/lib/format";
import { useWithdrawApplication } from "@/hooks/use-team";
import type { AppStatus, Application } from "@/lib/models";

const STATUS_ICON: Record<AppStatus, React.ReactNode> = {
  pending: <Clock size={13} />,
  accepted: <CheckCircle size={13} />,
  rejected: <XCircle size={13} />,
};

const STATUS_COLOR: Record<AppStatus, string> = {
  pending: "var(--signal)",
  accepted: "var(--growth)",
  rejected: "var(--alert)",
};

function SentCard({ app }: { app: Application }) {
  const withdraw = useWithdrawApplication();
  return (
    <div
      className="rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6"
      style={{ background: "#fff", border: "1px solid var(--line)" }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-3 mb-2">
          <div>
            <Link
              href={`/projects/${app.projectId}`}
              className="font-semibold text-sm hover:opacity-60 transition-opacity"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
            >
              {app.projectTitle}
            </Link>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="text-[10px] tracking-[0.04em] uppercase"
                style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}
              >
                {app.skill}
              </span>
              <span className="text-[10px]" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.35)" }}>&middot;</span>
              <span className="text-[10px]" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.45)" }}>
                {app.roleTitle}
              </span>
            </div>
          </div>
        </div>
        {app.note && (
          <p className="text-xs italic" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
            &ldquo;{app.note.slice(0, 80)}{app.note.length > 80 ? "…" : ""}&rdquo;
          </p>
        )}
        <p className="text-[10px] mt-2" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.35)" }}>
          {formatDate(app.appliedAt)}
        </p>
      </div>
      <div
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full self-start sm:self-center shrink-0"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          background: `${STATUS_COLOR[app.status]}22`,
          color: STATUS_COLOR[app.status],
          border: `1px solid ${STATUS_COLOR[app.status]}55`,
        }}
      >
        {STATUS_ICON[app.status]}
        {app.status}
      </div>
      {app.status === "pending" && (
        <button
          disabled={withdraw.isPending}
          onClick={() => {
            if (window.confirm(`Withdraw your application to "${app.projectTitle}"?`)) withdraw.mutate(app.id);
          }}
          className="self-start sm:self-center shrink-0 px-3 py-1.5 rounded-full text-xs hover:opacity-70 disabled:opacity-60"
          style={{ border: "1px solid var(--alert)", color: "var(--alert)" }}
        >
          {withdraw.isPending ? "Withdrawing…" : "Withdraw"}
        </button>
      )}
    </div>
  );
}

function ReceivedCard({
  app,
  onAccept,
  onReject,
  busy,
}: {
  busy: boolean;
  app: Application;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}) {
  return (
    <div
      className="rounded-xl p-5"
      style={{ background: "#fff", border: "1px solid var(--line)" }}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                {app.applicantName}
              </p>
              <Link
                href={`/u/${app.applicantUsername}`}
                className="text-[10px] hover:opacity-60 transition-opacity"
                style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.45)" }}
              >
                View profile
              </Link>
            </div>
            {app.status !== "pending" && (
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full shrink-0"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  background: `${STATUS_COLOR[app.status]}22`,
                  color: STATUS_COLOR[app.status],
                  border: `1px solid ${STATUS_COLOR[app.status]}55`,
                }}
              >
                {STATUS_ICON[app.status]}
                {app.status}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mb-3">
            <Link
              href={`/projects/${app.projectId}`}
              className="text-[10px] tracking-[0.04em] uppercase hover:opacity-60 transition-opacity"
              style={{ fontFamily: "var(--font-mono)", color: "var(--signal)" }}
            >
              {app.projectTitle}
            </Link>
            <span className="text-[10px]" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.35)" }}>&middot;</span>
            <span
              className="text-[10px] tracking-[0.04em] uppercase px-2 py-0.5 rounded"
              style={{ fontFamily: "var(--font-mono)", border: "1px solid var(--growth)", color: "var(--growth)" }}
            >
              {app.skill}
            </span>
            <span className="text-[10px]" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.45)" }}>
              &middot; {app.roleTitle}
            </span>
          </div>
          {app.note && (
            <p className="text-xs italic mb-3" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.55)" }}>
              &ldquo;{app.note}&rdquo;
            </p>
          )}
          <p className="text-[10px]" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.35)" }}>
            Applied {formatDate(app.appliedAt)}
          </p>
        </div>
      </div>
      {app.status === "pending" && (
        <div className="flex gap-2 mt-4 pt-4" style={{ borderTop: "1px solid var(--line)" }}>
          <button
            onClick={() => onAccept(app.id)}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-60"
            style={{ background: "var(--growth)", color: "var(--paper)", fontFamily: "var(--font-body)" }}
          >
            <Check size={14} /> Accept
          </button>
          <button
            onClick={() => onReject(app.id)}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all hover:opacity-70 disabled:opacity-60"
            style={{ border: "1px solid var(--alert)", color: "var(--alert)", fontFamily: "var(--font-body)" }}
          >
            <X size={14} /> Reject
          </button>
        </div>
      )}
    </div>
  );
}

export default function Applications() {
  const [tab, setTab] = useState<"sent" | "received">("sent");
  const { data: sentApplications, isLoading: sentLoading } = useSentApplications();
  const { data: receivedApplications, isLoading: receivedLoading } = useReceivedApplications();
  const acceptMutation = useAcceptApplication();
  const rejectMutation = useRejectApplication();

  const handleAccept = (id: string) => {
    acceptMutation.mutate(id, { onError: (error) => alert(error.message) });
  };

  const handleReject = (id: string) => {
    rejectMutation.mutate(id, { onError: (error) => alert(error.message) });
  };

  const sentPending = sentApplications?.filter((a) => a.status === "pending").length ?? 0;
  const receivedPending = receivedApplications?.filter((a) => a.status === "pending").length ?? 0;

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <p className="text-[11px] tracking-[0.12em] uppercase mb-2" style={{ fontFamily: "var(--font-mono)", color: "var(--growth)" }}>
            Dashboard
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold mb-1" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
            Applications
          </h1>
          <Link href="/dashboard" className="text-[11px] hover:opacity-60 transition-opacity" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            &larr; Dashboard
          </Link>
        </div>

        <div className="flex gap-0 rounded-xl overflow-hidden border mb-8" style={{ borderColor: "var(--line)" }}>
          <button
            onClick={() => setTab("sent")}
            className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-all"
            style={{
              fontFamily: "var(--font-body)",
              background: tab === "sent" ? "var(--ink)" : "#fff",
              color: tab === "sent" ? "var(--paper)" : "rgba(22,33,62,0.5)",
            }}
          >
            Sent
            {sentPending > 0 && (
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full"
                style={{ fontFamily: "var(--font-mono)", background: "var(--signal)", color: "var(--ink)" }}
              >
                {sentPending}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab("received")}
            className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-all"
            style={{
              fontFamily: "var(--font-body)",
              background: tab === "received" ? "var(--ink)" : "#fff",
              color: tab === "received" ? "var(--paper)" : "rgba(22,33,62,0.5)",
            }}
          >
            Received
            {receivedPending > 0 && (
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full"
                style={{ fontFamily: "var(--font-mono)", background: "var(--alert)", color: "var(--paper)" }}
              >
                {receivedPending}
              </span>
            )}
          </button>
        </div>

        {tab === "sent" ? (
          <div className="space-y-3">
            {sentLoading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
              </div>
            ) : !sentApplications || sentApplications.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-lg font-semibold mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                  No applications yet
                </p>
                <p className="text-sm mb-5" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}>
                  Browse projects to find ones that match your skills.
                </p>
                <Link
                  href="/browse"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold hover:opacity-90"
                  style={{ background: "var(--signal)", color: "var(--ink)" }}
                >
                  Browse projects
                </Link>
              </div>
            ) : (
              sentApplications.map((app) => <SentCard key={app.id} app={app} />)
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {receivedLoading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
              </div>
            ) : !receivedApplications || receivedApplications.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-lg font-semibold mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                  No applications received
                </p>
                <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.45)" }}>
                  When students apply to your projects, they&apos;ll appear here.
                </p>
              </div>
            ) : (
              receivedApplications.map((app) => (
                <ReceivedCard key={app.id} app={app} onAccept={handleAccept} onReject={handleReject} busy={acceptMutation.isPending || rejectMutation.isPending} />
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
