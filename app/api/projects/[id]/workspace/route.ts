import { NextRequest } from "next/server";
import { getWorkspace, updateWorkspaceNote } from "@/server/services/workspace.service";
import { handle, readJson, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return getWorkspace((await params).id, user.$id);
  });
}

export async function PATCH(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return updateWorkspaceNote((await params).id, user.$id, await readJson(request));
  });
}
