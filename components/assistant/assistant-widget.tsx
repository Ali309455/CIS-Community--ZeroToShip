"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Send, Sparkles, Square, X } from "lucide-react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { AssistantProjectCard } from "@/components/assistant/project-result";
import { SpinnerIcon } from "@/components/shared/ui";
import {
  isAssistantProject,
  isAssistantSearchResult,
  isRecord,
  type AssistantProject,
} from "@/lib/assistant/types";
import { getToken } from "@/lib/auth-token";
import type { UserProfile } from "@/lib/models";

interface ToolView {
  name: string;
  state: string;
  output: unknown;
}

function readToolView(part: unknown): ToolView | null {
  if (!isRecord(part) || typeof part.type !== "string") return null;
  let name: string | null = null;
  if (part.type.startsWith("tool-")) name = part.type.slice("tool-".length);
  else if (part.type === "dynamic-tool" && typeof part.toolName === "string") name = part.toolName;
  if (!name) return null;
  return {
    name,
    state: typeof part.state === "string" ? part.state : "",
    output: part.output,
  };
}

function messageText(message: UIMessage): string {
  const chunks: string[] = [];
  for (const part of message.parts) {
    if (part.type !== "text") continue;
    const text = part.text.trim();
    if (text) chunks.push(text);
  }
  return chunks.join("\n\n");
}

function hasVisibleContent(message: UIMessage): boolean {
  return message.parts.some((part) => {
    if (part.type === "text") return part.text.trim().length > 0;
    const view = readToolView(part);
    return view !== null && (view.name === "searchProjects" || view.name === "getProject");
  });
}

function parseErrorMessage(message: string): string {
  if (!message.startsWith("{")) return message;
  try {
    const parsed: unknown = JSON.parse(message);
    if (isRecord(parsed) && typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error.trim();
    }
  } catch {
    return message;
  }
  return message;
}

function friendlyError(error: Error): string {
  const message = parseErrorMessage(error.message.trim());
  if (/failed to fetch|networkerror|load failed|fetch failed|network request failed/i.test(message)) {
    return "Could not reach the assistant. Check your connection and try again.";
  }
  if (!message || message.length > 300 || /<html|<!doctype/i.test(message)) {
    return "The assistant could not respond. Please try again.";
  }
  return message;
}

function toolNote(kind: "loading" | "error", text: string) {
  return (
    <div
      className="flex items-center gap-2 border px-2.5 py-2 text-xs text-muted-text"
      style={{ borderColor: "var(--line)", background: "var(--surface)" }}
    >
      {kind === "loading" && <SpinnerIcon size={13} />}
      <span className={kind === "loading" ? "font-semibold" : undefined}>{text}</span>
    </div>
  );
}

function UserMessage({ message }: { message: UIMessage }) {
  const text = messageText(message);
  if (!text) return null;
  return (
    <div className="flex justify-end">
      <div
        className="max-w-[85%] px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap"
        style={{ background: "var(--solid)", color: "var(--on-solid)" }}
      >
        {text}
      </div>
    </div>
  );
}

