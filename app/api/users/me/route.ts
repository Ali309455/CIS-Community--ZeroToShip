import { NextRequest } from "next/server";
import { ensureProfile, getUserProfile, updateProfile } from "@/server/services/profile.service";
import { handle, readJson, requireUser } from "@/server/http";
import { checkCooldown, sendVerificationEmail } from "@/server/verification";

/** Creates the profile on first sight. A new, unconfirmed account gets its confirmation email straight away. */
async function ensureAndWelcome(request: NextRequest, account: Parameters<typeof ensureProfile>[0] & { $id: string; name: string; email: string }) {
  const created = await ensureProfile(account);
  if (created && !account.emailVerification) {
    checkCooldown(account.$id); // so "send again" cannot be hit straight away
    await sendVerificationEmail(request, account).catch((error) => console.error("Confirmation email failed:", error));
  }
}

export async function GET(request: NextRequest) {
  return handle(async () => {
    const account = await requireUser(request);
    await ensureAndWelcome(request, account);
    return getUserProfile(account.$id, true);
  });
}

export async function PATCH(request: NextRequest) {
  return handle(async () => {
    const account = await requireUser(request);
    await ensureAndWelcome(request, account);
    return updateProfile(account.$id, await readJson(request));
  });
}
