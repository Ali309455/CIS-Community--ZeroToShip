import { createGoogle } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type UIMessage,
} from "ai";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isRecord, type AssistantProject, type AssistantSearchResult } from "@/lib/assistant/types";
import { buildAssistantCatalog, getCatalogProject, searchCatalog } from "@/server/assistant/catalog";
import { buildAssistantPrompt } from "@/server/assistant/prompt";
import { errorResponse, HttpError, requireUser } from "@/server/http";
import { checkRateLimit } from "@/server/rate-limit";
import { ensureProfile, getUserProfile } from "@/server/services/profile.service";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const DEFAULT_MODEL = "gemini-3.8-flash";
const MAX_BODY_CHARS = 100_000;
const MAX_MESSAGES = 20;
const MAX_CHARS_PER_MESSAGE = 2000;
const MAX_TOTAL_CHARS = 12_000;
const MESSAGE_LIMIT = 30;
const RATE_WINDOW_MS = 60 * 60 * 1000;

function parseMessages(raw: unknown[]): UIMessage[] {
  const kept: UIMessage[] = [];
  let total = 0;

  for (let i = raw.length - 1; i >= 0 && kept.length < MAX_MESSAGES; i--) {
    const value = raw[i];
    if (!isRecord(value)) continue;
    const role = value.role;
    if (role !== "user" && role !== "assistant") continue;
    if (!Array.isArray(value.parts)) continue;

    const chunks: string[] = [];
    for (const part of value.parts) {
      if (!isRecord(part) || part.type !== "text" || typeof part.text !== "string") continue;
      const chunk = part.text.trim();
      if (chunk) chunks.push(chunk);
    }
    if (chunks.length === 0) continue;

    const remaining = MAX_TOTAL_CHARS - total;
    if (remaining <= 0) break;
    const text = chunks.join("\n\n").slice(0, Math.min(MAX_CHARS_PER_MESSAGE, remaining));
    if (!text) continue;

    total += text.length;
    kept.push({ id: `history-${i}`, role, parts: [{ type: "text", text }] });
  }

  return kept.reverse();
}

function messageText(message: UIMessage): string {
  const chunks: string[] = [];
  for (const part of message.parts) {
    if (part.type === "text" && part.text.trim()) chunks.push(part.text.trim());
  }
  return chunks.join("\n\n");
}

function normalizeMessages(messages: UIMessage[]): UIMessage[] {
  const merged: UIMessage[] = [];
  for (const message of messages) {
    const last = merged[merged.length - 1];
    if (last && last.role === message.role) {
      const text = `${messageText(last)}\n\n${messageText(message)}`;
      merged[merged.length - 1] = { ...last, parts: [{ type: "text", text }] };
    } else {
      merged.push(message);
    }
  }
  while (merged.length > 0 && merged[0].role !== "user") merged.shift();
  return merged;
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new HttpError(503, "The project assistant is not set up yet. Please try again later.");
    }

    const limit = checkRateLimit(user.$id, MESSAGE_LIMIT, RATE_WINDOW_MS);
    if (!limit.allowed) {
      const response = NextResponse.json(
        { error: "You have reached the assistant limit for now. Please try again later." },
        { status: 429 },
      );
      response.headers.set("Retry-After", String(limit.retryAfterSeconds));
      return response;
    }

    const declaredLength = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_CHARS) {
      throw new HttpError(413, "That request is too large. Please shorten your message and try again.");
    }
    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_CHARS) {
      throw new HttpError(413, "That request is too large. Please shorten your message and try again.");
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      throw new HttpError(400, "Invalid request body");
    }
    if (!isRecord(body) || !Array.isArray(body.messages)) throw new HttpError(400, "Invalid request body");

    const messages = normalizeMessages(parseMessages(body.messages));
    if (!messages.some((message) => message.role === "user")) {
      throw new HttpError(400, "Send a message to get started.");
    }

    await ensureProfile(user);
    const profile = await getUserProfile(user.$id);
    const catalog = await buildAssistantCatalog(profile);

    const tools = {
      searchProjects: tool({
        description:
          "Search active PeerBuild projects. Returns matching projects with open roles, matched user skills, and the total count. Use this first when recommending projects.",
        inputSchema: z.object({
          query: z.string().max(200).optional().describe("Keywords from the student's request, such as 'AI study app' or 'design'."),
          skill: z.string().max(64).optional().describe("Exact skill name, such as React, Python, or UI/UX. If unsure of the exact name, use query instead."),
          status: z.enum(["idea", "in_progress", "recruiting"]).optional().describe("Filter by project status."),
          university: z.string().max(128).optional().describe("University name, such as NED University of Engineering & Technology. Common names and abbreviations like NED or IBA are accepted."),
          includeMine: z.boolean().optional().describe("Include projects the student already owns or joined. Defaults to false."),
          onlyOpenRoles: z.boolean().optional().describe("Only include projects with at least one open role. Defaults to true."),
          limit: z.number().int().min(1).max(8).optional().describe("Maximum projects to return. Defaults to 5."),
        }),
        execute: async (input): Promise<AssistantSearchResult> => searchCatalog(catalog, input),
      }),
      getProject: tool({
        description: "Get full catalog details for one project by its ID, including roles and a longer description.",
        inputSchema: z.object({
          projectId: z.string().max(128).describe("Project ID from searchProjects."),
        }),
        execute: async ({ projectId }): Promise<AssistantProject | null> => getCatalogProject(catalog, projectId),
      }),
    };

    const google = createGoogle({ apiKey });
    const model = google(process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL);
    const result = streamText({
      model,
      system: buildAssistantPrompt(profile, catalog),
      messages: await convertToModelMessages(messages.map(({ role, parts }) => ({ role, parts }))),
      tools,
      stopWhen: isStepCount(4),
      abortSignal: request.signal,
      temperature: 0.4,
      // Thinking tokens count towards this limit, so leave room for the actual reply.
      maxOutputTokens: 4000,
      reasoning: "low",
      onFinish: ({ finishReason, text }) => {
        if (!text.trim()) console.warn("Assistant reply had no text. Finish reason:", finishReason);
      },
    });

    const stream = toUIMessageStream({
      stream: result.stream,
      tools,
      onError: (error) => {
        console.error("Assistant stream error:", error);
        if (process.env.NODE_ENV === "development" && error instanceof Error) {
          return `The assistant hit an error: ${error.message}`;
        }
        return "The assistant could not finish that reply. Please try again.";
      },
    });
    return createUIMessageStreamResponse({ stream });
  } catch (error) {
    return errorResponse(error);
  }
}
