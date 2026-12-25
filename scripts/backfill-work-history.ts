// Rebuilds work history for current project owners and members. Safe to run again.
//
//   npm run history:backfill
//
// Memberships removed before history was introduced cannot be recovered.

import { backfillWorkHistory } from "@/server/services/history.service";

async function main() {
  const summary = await backfillWorkHistory();
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
