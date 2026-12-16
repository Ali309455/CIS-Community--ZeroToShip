import { NextRequest } from "next/server";
import { ensureProfile, getUserProfile } from "@/server/services/profile.service";
import { handle, requireUser } from "@/server/http";
import { checkCooldown, sendVerificationEmail } from "@/server/verification";

/** Sends (or re-sends) the confirmation email to the signed-in person. */
export async function POST(request: NextRequest) {
  return handle(async () => {
    const account = await requireUser(request);
    await ensureProfile(account);
    if ((await getUserProfile(account.$id)).emailVerified) return { sent: false, verified: true };
    checkCooldown(account.$id);
    await sendVerificationEmail(request, account);
    return { sent: true, verified: false };
  });
}
