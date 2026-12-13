import { NextRequest } from "next/server";
import { removeMember } from "@/server/services/member.service";
import { handle, requireUser } from "@/server/http";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string; userId: string }> }) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id, userId } = await params;
    await removeMember(id, userId, user.$id);
    return { ok: true };
  });
}
