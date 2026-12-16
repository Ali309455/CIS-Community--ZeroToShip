import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { HttpError } from "@/server/http";
import { sendEmail } from "@/server/email";
import { verificationEmail } from "@/server/email-template";

const DAY = 24 * 60 * 60 * 1000;

function secret() {
  // A dedicated secret is best. The API key never leaves the server either, so it is a safe fallback.
  const value = process.env.EMAIL_TOKEN_SECRET || process.env.APPWRITE_API_KEY;
  if (!value) throw new HttpError(500, "Server is missing EMAIL_TOKEN_SECRET.");
  return `peerbuild-email-verification:${value}`;
}

const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

/** A link-sized proof that someone controls `email`. Signed, so nothing is stored. */
export function makeToken(userId: string, email: string): string {
  const body = Buffer.from(JSON.stringify({ u: userId, e: email.toLowerCase(), x: Date.now() + DAY })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token: unknown): { userId: string; email: string } {
  const bad = new HttpError(400, "This link is not valid. Ask for a new one from the banner in the app.");
  if (typeof token !== "string" || token.length > 1000) throw bad;
  const [body, signature] = token.split(".");
  if (!body || !signature) throw bad;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) throw bad;
  try {
    const { u, e, x } = JSON.parse(Buffer.from(body, "base64url").toString());
    if (typeof u !== "string" || typeof e !== "string" || typeof x !== "number") throw bad;
    if (Date.now() > x) throw new HttpError(400, "This link has expired. Ask for a new one from the banner in the app.");
    return { userId: u, email: e };
  } catch (error) {
    throw error instanceof HttpError ? error : bad;
  }
}

/** Where links in emails point. Set APP_URL in production; the request's own address is a fallback for local use. */
function appUrl(request: NextRequest) {
  return (process.env.APP_URL || request.nextUrl.origin).replace(/\/$/, "");
}

export async function sendVerificationEmail(
  request: NextRequest,
  account: { $id: string; name: string; email: string },
) {
  const base = appUrl(request);
  const link = `${base}/verify-email?token=${encodeURIComponent(makeToken(account.$id, account.email))}`;
  await sendEmail({ to: account.email, ...verificationEmail({ name: account.name, link, base }) });
}

// One email a minute per person. In memory, so it resets on restart, which is fine for this purpose.
const lastSent = new Map<string, number>();
export function checkCooldown(userId: string) {
  const wait = 60_000 - (Date.now() - (lastSent.get(userId) ?? 0));
  if (wait > 0) throw new HttpError(429, `Please wait ${Math.ceil(wait / 1000)} seconds before asking for another email.`);
  lastSent.set(userId, Date.now());
  if (lastSent.size > 5000) lastSent.delete(lastSent.keys().next().value as string);
}
