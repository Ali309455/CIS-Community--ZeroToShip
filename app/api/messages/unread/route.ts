import { NextRequest } from "next/server";
import { getUnreadCount } from "@/server/services/message.service";
import { handle, requireUser } from "@/server/http";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    return getUnreadCount(user.$id);
  });
}
