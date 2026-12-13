import { NextRequest } from "next/server";
import { getSentApplications, getReceivedApplications, applyToProject } from "@/server/services/application.service";
import { handle, readJson, requireUser } from "@/server/http";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    return request.nextUrl.searchParams.get("direction") === "received"
      ? getReceivedApplications(user.$id)
      : getSentApplications(user.$id);
  });
}

export async function POST(request: NextRequest) {
  return handle(async () => {
    const user = await requireUser(request);
    return applyToProject(user.$id, await readJson(request));
  }, 201);
}
