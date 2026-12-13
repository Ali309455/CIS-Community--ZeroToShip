import { NextRequest } from "next/server";
import { ensureProfile, getUserProfile, updateProfile } from "@/server/services/profile.service";
import { handle, readJson, requireUser } from "@/server/http";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const account = await requireUser(request);
    await ensureProfile(account);
    return getUserProfile(account.$id, true);
  });
}

export async function PATCH(request: NextRequest) {
  return handle(async () => {
    const account = await requireUser(request);
    await ensureProfile(account);
    return updateProfile(account.$id, await readJson(request));
  });
}
