import { NextRequest } from "next/server";
import { createTask } from "@/server/services/workspace.service";
import { handle, readJson, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return createTask((await params).id, user.$id, await readJson(request));
  }, 201);
}
