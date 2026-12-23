import { NextRequest } from "next/server";
import { deleteLink } from "@/server/services/workspace.service";
import { handle, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string; linkId: string }> };

export async function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id, linkId } = await params;
    await deleteLink(id, linkId, user.$id);
    return { ok: true };
  });
}
