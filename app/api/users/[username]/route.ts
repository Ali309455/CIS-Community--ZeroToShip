import { NextRequest } from "next/server";
import { getUserProfile } from "@/server/services/profile.service";
import { handle } from "@/server/http";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  // Public: never includes the email address.
  return handle(async () => getUserProfile((await params).username));
}
