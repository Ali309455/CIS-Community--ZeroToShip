import authService from "@/app/appwrite/auth";

// Appwrite JWTs last 15 minutes. Keep one in memory and renew it before then.
const LIFETIME = 10 * 60 * 1000;
let cached: { jwt: string; until: number } | null = null;

export async function getToken(): Promise<string | null> {
  if (cached && Date.now() < cached.until) return cached.jwt;
  const jwt = await authService.createJWT();
  cached = jwt ? { jwt, until: Date.now() + LIFETIME } : null;
  return cached?.jwt ?? null;
}

export function clearToken() {
  cached = null;
}
