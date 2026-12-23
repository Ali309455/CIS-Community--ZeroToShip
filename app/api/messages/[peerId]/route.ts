import { NextRequest } from "next/server";
import { getThread, sendMessage } from "@/server/services/message.service";
import { handle, readJson, requireUser } from "@/server/http";

type Context = { params: Promise<{ peerId: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return getThread(user.$id, (await params).peerId);
  });
}

export async function POST(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return sendMessage(user.$id, (await params).peerId, await readJson(request));
  }, 201);
}
