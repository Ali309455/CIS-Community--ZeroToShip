// config.ts
// Central place for every Appwrite ID your app needs.
//
// Next.js only. All of this runs in client components too (AuthService /
// DbService both instantiate a browser-side Appwrite Client), so every
// var must be prefixed NEXT_PUBLIC_ and there's no server-only secret in
// here — the Appwrite API key used by setup-tables.mjs stays server-side
// and is read separately via plain process.env (no NEXT_PUBLIC_ prefix,
// on purpose, so it never gets bundled into client JS).

const config = {
  appwriteUrl: String(process.env.NEXT_PUBLIC_APPWRITE_URL),
  appwriteProjectId: String(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID),
  appwriteDatabaseId: String(process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID),
  appwriteStorageId: String(process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID),

  // Table IDs — one per entity in the relational model (Section 3 of
  // DatabaseArchitecture.md). Set these to whatever you name the tables
  // in the Appwrite console (or in the setup script).
  tables: {
    users: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_USERS ?? "users"),
    userLinks: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_USER_LINKS ?? "userLinks"),
    skills: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_SKILLS ?? "skills"),
    userSkills: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_USER_SKILLS ?? "userSkills"),
    projects: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECTS ?? "projects"),
    projectMembers: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_MEMBERS ?? "projectMembers"),
    projectSkillNeeds: String(
      process.env.NEXT_PUBLIC_APPWRITE_TABLE_PROJECT_SKILL_NEEDS ?? "projectSkillNeeds",
    ),
    applications: String(process.env.NEXT_PUBLIC_APPWRITE_TABLE_APPLICATIONS ?? "applications"),
  },
} as const;

export default config;