function AssistantMessage({ message, pending }: { message: UIMessage; pending: boolean }) {
  const text = messageText(message);
  const seen = new Set<string>();
  const content: React.ReactNode[] = [];

  for (const [index, part] of message.parts.entries()) {
    const view = readToolView(part);
    if (!view || (view.name !== "searchProjects" && view.name !== "getProject")) continue;
    const key = `${view.name}-${index}`;
    const isSearch = view.name === "searchProjects";

    if (
      view.state === "input-streaming" ||
      view.state === "input-available" ||
      view.state === "approval-requested" ||
      view.state === "approval-responded"
    ) {
      content.push(
        <div key={key}>
          {toolNote("loading", isSearch ? "Searching projects..." : "Loading project details...")}
        </div>,
      );
      continue;
    }

    if (view.state === "output-error" || view.state === "output-denied") {
      content.push(
        <div key={key}>
          {toolNote("error", isSearch ? "Could not load projects." : "Could not load project details.")}
        </div>,
      );
      continue;
    }

    if (view.state !== "output-available") continue;

    if (isSearch) {
      if (!isAssistantSearchResult(view.output)) {
        content.push(
          <div key={key}>{toolNote("error", "Could not load projects.")}</div>,
        );
        continue;
      }
      const result = view.output;
      if (result.projects.length === 0) {
        content.push(
          <div key={key}>{toolNote("error", "No matching projects found.")}</div>,
        );
        continue;
      }
      const fresh = result.projects.filter((project) => !seen.has(project.id));
      for (const project of fresh) seen.add(project.id);
      if (fresh.length === 0) continue;
      content.push(
        <div key={key} className="flex flex-col gap-2">
          {fresh.map((project) => (
            <AssistantProjectCard key={project.id} project={project} />
          ))}
          {result.count > result.projects.length && (
            <p className="px-1 text-[11px] text-muted-text">
              Showing {result.projects.length} of {result.count} matching projects.
            </p>
          )}
        </div>,
      );
      continue;
    }

    if (view.output === null) {
      content.push(
        <div key={key}>{toolNote("error", "Project not found.")}</div>,
      );
      continue;
    }
    if (!isAssistantProject(view.output)) {
      content.push(
        <div key={key}>{toolNote("error", "Could not load project details.")}</div>,
      );
      continue;
    }
    const project: AssistantProject = view.output;
    if (seen.has(project.id)) continue;
    seen.add(project.id);
    content.push(<AssistantProjectCard key={key} project={project} />);
  }

  if (!text && content.length === 0) {
    if (pending) return null;
    return toolNote("error", "No reply came back. Please try asking again.");
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {text && (
        <div
          className="border px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap"
          style={{ borderColor: "var(--line)", background: "var(--raise)" }}
        >
          {text}
        </div>
      )}
      {content}
    </div>
  );
}

