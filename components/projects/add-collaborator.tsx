"use client";

import { useState } from "react";
import { FormField, PrimaryButton, inputCls, inputStyle } from "@/components/shared/ui";
import { useAddMember } from "@/hooks/use-team";

export function AddCollaborator({ projectId }: { projectId: string }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const add = useAddMember(projectId);

  return (
    <form
      className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end rounded-xl p-4"
      style={{ background: "#fff", border: "1px solid var(--line)" }}
      onSubmit={(e) => {
        e.preventDefault();
        if (add.isPending) return;
        add.mutate({ email, role }, { onSuccess: () => { setEmail(""); setRole(""); } });
      }}
    >
      <FormField label="Collaborator's email">
        <input aria-label="Collaborator's email" type="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} className={inputCls} style={inputStyle} />
      </FormField>
      <FormField label="Their role">
        <input aria-label="Their role" required maxLength={64} value={role} placeholder="Designer"
          onChange={(e) => setRole(e.target.value)} className={inputCls} style={inputStyle} />
      </FormField>
      <PrimaryButton type="submit" icon={null} disabled={add.isPending}>
        {add.isPending ? "Adding…" : "Add"}
      </PrimaryButton>
    </form>
  );
}
