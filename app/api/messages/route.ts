import { NextRequest } from "next/server";
import { listConversations } from "@/server/services/message.service";
import { handle, requireUser } from "@/server/http";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    return listConversations(user.$id);
  });
}
