// setup-tables.mjs
//
// Run this ONCE with Node to create the database schema via the server
// SDK + an API key. This is the "not manual" path — the client SDK
// (appwrite package used in dbservice.ts) cannot create tables/columns,
// only read/write rows. Console click-through is the other valid option;
// this script just automates it and is safe to re-run (it skips
// tables/columns that already exist... roughly — Appwrite will throw on
// duplicates, wrap in try/catch per resource if you re-run often).
//
// Usage:
//   npm install node-appwrite
//   APPWRITE_API_KEY=... node setup-tables.mjs

import { Client, TablesDB, ID, Permission, Role } from "node-appwrite";

const client = new Client()
  .setEndpoint(process.env.APPWRITE_URL)
  .setProject(process.env.APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const tablesDB = new TablesDB(client);
const databaseId = process.env.APPWRITE_DATABASE_ID;

async function ensureTable(tableId, name, permissions) {
  try {
    await tablesDB.createTable({ databaseId, tableId, name, permissions });
    console.log(`created table: ${tableId}`);
  } catch (e) {
    console.log(`skip table ${tableId}: ${e.message}`);
  }
}

async function run() {
  const authed = [
    Permission.read(Role.users()),
    Permission.create(Role.users()),
    Permission.update(Role.users()),
    Permission.delete(Role.users()),
  ];

  await ensureTable("users", "users", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "users", key: "name", size: 128, required: true });
  await tablesDB.createEmailColumn({ databaseId, tableId: "users", key: "email", required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "users", key: "department", size: 128, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "users", key: "university", size: 128, required: true });

  await ensureTable("userLinks", "userLinks", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "userLinks", key: "userId", size: 36, required: true });
  await tablesDB.createEnumColumn({
    databaseId, tableId: "userLinks", key: "platform",
    elements: ["linkedin", "github", "portfolio", "twitter", "other"], required: true,
  });
  await tablesDB.createUrlColumn({ databaseId, tableId: "userLinks", key: "url", required: true });
  await tablesDB.createIndex({ databaseId, tableId: "userLinks", key: "idx_userId", type: "key", columns: ["userId"] });

  await ensureTable("skills", "skills", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "skills", key: "name", size: 64, required: true });
  await tablesDB.createEnumColumn({
    databaseId, tableId: "skills", key: "category",
    elements: ["Frontend", "Backend", "Design", "Data", "Mobile", "DevOps", "Other"], required: true,
  });

  await ensureTable("userSkills", "userSkills", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "userSkills", key: "userId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "userSkills", key: "skillId", size: 36, required: true });
  await tablesDB.createEnumColumn({
    databaseId, tableId: "userSkills", key: "proficiencyLevel",
    elements: ["beginner", "intermediate", "expert"], required: true,
  });
  await tablesDB.createIndex({ databaseId, tableId: "userSkills", key: "idx_userId", type: "key", columns: ["userId"] });

  await ensureTable("projects", "projects", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "projects", key: "ownerId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "projects", key: "ownerName", size: 128, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "projects", key: "title", size: 128, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "projects", key: "description", size: 5000, required: true });
  await tablesDB.createEnumColumn({
    databaseId, tableId: "projects", key: "status",
    elements: ["idea", "in_progress", "recruiting", "completed"], required: true,
  });
  await tablesDB.createEnumColumn({
    databaseId, tableId: "projects", key: "scale",
    elements: ["personal", "industry_level"], required: true,
  });
  await tablesDB.createIndex({ databaseId, tableId: "projects", key: "idx_ownerId", type: "key", columns: ["ownerId"] });
  await tablesDB.createIndex({ databaseId, tableId: "projects", key: "idx_status", type: "key", columns: ["status"] });

  await ensureTable("projectMembers", "projectMembers", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "projectMembers", key: "projectId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "projectMembers", key: "userId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "projectMembers", key: "role", size: 64, required: true });
  await tablesDB.createIndex({ databaseId, tableId: "projectMembers", key: "idx_projectId", type: "key", columns: ["projectId"] });
  await tablesDB.createIndex({ databaseId, tableId: "projectMembers", key: "idx_userId", type: "key", columns: ["userId"] });

  await ensureTable("projectSkillNeeds", "projectSkillNeeds", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "projectSkillNeeds", key: "projectId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "projectSkillNeeds", key: "skillId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "projectSkillNeeds", key: "roleTitle", size: 64, required: true });
  await tablesDB.createIntegerColumn({ databaseId, tableId: "projectSkillNeeds", key: "spotsOpen", required: true, min: 0 });
  await tablesDB.createIndex({ databaseId, tableId: "projectSkillNeeds", key: "idx_projectId", type: "key", columns: ["projectId"] });
  await tablesDB.createIndex({ databaseId, tableId: "projectSkillNeeds", key: "idx_skillId", type: "key", columns: ["skillId"] });

  await ensureTable("applications", "applications", authed);
  await tablesDB.createStringColumn({ databaseId, tableId: "applications", key: "projectId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "applications", key: "applicantId", size: 36, required: true });
  await tablesDB.createStringColumn({ databaseId, tableId: "applications", key: "skillId", size: 36, required: false });
  await tablesDB.createEnumColumn({
    databaseId, tableId: "applications", key: "status",
    elements: ["pending", "accepted", "rejected"], required: true,
  });
  await tablesDB.createIndex({ databaseId, tableId: "applications", key: "idx_projectId", type: "key", columns: ["projectId"] });
  await tablesDB.createIndex({ databaseId, tableId: "applications", key: "idx_applicantId", type: "key", columns: ["applicantId"] });

  console.log("done.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
