import { Client, TablesDB, Query, ID } from "node-appwrite";
import type { Models } from "node-appwrite";
import { bumpData } from "@/server/cache";

// Server only. Uses the secret API key, so every permission check must happen
// in the service layer before touching the database.

let _tables: TablesDB | null = null;

export function getTables() {
  if (!_tables) {
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_URL ?? "")
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "")
      .setKey(process.env.APPWRITE_API_KEY ?? "");
    const tables = new TablesDB(client);
    // Any write makes cached lists out of date.
    for (const name of ["createRow", "updateRow", "deleteRow"] as const) {
      const original = tables[name].bind(tables) as (...args: unknown[]) => Promise<unknown>;
      (tables as unknown as Record<string, unknown>)[name] = async (...args: unknown[]) => {
        try {
          return await original(...args);
        } finally {
          bumpData();
        }
      };
    }
    _tables = tables;
  }
  return _tables;
}

export { Query, ID };

export const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? "";

export const tableIds = {
  users: process.env.NEXT_PUBLIC_APPWRITE_TABLE_USERS || "users",
  userLinks: process.env.NEXT_PUBLIC_APPWRITE_TABLE_USER_LINKS || "userLinks",
  skills: process.env.NEXT_PUBLIC_APPWRITE_TABLE_SKILLS || "skills",
  userSkills: process.env.NEXT_PUBLIC_APPWRITE_TABLE_USER_SKILLS || "userSkills",
  projects: process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECTS || "projects",
  projectMembers: process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_MEMBERS || "projectMembers",
  projectSkillNeeds: process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_SKILL_NEEDS || "projectSkillNeeds",
  applications: process.env.NEXT_PUBLIC_APPWRITE_TABLE_APPLICATIONS || "applications",
  notifications: process.env.NEXT_PUBLIC_APPWRITE_TABLE_NOTIFICATIONS || "notifications",
  projectMessages: process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_MESSAGES || "projectMessages",
  projectTasks: process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_TASKS || "projectTasks",
  projectLinks: process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_LINKS || "projectLinks",
  workHistory: process.env.NEXT_PUBLIC_APPWRITE_TABLE_WORK_HISTORY || "workHistory",
  reviews: process.env.NEXT_PUBLIC_APPWRITE_TABLE_REVIEWS || "reviews",
  directConversations: process.env.NEXT_PUBLIC_APPWRITE_TABLE_DIRECT_CONVERSATIONS || "directConversations",
  directMessages: process.env.NEXT_PUBLIC_APPWRITE_TABLE_DIRECT_MESSAGES || "directMessages",
} as const;

const PAGE = 100;

/** Every matching row (Appwrite returns only 25 unless you page through). */
export async function listAll<T extends Models.Row>(tableId: string, queries: string[] = []): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const page = await getTables().listRows<T>({
      databaseId,
      tableId,
      queries: [...queries, Query.limit(PAGE), Query.offset(offset)],
    });
    rows.push(...page.rows);
    if (page.rows.length < PAGE) return rows;
  }
}

/** Rows where `column` is any of `values`, in chunks Appwrite accepts. */
export async function listIn<T extends Models.Row>(tableId: string, column: string, values: string[]): Promise<T[]> {
  const unique = [...new Set(values.filter(Boolean))];
  const rows: T[] = [];
  for (let i = 0; i < unique.length; i += PAGE) {
    rows.push(...(await listAll<T>(tableId, [Query.equal(column, unique.slice(i, i + PAGE))])));
  }
  return rows;
}

export async function findRow<T extends Models.Row>(tableId: string, rowId: string): Promise<T | null> {
  try {
    return await getTables().getRow<T>({ databaseId, tableId, rowId });
  } catch (error) {
    if ((error as { code?: number }).code === 404) return null;
    throw error;
  }
}
