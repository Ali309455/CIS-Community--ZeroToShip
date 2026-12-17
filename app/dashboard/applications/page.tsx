"use client";

import { ConfirmButton } from "@/components/shared/confirm";
import { toast } from "sonner";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, XCircle, Clock, Check, X } from "lucide-react";
import { CardSkeleton, PageHeader, SpinnerIcon } from "@/components/shared/ui";
import { PageLoader } from "@/components/shared/brand";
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
  pending: "var(--signal-text)",
  accepted: "var(--growth)",
  rejected: "var(--alert)",
};

function StatusNote({ status }: { status: AppStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold capitalize shrink-0" style={{ color: STATUS_COLOR[status] }}>
      {STATUS_ICON[status]}
      {status}
    </span>
  );
}

function SentCard({ app }: { app: Application }) {
  const withdraw = useWithdrawApplication();
  return (
    <div className="pb-panel p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
      <div className="flex-1 min-w-0">
        <Link href={`/projects/${app.projectId}`} className="pb-link text-lg font-bold">
          {app.projectTitle}
        </Link>
        <p className="text-sm text-muted-text">
          {app.roleTitle}, {app.skill}
        </p>
        {app.note && (
          <p className="text-sm mt-2 break-words">&ldquo;{app.note.slice(0, 80)}{app.note.length > 80 ? "…" : ""}&rdquo;</p>
        )}
        <p className="text-sm text-muted-text mt-2">Applied {formatDate(app.appliedAt)}</p>
      </div>
      <StatusNote status={app.status} />
      {app.status === "pending" && (
        <ConfirmButton
          title="Withdraw application?"
          description={`The owner of "${app.projectTitle}" will no longer see your application.`}
          action="Withdraw"
          disabled={withdraw.isPending}
          onConfirm={() => withdraw.mutate(app.id)}
          className="pb-btn pb-btn-danger self-start sm:self-center shrink-0"
        >
          {withdraw.isPending ? (
            <>
              <SpinnerIcon size={14} /> Withdrawing…
            </>
          ) : (
            "Withdraw"
          )}
        </ConfirmButton>
      )}
    </div>
  );
}

function ReceivedCard({
  app,
  onAccept,
  onReject,
  busy,
  accepting,
  rejecting,
}: {
  busy: boolean;
  app: Application;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  accepting: boolean;
  rejecting: boolean;
}) {
  return (
    <div className="pb-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-lg font-bold">{app.applicantName}</p>
          <Link href={`/u/${app.applicantUsername}`} className="pb-link text-sm underline">
            View profile
          </Link>
        </div>
        {app.status !== "pending" && <StatusNote status={app.status} />}
      </div>
      <p className="text-sm text-muted-text mt-3">
        Wants to be {app.roleTitle} ({app.skill}) on{" "}
        <Link href={`/projects/${app.projectId}`} className="pb-link underline">
          {app.projectTitle}
        </Link>
      </p>
      {app.note && <p className="text-sm mt-2 break-words">&ldquo;{app.note}&rdquo;</p>}
      <p className="text-sm text-muted-text mt-2">Applied {formatDate(app.appliedAt)}</p>
      {app.status === "pending" && (
        <div className="flex gap-2 mt-4">
          <button onClick={() => onAccept(app.id)} disabled={busy} aria-busy={accepting} className="pb-btn pb-btn-signal">
            {accepting ? (
              <>
                <SpinnerIcon size={14} /> Accepting…
              </>
            ) : (
              <>
                <Check size={16} /> Accept
              </>
            )}
          </button>
          <button onClick={() => onReject(app.id)} disabled={busy} aria-busy={rejecting} className="pb-btn pb-btn-line">
            {rejecting ? (
              <>
                <SpinnerIcon size={14} /> Rejecting…
              </>
            ) : (
              <>
                <X size={16} /> Reject
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Applications() {
  return (
    <Suspense fallback={<PageLoader label="Loading applications" />}>
      <ApplicationsContent />
    </Suspense>
  );
}

function ApplicationsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tab: "sent" | "received" = searchParams.get("tab") === "received" ? "received" : "sent";
  const setTab = (next: "sent" | "received") => {
    router.replace(
      next === "received" ? "/dashboard/applications?tab=received" : "/dashboard/applications",
      { scroll: false },
    );
  };

  const { data: sentApplications, isLoading: sentLoading } = useSentApplications();
  const { data: receivedApplications, isLoading: receivedLoading } = useReceivedApplications();
  const acceptMutation = useAcceptApplication();
  const rejectMutation = useRejectApplication();

  const handleAccept = (id: string) => {
    acceptMutation.mutate(id, { onError: (error) => toast.error(error.message) });
  };

  const handleReject = (id: string) => {
    rejectMutation.mutate(id, { onError: (error) => toast.error(error.message) });
  };

  const sentPending = sentApplications?.filter((a) => a.status === "pending").length ?? 0;
  const receivedPending = receivedApplications?.filter((a) => a.status === "pending").length ?? 0;

  const tabs = [
    { id: "sent" as const, label: "Sent", count: sentPending },
    { id: "received" as const, label: "Received", count: receivedPending },
  ];
  const list = tab === "sent" ? sentApplications : receivedApplications;
  const loading = tab === "sent" ? sentLoading : receivedLoading;

  return (
    <main className="min-h-screen">
      <div className="pb-wrap max-w-3xl py-10">
        <PageHeader title="Applications" />
        <Link href="/dashboard" className="pb-link text-sm underline inline-block mb-6">
          Back to dashboard
        </Link>

        <div className="pb-seg mb-6" role="group" aria-label="Which applications">
          {tabs.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-pressed={tab === t.id}>
              {t.label}
              {t.count > 0 ? ` (${t.count})` : ""}
            </button>
          ))}
        </div>

        <div className="space-y-3" aria-busy={loading}>
          {loading ? (
            [0, 1, 2].map((i) => <CardSkeleton key={i} />)
          ) : !list || list.length === 0 ? (
            <div className="pb-panel p-10 text-center">
              <p className="text-lg font-bold mb-1">
                {tab === "sent" ? "No applications yet" : "No applications received"}
              </p>
              <p className="text-sm text-muted-text">
                {tab === "sent" ? "Find a role that matches your skills." : "When students apply to your projects, they'll appear here."}
              </p>
              {tab === "sent" && (
                <Link href="/browse" className="pb-btn pb-btn-signal mt-5">
                  Browse projects
                </Link>
              )}
            </div>
          ) : tab === "sent" ? (
            list.map((app) => <SentCard key={app.id} app={app} />)
          ) : (
            list.map((app) => (
              <ReceivedCard
                key={app.id}
                app={app}
                onAccept={handleAccept}
                onReject={handleReject}
                busy={acceptMutation.isPending || rejectMutation.isPending}
                accepting={acceptMutation.isPending && acceptMutation.variables === app.id}
                rejecting={rejectMutation.isPending && rejectMutation.variables === app.id}
              />
            ))
          )}
        </div>
      </div>
    </main>
  );
}
