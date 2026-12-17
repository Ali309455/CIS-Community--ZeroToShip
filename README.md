# PeerBuild

A campus project directory: students post side projects, list the skills they need, and others apply to join.

Built with Next.js, Appwrite and TanStack Query.

## Setup

1. Create an [Appwrite](https://appwrite.io) project and add a **Web platform** for `localhost` (and your live domain).
2. Create an API key with database read/write scopes (databases, tables, columns, indexes, rows).
3. `cp env.local.example .env.local` and fill it in.
4. `npm install`
5. `npm run setup:db` creates the tables and starter skills. Run it again after pulling schema changes (profile photos need the `avatar` column on `users`; in-app notifications need the `notifications` table).
6. `npm run dev` and open http://localhost:3000.

Email confirmation uses [Resend](https://resend.com): add `RESEND_API_KEY`, `EMAIL_FROM` and `APP_URL` to `.env.local` (see `env.local.example`). Verify your sending domain in Resend, or it only delivers to your own address. Without a key, emails are printed in the server console in development. Run `npm run setup:db` once for the new `verifiedEmail` column.

Optional: enable Google and GitHub under Appwrite → Auth → Settings to use those buttons.

## How it fits together

- The browser uses Appwrite only for sign-in.
- All data goes through the API routes in `app/api`, which check the user and then use the secret key (`server/`).
- Database tables have no browser permissions.
