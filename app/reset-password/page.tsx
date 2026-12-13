"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader, FormField, PrimaryButton, inputCls, inputStyle } from "@/components/shared/ui";
import authService from "@/app/appwrite/auth";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const params = new URLSearchParams(window.location.search);
    const ok = await authService.confirmPasswordRecovery(params.get("userId") ?? "", params.get("secret") ?? "", password);
    if (ok) setDone(true);
    else setError("This link is invalid or has expired. Request a new one.");
  };

  return (
    <main className="min-h-screen px-6 py-16" style={{ background: "var(--paper)" }}>
      <div className="max-w-sm mx-auto">
        <PageHeader title="New password" />
        {done ? (
          <p className="text-sm">
            Password changed. <Link href="/sign-in" className="underline">Sign in</Link>
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <FormField label="New password" hint="At least 8 characters.">
              <input aria-label="New password" type="password" required minLength={8} value={password}
                onChange={(e) => setPassword(e.target.value)} className={inputCls} style={inputStyle} />
            </FormField>
            {error && <p className="text-sm" style={{ color: "var(--alert)" }}>{error}</p>}
            <PrimaryButton type="submit">Change password</PrimaryButton>
          </form>
        )}
      </div>
    </main>
  );
}
