# PeerBuild

A campus project directory: students post side projects, list the skills they need, and others apply to join.

Built with Next.js, Appwrite and TanStack Query.

## Setup

1. Create an [Appwrite](https://appwrite.io) project and add a **Web platform** for `localhost` (and your live domain).
2. Create an API key with database read/write scopes (databases, tables, columns, indexes, rows).
3. `cp env.local.example .env.local` and fill it in.
4. `npm install`
5. `npm run setup:db` creates the tables and starter skills. Run it again after pulling schema changes (profile photos need the new `avatar` column on `users`).
6. `npm run dev` and open http://localhost:3000.

Optional: enable Google and GitHub under Appwrite → Auth → Settings to use those buttons.

## How it fits together

- The browser uses Appwrite only for sign-in.
- All data goes through the API routes in `app/api`, which check the user and then use the secret key (`server/`).
- Database tables have no browser permissions.
