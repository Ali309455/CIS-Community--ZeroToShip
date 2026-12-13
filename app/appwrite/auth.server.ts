import { NextRequest } from "next/server";
import { Client, Account } from "node-appwrite";
import type { Models } from "node-appwrite";

export class AuthError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function authenticateUser(
  request: NextRequest,
): Promise<Models.User<Models.Preferences>> {
  const header = request.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) {
    throw new AuthError(401, "Please sign in");
  }

  try {
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_URL ?? "")
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "")
      .setJWT(header.slice(7));
    return await new Account(client).get();
  } catch {
    throw new AuthError(401, "Your session has expired. Please sign in again.");
  }
}
