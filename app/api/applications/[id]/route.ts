import { NextRequest } from "next/server";
import { decideApplication } from "@/server/services/application.service";
import { handle, readJson, requireUser } from "@/server/http";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id } = await params;
    const { status } = await readJson(request);
    return decideApplication(id, user.$id, status);
  });
}
