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

function getAccountWithJWT(jwt: string) {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_URL ?? "")
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "")
    .setJWT(jwt);
  return new Account(client);
}

function extractJWT(request: NextRequest): string | null {
  const header = request.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice(7);
}

export async function authenticateUser(
  request: NextRequest,
): Promise<Models.User<Models.Preferences>> {
  const jwt = extractJWT(request);
  if (!jwt) {
    throw new AuthError(401, "Missing or invalid Authorization header");
  }

  try {
    const account = getAccountWithJWT(jwt);
    return await account.get();
  } catch {
    throw new AuthError(401, "Invalid or expired JWT");
  }
}

export async function getOptionalUser(
  request: NextRequest,
): Promise<Models.User<Models.Preferences> | null> {
  try {
    return await authenticateUser(request);
  } catch {
    return null;
  }
}

export async function getUserIdFromRequest(
  request: NextRequest,
): Promise<string | null> {
  const user = await getOptionalUser(request);
  return user?.$id ?? null;
}