export function AssistantWidget({ profile }: { profile: UserProfile }) {
  const transport = useMemo(
    () =>
      new DefaultChatTransport<UIMessage>({
        api: "/api/assistant",
        fetch: async (input, init) => {
          const headers = new Headers(init?.headers);
          try {
            const token = await getToken();
            if (token) headers.set("Authorization", `Bearer ${token}`);
          } catch {
            // Continue without a token; the route answers 401 and the error banner explains.
          }
          return globalThis.fetch(input, { ...init, headers });
        },
      }),
    [],
  );

  const { messages, sendMessage, setMessages, status, error, stop, clearError } = useChat({ transport });
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const busy = status === "submitted" || status === "streaming";
  const lastMessage = messages[messages.length - 1];
  const waiting =
    busy &&
    (!lastMessage ||
      lastMessage.role === "user" ||
      (lastMessage.role === "assistant" && !hasVisibleContent(lastMessage)));

  const firstName = profile.name.trim().split(/\s+/)[0] || "there";
  const suggestions = useMemo(() => {
    const items: string[] = [];
    const topSkill = profile.skills[0]?.label.trim();
    if (topSkill) items.push(`Projects that need ${topSkill}`);
    const university = profile.university.trim();
    if (university) items.push(`Open projects at ${university}`);
    items.push(profile.skills.length > 0 ? "Which open roles fit my skills?" : "Show open projects I can join");
    items.push("Find recruiting projects");
    return [...new Set(items)].slice(0, 4);
  }, [profile.skills, profile.university]);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  const resetChat = useCallback(() => {
    stop();
    clearError();
    setMessages([]);
    setInput("");
  }, [stop, clearError, setMessages]);

  const submit = useCallback(
    async (value: string) => {
      const text = value.trim();
      if (!text || busy) return;
      setInput("");
      clearError();
      try {
        await sendMessage({ text });
      } catch (sendError) {
        console.error("Assistant send failed:", sendError);
      }
    },
    [busy, clearError, sendMessage],
  );

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input, open]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, messages, status]);

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
          }
        }}
        aria-label={open ? "Close project assistant" : "Open project assistant"}
        aria-expanded={open}
        aria-controls={open ? "assistant-panel" : undefined}
        className="fixed right-4 bottom-4 z-40 flex h-14 w-14 items-center justify-center rounded-[2px] shadow-xl transition-transform hover:-translate-y-0.5 sm:right-5 sm:bottom-5"
        style={{ background: "var(--signal)", color: "var(--on-signal)" }}
      >
        {open ? <X size={22} /> : <Sparkles size={24} />}
      </button>

      {open && (
        <section
          id="assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="assistant-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              close();
            }
          }}
          className="pb-pop fixed inset-x-3 top-20 bottom-20 z-40 flex flex-col overflow-hidden border bg-surface text-ink shadow-2xl sm:inset-auto sm:right-5 sm:bottom-24 sm:h-[36rem] sm:max-h-[calc(100dvh_-_7rem)] sm:w-[24rem] sm:max-w-[calc(100vw_-_2.5rem)]"
          style={{ borderColor: "var(--line-strong)" }}
        >
          <div
            className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2.5"
            style={{ borderColor: "var(--line)" }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center"
                style={{ background: "var(--tint)", color: "var(--signal-text)" }}
              >
                <Sparkles size={15} />
              </span>
              <div className="min-w-0">
                <p id="assistant-title" className="truncate text-sm leading-tight font-bold">
                  Project assistant
                </p>
                <p className="truncate text-[11px] leading-tight text-muted-text">
                  Read-only help finding projects
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    resetChat();
                    inputRef.current?.focus();
                  }}
                  className="flex h-9 w-9 items-center justify-center border hover:bg-raise"
                  style={{ borderColor: "var(--line)" }}
                  aria-label="New chat"
                  title="New chat"
                >
                  <RotateCcw size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={close}
                className="flex h-9 w-9 items-center justify-center border hover:bg-raise"
                style={{ borderColor: "var(--line)" }}
                aria-label="Close assistant"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div
            ref={listRef}
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-3"
            aria-label="Conversation"
          >
            {messages.length === 0 && !busy ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center"
                    style={{ background: "var(--tint)", color: "var(--signal-text)" }}
                  >
                    <Sparkles size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold">Hi {firstName}!</p>
                    <p className="mt-1 text-sm text-muted-text">
                      I can find open projects that fit your skills and explain which roles need you.
                    </p>
                  </div>
                </div>
                {profile.skills.length === 0 && (
                  <p
                    className="border px-2.5 py-2 text-xs text-muted-text"
                    style={{ borderColor: "var(--line)", background: "var(--surface)" }}
                  >
                    Add your skills in{" "}
                    <Link
                      href="/settings"
                      className="font-semibold underline"
                      onClick={() => setOpen(false)}
                    >
                      Settings
                    </Link>{" "}
                    for better matches.
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void submit(suggestion)}
                      className="pb-chip text-left text-[13px]"
                      disabled={busy}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => {
                if (message.role === "user") return <UserMessage key={message.id} message={message} />;
                if (message.role === "assistant") return <AssistantMessage key={message.id} message={message} pending={busy && message === lastMessage} />;
                return null;
              })
            )}
            {waiting && (
              <div role="status" className="flex items-center gap-2 px-1 text-xs font-semibold text-muted-text">
                <SpinnerIcon size={13} /> Thinking...
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="flex shrink-0 items-start gap-2 border-t px-3 py-2 text-xs"
              style={{
                borderColor: "var(--line)",
                background: "var(--tint)",
                color: "var(--signal-text)",
              }}
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <p className="min-w-0 flex-1 leading-snug">{friendlyError(error)}</p>
              <button
                type="button"
                onClick={() => clearError()}
                className="shrink-0 p-0.5"
                aria-label="Dismiss error"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="shrink-0 border-t px-3 py-2.5" style={{ borderColor: "var(--line)" }}>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void submit(input);
              }}
              className="flex items-end gap-2"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    void submit(input);
                  }
                }}
                rows={1}
                maxLength={2000}
                placeholder="Ask about projects that fit your skills..."
                aria-label="Message the project assistant"
                className="pb-control max-h-28 min-h-11 flex-1 resize-none px-3 py-2.5 text-sm leading-snug"
              />
              {busy ? (
                <button
                  type="button"
                  onClick={() => stop()}
                  className="pb-btn pb-btn-line h-11 w-11 shrink-0 px-0"
                  aria-label="Stop generating"
                  title="Stop"
                >
                  <Square size={14} fill="currentColor" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="pb-btn pb-btn-signal h-11 w-11 shrink-0 px-0"
                  aria-label="Send message"
                  title="Send"
                >
                  <Send size={16} />
                </button>
              )}
            </form>
            <p className="mt-1.5 text-[11px] leading-snug text-muted-text">
              Read-only assistant. Details can be out of date; open a project to apply.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
