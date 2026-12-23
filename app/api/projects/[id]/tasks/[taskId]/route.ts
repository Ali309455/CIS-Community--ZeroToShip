import { NextRequest } from "next/server";
import { deleteTask, updateTask } from "@/server/services/workspace.service";
import { handle, readJson, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string; taskId: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id, taskId } = await params;
    return updateTask(id, taskId, user.$id, await readJson(request));
  });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id, taskId } = await params;
    await deleteTask(id, taskId, user.$id);
    return { ok: true };
  });
}
