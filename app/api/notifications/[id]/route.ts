import { NextRequest } from "next/server";
import { markNotificationRead } from "@/server/services/notification.service";
import { handle, requireUser } from "@/server/http";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id } = await params;
    return markNotificationRead(user.$id, id);
  });
}
