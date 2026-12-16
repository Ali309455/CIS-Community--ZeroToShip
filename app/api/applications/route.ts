import { NextRequest } from "next/server";
import { getSentApplications, getReceivedApplications, applyToProject } from "@/server/services/application.service";
import { handle, readJson, requireUser } from "@/server/http";
import { assertEmailVerified, ensureProfile } from "@/server/services/profile.service";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    return request.nextUrl.searchParams.get("direction") === "received"
      ? getReceivedApplications(user.$id)
      : getSentApplications(user.$id);
  });
}

export async function POST(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    await ensureProfile(user);
    await assertEmailVerified(user.$id);
    return applyToProject(user.$id, await readJson(request));
  }, 201);
}
