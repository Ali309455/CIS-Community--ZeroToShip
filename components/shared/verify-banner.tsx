"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/providers/auth-provider";
import { SpinnerIcon } from "@/components/shared/ui";

/** Shown under the header until the person has confirmed their email. */
export function VerifyBanner() {
  const { profile, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  if (!profile || profile.emailVerified) return null;

  const send = async () => {
    setBusy(true);
    try {
      const result = await apiClient<{ verified: boolean }>("/api/auth/verify/send", { method: "POST" });
      if (result.verified) await refreshProfile();
      else {
        setSent(true);
        toast.success("Email sent. Check your inbox and spam folder.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send the email.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="status" className="border-b" style={{ background: "var(--tint)" }}>
      <div className="max-w-[80rem] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <p className="flex-1 min-w-[16rem]">
          <strong>Confirm your email</strong> to post projects and apply to roles. We sent a link to {profile.email}.
        </p>
        <button type="button" className="pb-btn pb-btn-line" onClick={send} disabled={busy}>
          {busy ? (
            <>
              <SpinnerIcon size={14} /> Sending…
            </>
          ) : sent ? (
            "Send again"
          ) : (
            "Send the link again"
          )}
        </button>
      </div>
    </div>
  );
}
