"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import authService from "@/app/appwrite/auth";
import dbservice from "@/app/appwrite/dbservice";
import { setJWT } from "@/lib/jwt";

export default function AuthCallback() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    async function handleCallback() {
      try {
        const account = await authService.getCurrentUser();
        if (!account) {
          router.replace("/sign-in?error=session_expired");
          return;
        }

        const existing = await dbservice.getUserProfile(account.$id);
        if (!existing) {
          await dbservice.createUserProfile(account.$id, {
            name: account.name,
            email: account.email ?? "",
            department: "",
            university: "",
          });
        }

        const jwt = await authService.createJWT();
        if (jwt) setJWT(jwt);

        router.replace("/browse");
      } catch {
        setError("Something went wrong. Please try signing in again.");
      }
    }
    handleCallback();
  }, [router]);

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
        <div className="text-center">
          <p className="text-lg font-semibold mb-4" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
            {error}
          </p>
          <a
            href="/sign-in"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold"
            style={{ background: "var(--signal)", color: "var(--ink)" }}
          >
            Back to sign in
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
      <div className="text-center">
        <div
          className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-4"
          style={{ borderColor: "var(--signal)", borderTopColor: "transparent" }}
        />
        <p className="text-sm" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
          Completing sign in&hellip;
        </p>
      </div>
    </main>
  );
}
