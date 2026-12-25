// Sends due-task reminder emails for today. Safe to run again: each stage is sent once per due date.
//
//   npm run reminders:due
//   npm run reminders:due -- --date=YYYY-MM-DD
//
// Reads .env.local. The scheduled API route does the same thing in production.

import { isValidDateKey } from "@/lib/task-dates";
import { sendDueTaskReminders } from "@/server/services/task-reminder.service";

async function main() {
  const dateArg = process.argv.find((arg) => arg.startsWith("--date="));
  const today = dateArg?.slice("--date=".length);
  if (today !== undefined && !isValidDateKey(today)) {
    throw new Error("--date must be a real date in YYYY-MM-DD format");
  }

  const baseUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const summary = await sendDueTaskReminders({ baseUrl, today });
  console.log(JSON.stringify(summary, null, 2));
  if (summary.failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
