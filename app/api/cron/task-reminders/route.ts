import { timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";
import { handle, HttpError } from "@/server/http";
import { sendDueTaskReminders } from "@/server/services/task-reminder.service";

export const maxDuration = 60;

function assertAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) throw new HttpError(503, "CRON_SECRET is not configured");
  const expected = Buffer.from(`Bearer ${secret}`);
  const provided = Buffer.from(request.headers.get("authorization") ?? "");
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    throw new HttpError(401, "Unauthorized");
  }
}

export async function GET(request: NextRequest) {
  return handle(async () => {
    assertAuthorized(request);
    const baseUrl = (process.env.APP_URL || request.nextUrl.origin).replace(/\/+$/, "");
    return sendDueTaskReminders({ baseUrl });
  });
}
