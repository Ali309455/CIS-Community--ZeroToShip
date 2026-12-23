export const queryKeys = {
  projects: {
    all: ["projects"] as const,
    lists: () => [...queryKeys.projects.all, "list"] as const,
    list: (filters?: Record<string, string>) =>
      [...queryKeys.projects.lists(), filters] as const,
    details: () => [...queryKeys.projects.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.projects.details(), id] as const,
  },
  applications: {
    all: ["applications"] as const,
    sent: () => [...queryKeys.applications.all, "sent"] as const,
    received: () => [...queryKeys.applications.all, "received"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
  },
  users: {
    all: ["users"] as const,
    profile: (username: string) => [...queryKeys.users.all, "profile", username] as const,
    me: () => [...queryKeys.users.all, "me"] as const,
    stats: () => [...queryKeys.users.me(), "stats"] as const,
  },
  skills: {
    all: ["skills"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
  },
  workspace: {
    all: ["workspace"] as const,
    detail: (projectId: string) => [...queryKeys.workspace.all, "detail", projectId] as const,
    messages: (projectId: string) => [...queryKeys.workspace.all, "messages", projectId] as const,
  },
  messages: {
    all: ["messages"] as const,
    conversations: () => [...queryKeys.messages.all, "conversations"] as const,
    unread: () => [...queryKeys.messages.all, "unread"] as const,
    thread: (peerId: string) => [...queryKeys.messages.all, "thread", peerId] as const,
  },
};
