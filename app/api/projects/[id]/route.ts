import { NextRequest } from "next/server";
import { getProjectById, updateProject } from "@/server/services/project.service";
import { handle, readJson, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  return handle(async () => getProjectById((await params).id));
}

export async function PATCH(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    return updateProject((await params).id, user.$id, await readJson(request));
  });
}
