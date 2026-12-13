import { NextRequest } from "next/server";
import { addMember } from "@/server/services/member.service";
import { handle, readJson, requireUser } from "@/server/http";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(request);
    await addMember((await params).id, user.$id, await readJson(request));
    return { ok: true };
  }, 201);
}
