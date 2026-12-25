// Creates the database tables and starter skills. Safe to run again.
//
//   npm run setup:db      (reads .env.local)
//
// Never put keys in this file.

import { Client, TablesDB, TablesDBIndexType, ID, Query } from "node-appwrite";

// =====================================================================
// Helpers
// =====================================================================

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env.local`);
  return value;
}

let indent = 0;
function log(msg: string) {
  console.log("  ".repeat(indent) + msg);
}

function ok() {
  log("✓ already exists");
}

function created(label: string) {
  log(`✓ created ${label}`);
}

function updated(label: string) {
  log(`✓ updated ${label}`);
}

function skipped(label: string, reason: string) {
  log(`- skipped ${label} (${reason})`);
}

// =====================================================================
// Column / Index descriptor types (schema definition helpers)
// =====================================================================

type ColumnDef =
  | {
      type: "varchar";
      key: string;
      size: number;
      required: boolean;
      xdefault?: string;
    }
  | {
      type: "email";
      key: string;
      required: boolean;
      xdefault?: string;
    }
  | {
      type: "url";
      key: string;
      required: boolean;
      xdefault?: string;
    }
  | {
      type: "enum";
      key: string;
      elements: string[];
      required: boolean;
      xdefault?: string;
    }
  | {
      type: "integer";
      key: string;
      required: boolean;
      min?: number;
      max?: number;
      xdefault?: number;
    }
  | {
      type: "text";
      key: string;
      required: boolean;
      xdefault?: string;
    }
  | {
      type: "mediumtext";
      key: string;
      required: boolean;
    }
  | {
      type: "boolean";
      key: string;
      required: boolean;
      xdefault?: boolean;
    };

type IndexDef = {
  key: string;
  type: TablesDBIndexType;
  columns: string[];
  orders?: string[];
};

// =====================================================================
// Schema — one entry per table
// =====================================================================

interface TableSchema {
  tableId: string;
  name: string;
  columns: ColumnDef[];
  indexes: IndexDef[];
}

function buildSchema(): TableSchema[] {
  const t = (id: string, fallback: string) =>
    process.env[`APPWRITE_TABLE_${id.toUpperCase()}`] ??
    process.env[`NEXT_PUBLIC_APPWRITE_TABLE_${id.toUpperCase()}`] ??
    fallback;

  return [
    {
      tableId: t("USERS", "users"),
      name: "users",
      columns: [
        { type: "varchar", key: "name", size: 128, required: true },
        { type: "email", key: "email", required: true },
        {
          type: "varchar",
          key: "department",
          size: 128,
          required: true,
        },
        {
          type: "varchar",
          key: "university",
          size: 128,
          required: true,
        },
        // Profile photo, a small cropped image stored as a data URL.
        { type: "mediumtext", key: "avatar", required: false },
        // The email address that has been confirmed. Matches `email` once verified.
        { type: "varchar", key: "verifiedEmail", size: 320, required: false },
      ],
      indexes: [
        {
          key: "idx_university",
          type: TablesDBIndexType.Key,
          columns: ["university"],
        },
      ],
    },
    {
      tableId: t("USER_LINKS", "userLinks"),
      name: "userLinks",
      columns: [
        {
          type: "varchar",
          key: "userId",
          size: 36,
          required: true,
        },
        {
          type: "enum",
          key: "platform",
          elements: ["linkedin", "github", "portfolio", "twitter", "other"],
          required: true,
        },
        { type: "url", key: "url", required: true },
      ],
      indexes: [
        {
          key: "idx_userId",
          type: TablesDBIndexType.Key,
          columns: ["userId"],
        },
      ],
    },
    {
      tableId: t("SKILLS", "skills"),
      name: "skills",
      columns: [
        { type: "varchar", key: "name", size: 64, required: true },
        {
          type: "enum",
          key: "category",
          elements: [
            "Frontend",
            "Backend",
            "Design",
            "Data",
            "Mobile",
            "DevOps",
            "Other",
          ],
          required: true,
        },
      ],
      indexes: [
        {
          key: "idx_name",
          type: TablesDBIndexType.Unique,
          columns: ["name"],
        },
        {
          key: "idx_category",
          type: TablesDBIndexType.Key,
          columns: ["category"],
        },
      ],
    },
    {
      tableId: t("USER_SKILLS", "userSkills"),
      name: "userSkills",
      columns: [
        {
          type: "varchar",
          key: "userId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "skillId",
          size: 36,
          required: true,
        },
        {
          type: "enum",
          key: "proficiencyLevel",
          elements: ["beginner", "intermediate", "expert"],
          required: true,
        },
      ],
      indexes: [
        {
          key: "idx_userId",
          type: TablesDBIndexType.Key,
          columns: ["userId"],
        },
      ],
    },
    {
      tableId: t("PROJECTS", "projects"),
      name: "projects",
      columns: [
        {
          type: "varchar",
          key: "ownerId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "ownerName",
          size: 128,
          required: true,
        },
        { type: "varchar", key: "title", size: 128, required: true },
        { type: "text", key: "description", required: true },
        {
          type: "enum",
          key: "status",
          elements: ["idea", "in_progress", "recruiting", "completed"],
          required: true,
        },
        {
          type: "enum",
          key: "scale",
          elements: ["personal", "industry_level"],
          required: true,
        },
        { type: "text", key: "workspaceNote", required: false },
      ],
      indexes: [
        {
          key: "idx_ownerId",
          type: TablesDBIndexType.Key,
          columns: ["ownerId"],
        },
        {
          key: "idx_status",
          type: TablesDBIndexType.Key,
          columns: ["status"],
        },
      ],
    },
    {
      tableId: t("PROJECT_MEMBERS", "projectMembers"),
      name: "projectMembers",
      columns: [
        {
          type: "varchar",
          key: "projectId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "userId",
          size: 36,
          required: true,
        },
        { type: "varchar", key: "role", size: 64, required: true },
      ],
      indexes: [
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
        {
          key: "idx_userId",
          type: TablesDBIndexType.Key,
          columns: ["userId"],
        },
      ],
    },
    {
      tableId: t("PROJECT_SKILL_NEEDS", "projectSkillNeeds"),
      name: "projectSkillNeeds",
      columns: [
        {
          type: "varchar",
          key: "projectId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "skillId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "roleTitle",
          size: 64,
          required: true,
        },
        {
          type: "integer",
          key: "spotsOpen",
          required: true,
          min: 0,
        },
      ],
      indexes: [
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
        {
          key: "idx_skillId",
          type: TablesDBIndexType.Key,
          columns: ["skillId"],
        },
        {
          key: "idx_skillId_spotsOpen",
          type: TablesDBIndexType.Key,
          columns: ["skillId", "spotsOpen"],
        },
      ],
    },
    {
      tableId: t("APPLICATIONS", "applications"),
      name: "applications",
      columns: [
        {
          type: "varchar",
          key: "projectId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "applicantId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "skillId",
          size: 36,
          required: false,
        },
        { type: "varchar", key: "needId", size: 36, required: false },
        { type: "varchar", key: "note", size: 500, required: false },
        {
          type: "enum",
          key: "status",
          elements: ["pending", "accepted", "rejected"],
          required: true,
        },
      ],
      indexes: [
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
        {
          key: "idx_applicantId",
          type: TablesDBIndexType.Key,
          columns: ["applicantId"],
        },
      ],
    },
    {
      tableId: t("PROJECT_MESSAGES", "projectMessages"),
      name: "projectMessages",
      columns: [
        {
          type: "varchar",
          key: "projectId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "authorId",
          size: 36,
          required: true,
        },
        { type: "text", key: "body", required: true },
      ],
      indexes: [
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
      ],
    },
    {
      tableId: t("PROJECT_TASKS", "projectTasks"),
      name: "projectTasks",
      columns: [
        {
          type: "varchar",
          key: "projectId",
          size: 36,
          required: true,
        },
        { type: "varchar", key: "title", size: 160, required: true },
        {
          type: "enum",
          key: "status",
          elements: ["todo", "doing", "done"],
          required: true,
        },
        {
          type: "varchar",
          key: "assigneeId",
          size: 36,
          required: false,
        },
        {
          type: "varchar",
          key: "createdBy",
          size: 36,
          required: true,
        },
        // Optional deadline as a date-only key (YYYY-MM-DD).
        {
          type: "varchar",
          key: "dueDate",
          size: 10,
          required: false,
        },
        // Due date (YYYY-MM-DD) each reminder stage was last emailed for. Empty means not sent.
        {
          type: "varchar",
          key: "reminderTwoDaysFor",
          size: 10,
          required: false,
        },
        {
          type: "varchar",
          key: "reminderOneDayFor",
          size: 10,
          required: false,
        },
      ],
      indexes: [
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
        {
          key: "idx_dueDate",
          type: TablesDBIndexType.Key,
          columns: ["dueDate"],
        },
      ],
    },
    {
      tableId: t("PROJECT_LINKS", "projectLinks"),
      name: "projectLinks",
      columns: [
        {
          type: "varchar",
          key: "projectId",
          size: 36,
          required: true,
        },
        { type: "varchar", key: "label", size: 80, required: true },
        { type: "url", key: "url", required: true },
        {
          type: "varchar",
          key: "addedBy",
          size: 36,
          required: true,
        },
      ],
      indexes: [
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
      ],
    },
    {
      tableId: t("WORK_HISTORY", "workHistory"),
      name: "workHistory",
      columns: [
        { type: "varchar", key: "userId", size: 36, required: true },
        { type: "varchar", key: "projectId", size: 36, required: true },
        { type: "varchar", key: "projectTitle", size: 128, required: true },
        { type: "varchar", key: "role", size: 64, required: true },
        { type: "varchar", key: "ownerId", size: 36, required: true },
        { type: "varchar", key: "ownerName", size: 128, required: true },
        // ISO timestamps, sortable as text.
        { type: "varchar", key: "startedAt", size: 40, required: true },
        { type: "varchar", key: "endedAt", size: 40, required: false },
        { type: "boolean", key: "active", required: true },
      ],
      indexes: [
        {
          key: "idx_project_user",
          type: TablesDBIndexType.Unique,
          columns: ["projectId", "userId"],
        },
        {
          key: "idx_userId",
          type: TablesDBIndexType.Key,
          columns: ["userId"],
        },
        {
          key: "idx_userId_active",
          type: TablesDBIndexType.Key,
          columns: ["userId", "active"],
        },
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
      ],
    },
    {
      tableId: t("REVIEWS", "reviews"),
      name: "reviews",
      columns: [
        { type: "varchar", key: "projectId", size: 36, required: true },
        { type: "varchar", key: "reviewerId", size: 36, required: true },
        { type: "varchar", key: "revieweeId", size: 36, required: true },
        { type: "varchar", key: "reviewerRole", size: 64, required: true },
        { type: "text", key: "body", required: true },
        // JSON array of skill names, e.g. ["React","Figma"].
        { type: "text", key: "skills", required: true },
      ],
      indexes: [
        {
          key: "idx_project_reviewer_reviewee",
          type: TablesDBIndexType.Unique,
          columns: ["projectId", "reviewerId", "revieweeId"],
        },
        {
          key: "idx_revieweeId",
          type: TablesDBIndexType.Key,
          columns: ["revieweeId"],
        },
        {
          key: "idx_projectId",
          type: TablesDBIndexType.Key,
          columns: ["projectId"],
        },
        {
          key: "idx_reviewerId",
          type: TablesDBIndexType.Key,
          columns: ["reviewerId"],
        },
      ],
    },
    {
      tableId: t("DIRECT_CONVERSATIONS", "directConversations"),
      name: "directConversations",
      columns: [
        {
          type: "varchar",
          key: "userA",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "userB",
          size: 36,
          required: true,
        },
        // ISO timestamps: sortable as text and kept in UTC.
        { type: "varchar", key: "lastMessageAt", size: 40, required: true },
        { type: "varchar", key: "lastMessagePreview", size: 200, required: true },
        {
          type: "varchar",
          key: "lastSenderId",
          size: 36,
          required: true,
        },
      ],
      indexes: [
        {
          key: "idx_userA",
          type: TablesDBIndexType.Key,
          columns: ["userA"],
        },
        {
          key: "idx_userB",
          type: TablesDBIndexType.Key,
          columns: ["userB"],
        },
      ],
    },
    {
      tableId: t("DIRECT_MESSAGES", "directMessages"),
      name: "directMessages",
      columns: [
        {
          type: "varchar",
          key: "conversationId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "senderId",
          size: 36,
          required: true,
        },
        {
          type: "varchar",
          key: "recipientId",
          size: 36,
          required: true,
        },
        { type: "text", key: "body", required: true },
        { type: "boolean", key: "read", required: true },
      ],
      indexes: [
        {
          key: "idx_conversationId",
          type: TablesDBIndexType.Key,
          columns: ["conversationId"],
        },
        {
          key: "idx_recipientId_read",
          type: TablesDBIndexType.Key,
          columns: ["recipientId", "read"],
        },
        {
          key: "idx_conversation_recipient_read",
          type: TablesDBIndexType.Key,
          columns: ["conversationId", "recipientId", "read"],
        },
      ],
    },
    {
      tableId: t("NOTIFICATIONS", "notifications"),
      name: "notifications",
      columns: [
        {
          type: "varchar",
          key: "userId",
          size: 36,
          required: true,
        },
        {
          type: "enum",
          key: "type",
          elements: [
            "application_received",
            "application_accepted",
            "application_rejected",
            "member_added",
            "member_removed",
            "task_assigned",
            "direct_message",
            "review_received",
          ],
          required: true,
        },
        { type: "varchar", key: "title", size: 200, required: true },
        { type: "text", key: "body", required: true },
        { type: "varchar", key: "href", size: 256, required: false },
        { type: "boolean", key: "read", required: true },
      ],
      indexes: [
        {
          key: "idx_userId",
          type: TablesDBIndexType.Key,
          columns: ["userId"],
        },
        {
          key: "idx_userId_read",
          type: TablesDBIndexType.Key,
          columns: ["userId", "read"],
        },
      ],
    },
  ];
}

// =====================================================================
// Permissions
// =====================================================================

// No client permissions: only the server (API key) can read or write rows.
// The API routes check who is allowed to do what.
const NO_CLIENT_ACCESS: string[] = [];

// =====================================================================
// Database helpers
// =====================================================================

async function ensureDatabase(
  tablesDB: TablesDB,
  databaseId: string,
): Promise<void> {
  log("Checking database…");
  indent++;
  try {
    await tablesDB.get({ databaseId });
    ok();
  } catch {
    await tablesDB.create({
      databaseId,
      name: "PeerBuild",
    });
    created("database");
  }
  indent--;
}

// =====================================================================
// Table helpers
// =====================================================================

async function ensureTable(
  tablesDB: TablesDB,
  databaseId: string,
  schema: TableSchema,
): Promise<void> {
  log(`Table "${schema.tableId}" (${schema.name})`);
  indent++;

  let tableExists = false;
  try {
    await tablesDB.getTable({
      databaseId,
      tableId: schema.tableId,
    });
    tableExists = true;
  } catch {
    tableExists = false;
  }

  if (!tableExists) {
    // Create table with columns and indexes inline (single API call)
    const columnDefs = schema.columns.map((col) => toColumnObject(col));
    const indexDefs = schema.indexes.map((idx) => toIndexObject(idx));
    try {
      await tablesDB.createTable({
        databaseId,
        tableId: schema.tableId,
        name: schema.name,
        permissions: NO_CLIENT_ACCESS,
        columns: columnDefs,
        indexes: indexDefs,
      });
      created("table with all columns and indexes");
      indent--;
      return;
    } catch (err) {
      // If the inline creation fails (e.g. server version doesn't support it),
      // fall through to the sequential approach below.
      log(`inline creation failed (${(err as Error).message}), falling back…`);
    }
  } else {
    ok();
  }

  // Ensure columns exist
  for (const col of schema.columns) {
    await ensureColumn(tablesDB, databaseId, schema.tableId, col);
  }

  // Ensure indexes exist
  for (const idx of schema.indexes) {
    await ensureIndex(tablesDB, databaseId, schema.tableId, idx);
  }

  // Lock down tables created by older versions of this script
  if (tableExists) {
    await tablesDB.updateTable({
      databaseId,
      tableId: schema.tableId,
      name: schema.name,
      permissions: NO_CLIENT_ACCESS,
      rowSecurity: false,
    });
  }

  indent--;
}

async function ensureColumn(
  tablesDB: TablesDB,
  databaseId: string,
  tableId: string,
  col: ColumnDef,
): Promise<void> {
  try {
    const existing = await tablesDB.getColumn({ databaseId, tableId, key: col.key });
    if (col.type === "enum") {
      const current = (existing as { elements?: string[] }).elements ?? [];
      const changed =
        current.length !== col.elements.length || col.elements.some((element) => !current.includes(element));
      if (changed) {
        try {
          await tablesDB.updateEnumColumn({
            databaseId,
            tableId,
            key: col.key,
            elements: col.elements,
            required: col.required,
            // The SDK requires xdefault even when the column has no default; null clears it.
            xdefault: col.xdefault ?? (null as unknown as string),
          });
          updated(`enum "${col.key}"`);
        } catch (err) {
          skipped(`enum update "${col.key}"`, (err as Error).message ?? "unknown error");
        }
      }
    }
    return; // already exists
  } catch {
    // column doesn't exist, create it
  }

  try {
    switch (col.type) {
      case "varchar":
        await tablesDB.createVarcharColumn({
          databaseId,
          tableId,
          key: col.key,
          size: col.size,
          required: col.required,
          xdefault: col.xdefault,
        });
        break;
      case "email":
        await tablesDB.createEmailColumn({
          databaseId,
          tableId,
          key: col.key,
          required: col.required,
          xdefault: col.xdefault,
        });
        break;
      case "url":
        await tablesDB.createUrlColumn({
          databaseId,
          tableId,
          key: col.key,
          required: col.required,
          xdefault: col.xdefault,
        });
        break;
      case "enum":
        await tablesDB.createEnumColumn({
          databaseId,
          tableId,
          key: col.key,
          elements: col.elements,
          required: col.required,
          xdefault: col.xdefault,
        });
        break;
      case "integer":
        await tablesDB.createIntegerColumn({
          databaseId,
          tableId,
          key: col.key,
          required: col.required,
          min: col.min,
          max: col.max,
          xdefault: col.xdefault,
        });
        break;
      case "mediumtext":
        await tablesDB.createMediumtextColumn({
          databaseId,
          tableId,
          key: col.key,
          required: col.required,
        });
        break;
      case "boolean":
        await tablesDB.createBooleanColumn({
          databaseId,
          tableId,
          key: col.key,
          required: col.required,
          xdefault: col.xdefault,
        });
        break;
      case "text":
        await tablesDB.createTextColumn({
          databaseId,
          tableId,
          key: col.key,
          required: col.required,
          xdefault: col.xdefault,
        });
        break;
    }
    created(`column "${col.key}"`);
  } catch (err) {
    skipped(`column "${col.key}"`, (err as Error).message ?? "unknown error");
  }
}

async function ensureIndex(
  tablesDB: TablesDB,
  databaseId: string,
  tableId: string,
  idx: IndexDef,
): Promise<void> {
  try {
    await tablesDB.getIndex({ databaseId, tableId, key: idx.key });
    return; // already exists
  } catch {
    // index doesn't exist, create it
  }

  try {
    await tablesDB.createIndex({
      databaseId,
      tableId,
      key: idx.key,
      type: idx.type,
      columns: idx.columns,
      
    });
    created(`index "${idx.key}"`);
  } catch (err) {
    skipped(`index "${idx.key}"`, (err as Error).message ?? "unknown error");
  }
}

// =====================================================================
// Object converters for inline createTable columns/indexes
// =====================================================================

function toColumnObject(col: ColumnDef): Record<string, unknown> {
  const base: Record<string, unknown> = {
    key: col.key,
    required: col.required,
  };

  switch (col.type) {
    case "varchar":
      base.type = "varchar";
      base.size = col.size;
      if (col.xdefault !== undefined) base.default = col.xdefault;
      break;
    case "email":
      base.type = "email";
      if (col.xdefault !== undefined) base.default = col.xdefault;
      break;
    case "url":
      base.type = "url";
      if (col.xdefault !== undefined) base.default = col.xdefault;
      break;
    case "enum":
      base.type = "enum";
      base.elements = col.elements;
      if (col.xdefault !== undefined) base.default = col.xdefault;
      break;
    case "integer":
      base.type = "integer";
      if (col.min !== undefined) base.min = col.min;
      if (col.max !== undefined) base.max = col.max;
      if (col.xdefault !== undefined) base.default = col.xdefault;
      break;
    case "text":
      base.type = "text";
      if (col.xdefault !== undefined) base.default = col.xdefault;
      break;
    case "boolean":
      base.type = "boolean";
      if (col.xdefault !== undefined) base.default = col.xdefault;
      break;
  }

  return base;
}

function toIndexObject(idx: IndexDef): Record<string, unknown> {
  const obj: Record<string, unknown> = {
    key: idx.key,
    type: idx.type,
    attributes: idx.columns,
  };
  if (idx.orders && idx.orders.length > 0) {
    obj.orders = idx.orders;
  }
  return obj;
}

// Starter skills
// =====================================================================

const SKILLS: Record<string, string[]> = {
  Frontend: ["React", "Next.js", "TypeScript", "HTML/CSS", "Tailwind"],
  Backend: ["Node.js", "Python", "Java", "Go", "PostgreSQL"],
  Design: ["Figma", "UI/UX"],
  Data: ["Machine Learning", "Data Analysis"],
  Mobile: ["Flutter", "React Native", "Swift", "Kotlin"],
  DevOps: ["Docker", "AWS"],
};

async function seedSkills(tablesDB: TablesDB, databaseId: string, tableId: string) {
  log("Adding starter skills…");
  const existing = await tablesDB.listRows({ databaseId, tableId, queries: [Query.limit(500)] });
  const have = new Set(existing.rows.map((r) => String((r as unknown as { name: string }).name).toLowerCase()));
  for (const [category, names] of Object.entries(SKILLS)) {
    for (const name of names) {
      if (have.has(name.toLowerCase())) continue;
      await tablesDB.createRow({ databaseId, tableId, rowId: ID.unique(), data: { name, category } });
    }
  }
}

// =====================================================================
// Main
// =====================================================================

async function main() {
  const client = new Client()
    .setEndpoint(env("NEXT_PUBLIC_APPWRITE_URL"))
    .setProject(env("NEXT_PUBLIC_APPWRITE_PROJECT_ID"))
    .setKey(env("APPWRITE_API_KEY"));
  const databaseId = env("NEXT_PUBLIC_APPWRITE_DATABASE_ID");
  const tablesDB = new TablesDB(client);

  await ensureDatabase(tablesDB, databaseId);
  const schema = buildSchema();
  for (const table of schema) await ensureTable(tablesDB, databaseId, table);
  await seedSkills(tablesDB, databaseId, schema.find((t) => t.name === "skills")!.tableId);

  console.log("✅ Done. Database is ready.");
}

main().catch((err) => {
  console.error("❌ Fatal:", err?.message ?? err);
  process.exit(1);
});
