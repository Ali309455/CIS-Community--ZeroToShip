"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { PageLoader } from "@/components/shared/brand";
import { useAuth } from "@/providers/auth-provider";

function Confirm() {
  const token = useSearchParams().get("token");
  const { refreshProfile } = useAuth();
  const [state, setState] = useState<"working" | "done" | "failed">("working");
  const [message, setMessage] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // strict mode runs effects twice in development
    started.current = true;
    apiClient("/api/auth/verify", { method: "POST", body: JSON.stringify({ token }) })
      .then(async () => {
        await refreshProfile();
        setState("done");
      })
      .catch((error) => {
        setMessage(error instanceof Error ? error.message : "Something went wrong.");
        setState("failed");
      });
  }, [token, refreshProfile]);

  if (state === "working") return <PageLoader label="Confirming your email" />;
  return (
    <main className="min-h-[60vh] px-6 py-20">
      <div className="max-w-md mx-auto">
        <h1 className="pb-h1 mb-3">{state === "done" ? "Email confirmed" : "That link didn't work"}</h1>
        <p className="text-muted-text mb-6">
          {state === "done" ? "You can now post projects and apply to roles." : message}
        </p>
        <Link href={state === "done" ? "/browse" : "/dashboard"} className="pb-btn pb-btn-signal">
          {state === "done" ? "Browse open roles" : "Go to the app"}
        </Link>
      </div>
    </main>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Confirm />
    </Suspense>
  );
}
