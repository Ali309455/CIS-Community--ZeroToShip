import { NextRequest, NextResponse } from "next/server";
import { authenticateUser, AuthError } from "@/app/appwrite/auth.server";

/** Throw from any service to return a specific status code to the client. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const requireUser = (request: NextRequest) => authenticateUser(request);

export async function readJson(request: NextRequest): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") throw new HttpError(400, "Invalid request body");
  return body as Record<string, unknown>;
}

/** Trimmed string field with a length limit. */
export function text(value: unknown, label: string, max: number, required = true): string {
  const s = typeof value === "string" ? value.trim() : "";
  if (required && !s) throw new HttpError(400, `${label} is required`);
  if (s.length > max) throw new HttpError(400, `${label} must be at most ${max} characters`);
  return s;
}

export function errorResponse(error: unknown) {
  if (error instanceof HttpError || error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  // While developing, say what broke (e.g. a missing table or API key scope).
  const detail = process.env.NODE_ENV === "development" && error instanceof Error ? `: ${error.message}` : "";
  return NextResponse.json({ error: `Something went wrong${detail}` }, { status: 500 });
}

export async function handle(run: () => Promise<unknown>, status = 200) {
  try {
    return NextResponse.json(await run(), { status });
  } catch (error) {
    return errorResponse(error);
  }
}
