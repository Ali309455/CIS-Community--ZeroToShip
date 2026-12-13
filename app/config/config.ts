// Public (browser-safe) Appwrite settings, used for sign-in only.
// All database access happens on the server (see server/).
const config = {
  appwriteUrl: process.env.NEXT_PUBLIC_APPWRITE_URL ?? "",
  appwriteProjectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "",
} as const;

export default config;
