import { NextRequest } from "next/server";
import { authenticateUser } from "@/app/appwrite/auth.server";

export async function getUserIdFromRequest(request: NextRequest): Promise<string | null> {
  try {
    const user = await authenticateUser(request);
    return user.$id;
  } catch {
    return null;
  }
}
