"use client";

import { useState } from "react";
import { PageHeader, FormField, PrimaryButton, inputCls, inputStyle } from "@/components/shared/ui";
import authService from "@/app/appwrite/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await authService.sendPasswordRecovery(email, `${window.location.origin}/reset-password`);
    // Same message either way, so nobody can test which emails have accounts.
    setSent(true);
  };

  return (
    <main className="min-h-screen px-6 py-16" style={{ background: "var(--paper)" }}>
      <div className="max-w-sm mx-auto">
        <PageHeader title="Reset password" sub="We'll email you a link to choose a new password." backTo="/sign-in" />
        {sent ? (
          <p className="text-sm">If an account exists for that email, a reset link is on its way.</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <FormField label="Email">
              <input aria-label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className={inputCls} style={inputStyle} />
            </FormField>
            <PrimaryButton type="submit">Send reset link</PrimaryButton>
          </form>
        )}
      </div>
    </main>
  );
}
