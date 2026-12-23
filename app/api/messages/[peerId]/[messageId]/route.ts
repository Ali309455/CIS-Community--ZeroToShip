import { NextRequest } from "next/server";
import { deleteMessage } from "@/server/services/message.service";
import { handle, requireUser } from "@/server/http";

type Context = { params: Promise<{ peerId: string; messageId: string }> };

export async function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    const { peerId, messageId } = await params;
    await deleteMessage(user.$id, peerId, messageId);
    return { ok: true };
  });
}
