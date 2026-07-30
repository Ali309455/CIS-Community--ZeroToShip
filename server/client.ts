import { Client, TablesDB, Storage, Query } from "node-appwrite";

function getClient() {
  return new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_URL ?? "")
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "")
    .setKey(process.env.APPWRITE_API_KEY ?? "");
}

let _tables: TablesDB | null = null;
let _storage: Storage | null = null;

export function getTables() {
  if (!_tables) {
    _tables = new TablesDB(getClient());
  }
  return _tables;
}

export function getStorage() {
  if (!_storage) {
    _storage = new Storage(getClient());
  }
  return _storage;
}

export { Query };

export const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? "";
export const storageId = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID ?? "";

export const tableIds = {
  users: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_USERS ?? "users"),
  userLinks: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_USER_LINKS ?? "userLinks"),
  skills: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_SKILLS ?? "skills"),
  userSkills: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_USER_SKILLS ?? "userSkills"),
  projects: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECTS ?? "projects"),
  projectMembers: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_MEMBERS ?? "projectMembers"),
  projectSkillNeeds: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_SKILL_NEEDS ?? "projectSkillNeeds"),
  applications: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_APPLICATIONS ?? "applications"),
} as const;
