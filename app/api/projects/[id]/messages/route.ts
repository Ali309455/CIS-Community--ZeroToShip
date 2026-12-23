import { NextRequest } from "next/server";
import { listMessages, postMessage } from "@/server/services/workspace.service";
import { handle, readJson, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return listMessages((await params).id, user.$id);
  });
}

export async function POST(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return postMessage((await params).id, user.$id, await readJson(request));
  }, 201);
}
