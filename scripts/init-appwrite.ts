// scripts/init-appwrite.ts
//
// One-time Appwrite TablesDB initialization script.
// Idempotent — safe to re-run. Skips resources that already exist.
//
// Usage:
//   npx tsx scripts/init-appwrite.ts
//
// Required env (see env() helper — supports both WITH and WITHOUT
// NEXT_PUBLIC_ prefix, plus legacy APPWRITE_URL fallback):
//
//   APPWRITE_ENDPOINT       (or NEXT_PUBLIC_APPWRITE_ENDPOINT or APPWRITE_URL)
//   APPWRITE_PROJECT_ID     (or NEXT_PUBLIC_APPWRITE_PROJECT_ID)
//   APPWRITE_DATABASE_ID    (or NEXT_PUBLIC_APPWRITE_DATABASE_ID)
//   APPWRITE_API_KEY        (server-only, NO NEXT_PUBLIC_ prefix)
//
// Optional table ID overrides (defaults shown):
//   APPWRITE_TABLE_USERS               = "users"
//   APPWRITE_TABLE_USER_LINKS           = "userLinks"
//   APPWRITE_TABLE_SKILLS               = "skills"
//   APPWRITE_TABLE_USER_SKILLS          = "userSkills"
//   APPWRITE_TABLE_PROJECTS             = "projects"
//   APPWRITE_TABLE_PROJECT_MEMBERS      = "projectMembers"
//   APPWRITE_TABLE_PROJECT_SKILL_NEEDS  = "projectSkillNeeds"
//   APPWRITE_TABLE_APPLICATIONS         = "applications"

import { Client, TablesDB, Permission, Role, TablesDBIndexType } from "node-appwrite";

// =====================================================================
// Helpers
// =====================================================================

function env(name: string, fallback?: string): string {
  const key = name.replace(/^APPWRITE_/, "");
  const val =
    process.env[name] ??
    process.env[`NEXT_PUBLIC_${name}`] ??
    process.env[`NEXT_PUBLIC_APPWRITE_${key}`] ??
    fallback;
  if (!val) {
    throw new Error(
      `Missing required env: ${name} or NEXT_PUBLIC_${name}`,
    );
  }
  return val;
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
        {
          type: "enum",
          key: "status",
          elements: ["pending", "accepted", "rejected"],
          required: true,
          xdefault: "pending",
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
  ];
}

// =====================================================================
// Permissions
// =====================================================================

const AUTHED_PERMS = [
  Permission.read(Role.users()),
  Permission.create(Role.users()),
  Permission.update(Role.users()),
  Permission.delete(Role.users()),
];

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
        permissions: AUTHED_PERMS,
        columns: columnDefs,
        indexes: indexDefs,
      });
      created("table with all columns and indexes");
      indent--;
      return;
    } catch (err: any) {
      // If the inline creation fails (e.g. server version doesn't support it),
      // fall through to the sequential approach below.
      log(`inline creation failed (${err?.message}), falling back…`);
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

  // Update table permissions if table already existed (never override on first creation)
  if (tableExists) {
    try {
      await tablesDB.updateTable({
        databaseId,
        tableId: schema.tableId,
        permissions: AUTHED_PERMS,
      });
    } catch {
      // Permissions update may fail if not allowed; skip
    }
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
    await tablesDB.getColumn({ databaseId, tableId, key: col.key });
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
  } catch (err: any) {
    skipped(`column "${col.key}"`, err?.message ?? "unknown error");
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
      orders: (idx.orders ?? []) as any,
    });
    created(`index "${idx.key}"`);
  } catch (err: any) {
    skipped(`index "${idx.key}"`, err?.message ?? "unknown error");
  }
}

// =====================================================================
// Object converters for inline createTable columns/indexes
// =====================================================================

function toColumnObject(col: ColumnDef): Record<string, any> {
  const base: Record<string, any> = {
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
  }

  return base;
}

function toIndexObject(idx: IndexDef): Record<string, any> {
  const obj: Record<string, any> = {
    key: idx.key,
    type: idx.type,
    attributes: idx.columns,
  };
  if (idx.orders && idx.orders.length > 0) {
    obj.orders = idx.orders;
  }
  return obj;
}

// =====================================================================
// Main
// =====================================================================

async function main() {
  const endpoint = "https://sgp.cloud.appwrite.io/v1"
  if (!endpoint) {
    throw new Error(
      "Missing APPWRITE_ENDPOINT (or NEXT_PUBLIC_APPWRITE_ENDPOINT or APPWRITE_URL)",
    );
  }

  const projectId = "6a65ce25002e0e72de2e"
  const apiKey ="standard_e48aa7cf5f96867b7922d2bccbcffe7e895d800dfcd6c328da06db5c74e6fc3ff943a1a44c2cc419853e79e3d18b35b97740099f8167003632e8f614c5ef8811086c1a767a0e8d71ad21457728e1cd49e6020cc681f1498cfb7e6f7a87d097fae437373df49e1ed6ad08bd0214e7672d02f9d4487ed38fb0a01d42944ddb0862"
  const databaseId = "6a65d2b70018dc6e6a42"

  console.log("── Appwrite Database Initialization ──");
  console.log();

  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId)
    .setKey(apiKey);

  const tablesDB = new TablesDB(client);

  // 1. Database
  await ensureDatabase(tablesDB, databaseId);
  console.log();

  // 2. Tables
  const schema = buildSchema();
  for (const table of schema) {
    await ensureTable(tablesDB, databaseId, table);
    console.log();
  }

  console.log("✅ Done. Database is ready.");
}

main().catch((err) => {
  console.error("❌ Fatal:", err?.message ?? err);
  process.exit(1);
});
