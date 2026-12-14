"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import authService from "@/app/appwrite/auth";
import { LogoLoader } from "@/components/shared/brand";

export default function AuthCallback() {
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // the secret works only once
    started.current = true;

    (async () => {
      const params = new URLSearchParams(window.location.search);
      const userId = params.get("userId");
      const secret = params.get("secret");
      if (userId && secret && (await authService.completeOAuth(userId, secret))) {
        // Full reload so the whole app starts with the new session.
        window.location.replace("/dashboard");
        return;
      }
      setError(authService.lastError || params.get("error") || "The provider did not return a sign-in token.");
    })();
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center" style={{ background: "var(--paper)" }}>
      {error ? (
        <>
          <p className="text-sm max-w-md" style={{ color: "var(--alert)" }}>Sign-in failed: {error}</p>
          <Link href="/sign-in" className="text-sm underline">Back to sign in</Link>
        </>
      ) : (
        <LogoLoader label="Completing sign in" />
      )}
    </main>
  );
}
