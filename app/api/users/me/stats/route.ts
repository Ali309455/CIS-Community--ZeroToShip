import { NextRequest } from "next/server";
import { getDashboardStats } from "@/server/services/stats.service";
import { handle, requireUser } from "@/server/http";

export async function GET(request: NextRequest) {
  return handle(async () => getDashboardStats((await requireUser(request)).$id));
}
