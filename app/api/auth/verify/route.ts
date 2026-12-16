import { NextRequest } from "next/server";
import { markEmailVerified } from "@/server/services/profile.service";
import { handle, readJson } from "@/server/http";
import { readToken } from "@/server/verification";

/** Confirms an email from the link. The signed token is the proof, so no sign-in is needed. */
export async function POST(request: NextRequest) {
  return handle(async () => {
    const { userId, email } = readToken((await readJson(request)).token);
    await markEmailVerified(userId, email);
    return { verified: true };
  });
}
