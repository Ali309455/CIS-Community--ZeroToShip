import { NextRequest } from "next/server";
import { deleteMessage } from "@/server/services/workspace.service";
import { handle, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string; messageId: string }> };

export async function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id, messageId } = await params;
    await deleteMessage(id, messageId, user.$id);
    return { ok: true };
  });
}
