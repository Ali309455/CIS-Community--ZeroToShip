import { NextRequest } from "next/server";
import { markAllNotificationsRead } from "@/server/services/notification.service";
import { handle, requireUser } from "@/server/http";

export async function POST(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    return markAllNotificationsRead(user.$id);
  });
}
