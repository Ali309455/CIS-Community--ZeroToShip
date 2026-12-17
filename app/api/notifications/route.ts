import { NextRequest } from "next/server";
import { getNotifications } from "@/server/services/notification.service";
import { handle, requireUser } from "@/server/http";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    return getNotifications(user.$id);
  });
}
