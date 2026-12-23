import { NextRequest } from "next/server";
import { markThreadRead } from "@/server/services/message.service";
import { handle, requireUser } from "@/server/http";

type Context = { params: Promise<{ peerId: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return markThreadRead(user.$id, (await params).peerId);
  });
}
