import { NextRequest } from "next/server";
import { listProjects, createProject } from "@/server/services/project.service";
import { assertEmailVerified, ensureProfile, getUserProfile } from "@/server/services/profile.service";
import { handle, readJson, requireUser } from "@/server/http";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  return handle(() =>
    listProjects({
      status: q.get("status") ?? undefined,
      skill: q.get("skill") ?? undefined,
      university: q.get("university") ?? undefined,
      ownerId: q.get("ownerId") ?? undefined,
      limit: Number(q.get("limit")) || undefined,
    }),
  );
}

export async function POST(request: NextRequest) {
  return handle(async () => {
    const account = await requireUser(request);
    await ensureProfile(account);
    await assertEmailVerified(account.$id);
    const profile = await getUserProfile(account.$id);
    return createProject(account.$id, profile.name, await readJson(request));
  }, 201);
}
