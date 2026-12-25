# PeerBuild

A campus project directory: students post side projects, list the skills they need, and others apply to join.

Built with Next.js, Appwrite, TanStack Query and the Vercel AI SDK (Gemini).

## Setup

1. Create an [Appwrite](https://appwrite.io) project and add a **Web platform** for `localhost` (and your live domain).
2. Create an API key with database read/write scopes (databases, tables, columns, indexes, rows).
3. `cp env.local.example .env.local` and fill it in.
4. `npm install`
5. `npm run setup:db` creates the tables and starter skills. Run it again after pulling schema changes (profile photos need the `avatar` column on `users`; in-app notifications need the `notifications` table).
6. `npm run dev` and open http://localhost:3000.

Email confirmation uses [Resend](https://resend.com): add `RESEND_API_KEY`, `EMAIL_FROM` and `APP_URL` to `.env.local` (see `env.local.example`). Verify your sending domain in Resend, or it only delivers to your own address. Without a key, emails are printed in the server console in development. Run `npm run setup:db` once for the new `verifiedEmail` column.

Optional: enable Google and GitHub under Appwrite → Auth → Settings to use those buttons.

## Work history and reviews

Profiles show a durable work history and endorsements from project owners and teammates. History rows are kept after a member leaves or a project is deleted, and reviews can include up to five skill tags from the reviewee's profile. Reviews are written from the team workspace and create an in-app notification for the teammate. Run `npm run setup:db` once for the new `workHistory` and `reviews` tables, then `npm run history:backfill` to create history for existing projects and memberships. Removed memberships from before history was introduced cannot be recovered.

## Deadline reminder emails

Open workspace tasks with an assignee get reminder emails 2 days and 1 day before the due date. Completed and unassigned tasks are skipped, and each reminder is sent once per due date. Add `CRON_SECRET` (any long random string) to `.env.local` and production; links in the email use `APP_URL`. `vercel.json` schedules `GET /api/cron/task-reminders` daily at 00:00 UTC, and Vercel sends `Authorization: Bearer $CRON_SECRET` automatically. On another host, call that URL daily with the same header. To run the check manually, use `npm run reminders:due` (or `npm run reminders:due -- --date=YYYY-MM-DD`). Run `npm run setup:db` once for the reminder columns and due-date index.

## Project assistant

Signed-in students get a floating assistant that recommends open projects based on the skills on their profile. It uses the Vercel AI SDK with Google Gemini. Add `GEMINI_API_KEY` to `.env.local` (get one from Google AI Studio) to enable it; `GEMINI_MODEL` defaults to `gemini-3.8-flash`. Without a key, the assistant replies that it is not set up yet.

The assistant is read-only and uses project search tools over the same project data as the site. Chat history stays in browser memory only, so it clears when the page reloads, and each user is limited to 30 messages per hour.

## How it fits together

- The browser uses Appwrite only for sign-in.
- All data goes through the API routes in `app/api`, which check the user and then use the secret key (`server/`).
- Database tables have no browser permissions.
