"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";

export default function AuthCallback() {
  const router = useRouter();
  const { profile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    router.replace(profile ? "/dashboard" : "/sign-in");
  }, [loading, profile, router]);

  return (
    <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "var(--paper)" }}>
      <p className="text-sm" style={{ color: "rgba(22,33,62,0.5)" }}>Completing sign in&hellip;</p>
    </main>
  );
}
