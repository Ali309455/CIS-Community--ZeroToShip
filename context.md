# PeerBuild — Project Context

## What This Website Is

PeerBuild is a **Campus Project Directory** — a platform where students list side-projects, mark their status (idea / in progress / recruiting / completed) and scale (personal / industry-level), tag the skills/roles they need, and let other students discover and **apply to join** the team.

- **Stack**: Next.js 16.2.12 (App Router, all pages are `"use client"`), React 19.2.4, Appwrite v25 (client) / node-appwrite v26 (server), TanStack Query v5, Tailwind v4, Motion, lucide-react, Vercel AI SDK v7 (`ai`, `@ai-sdk/react`, `@ai-sdk/google`, Gemini). Radix UI is installed (mostly unused).
- **Backend**: Appwrite — Auth (email/password + Google/GitHub OAuth) and a relational-shaped **TablesDB** database named "PeerBuild" with 8 tables.
- **Design**: custom tokens in `app/globals.css` — `--ink #16213E`, `--paper #F3F5F1`, `--signal #E8A33D`, `--growth #5C8A66`, `--alert #C15B4A`; fonts Space Grotesk / Inter / JetBrains Mono.

## Directory Map

| Path | Purpose |
|---|---|
| `app/` | All routes (App Router pages), `app/api/` BFF routes, Appwrite client services, config, shared types |
| `components/shared/` | `ui.tsx` (StatusBadge, Skeletons, SkillTag, ProjectCard, animations, buttons, forms) and `app-shell.tsx` (Nav + Footer) |
| `components/assistant/` | Floating signed-in project assistant widget, compact project result cards, and mount wrapper |
| `server/` | Server-only BFF layer: Appwrite admin client + services (projects, profiles, applications, stats), `rate-limit.ts`, and `assistant/` (catalog search + system prompt) |
| `lib/` | Frontend models (`models.ts`), API fetch wrapper, JWT cookie helpers, query keys, `assistant/types.ts` (assistant project/search types and runtime guards), legacy mock data (`data.ts`) |
| `providers/` | `QueryProvider` (React Query) and `AuthProvider` (auth context via `useAuth()`) |
| `hooks/` | TanStack Query hooks for projects, applications, skills, profiles, dashboard stats |
| `scripts/` | `init-appwrite.ts` — idempotent TablesDB initializer (⚠️ contains hardcoded real credentials) |
| `myapp/` | Leftover starter-kit folder (default README only) |

## Routes

| Route | Description |
|---|---|
| `/` | Landing page: nav, hero, How It Works, browse-by-skill tags, live project directory |
| `/browse` | Public project directory — text search, My University toggle, status pills, skill tags (`?skill=` param) |
| `/projects/[projectId]` | Project detail — badges, team, skills, open roles with per-role Apply modal (circular loading, success state). Owner sees Edit (dead link — Edit page doesn't exist) and Review applications |
| `/new` | Create-project form — title, description, status/scale cards, dynamic "Skills needed" rows (role title, spots 1–10) |
| `/dashboard` | Auth-gated: greeting, 3 stat cards, CTAs, project feed filtered by university + status |
| `/dashboard/applications` | Sent / Received tabs; owners Accept (adds applicant as "Member") or Reject |
| `/u/[username]` | Public profile — avatar, dept/university, skills with proficiency dots, social links, projects |
| `/settings` | Auth-gated: edit name/department/university, replace skills/links (writes Appwrite directly from client — no API route) |
| `/sign-in` | Google/GitHub OAuth + email/password; on success creates JWT → `/dashboard` |
| `/sign-up` | Two steps: name/email/university → password with strength meter; creates account + users row |
| `/auth/callback` | OAuth callback: gets user, creates `users` row if missing, issues JWT, redirects `/browse` |

## API Routes (BFF, `app/api/`)

All server routes authenticate via JWT `Authorization: Bearer` header (`server/auth-utils.ts` → `server/auth.server.ts`).

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/projects` | no | List projects (query: status, skill, university, ownerId, limit) |
| POST | `/api/projects` | yes | Create project + skill-need rows |
| GET | `/api/projects/[id]` | no | Fetch single project (joined shape) |
| PATCH | `/api/projects/[id]` | owner | Update title/description/status/scale (403 if not owner) |
| GET | `/api/applications?direction=sent\|received` | yes | Applications as applicant / owner |
| POST | `/api/applications` | yes | Submit application (projectId, skillId) |
| PATCH | `/api/applications/[id]` | owner | Accept (status + adds member) or reject |
| GET | `/api/users/me` | yes | Current user's profile |
| GET | `/api/users/me/stats` | yes | Dashboard stats |
| GET | `/api/users/[username]` | no | Public user profile |
| GET | `/api/skills` | no | All skills (limit 200) |
| POST | `/api/assistant` | yes | Streaming Gemini project assistant: read-only project search tools, sanitized text history, 30 messages/hour |

**Gaps**: no `PATCH /api/users/me` (settings talks to Appwrite directly), no `/api/auth/*` routes.

## Database Schema (Appwrite TablesDB — "PeerBuild")

| Table | Key columns |
|---|---|
| `users` | name, email, department, university (rowId = Appwrite account `$id`) |
| `userLinks` | userId, platform (linkedin/github/portfolio/twitter/other), url |
| `skills` | name (unique), category (Frontend/Backend/Design/Data/Mobile/DevOps/Other) |
| `userSkills` | userId, skillId, proficiencyLevel (beginner/intermediate/expert) |
| `projects` | ownerId, ownerName (denormalized), title, description, status (idea/in_progress/recruiting/completed), scale (personal/industry_level) |
| `projectMembers` | projectId, userId, role — confirmed team membership |
| `projectSkillNeeds` | projectId, skillId, roleTitle, spotsOpen (≥ 0) — "vacancies" |
| `applications` | projectId, applicantId, skillId, status (pending/accepted/rejected) |

**Business rule**: accepting an application flips status to `accepted` **and** inserts a `projectMembers` row (manual 2-step handoff in `application.service.ts`). Skills are shared reference data. Passwords are handled by Appwrite Auth, not the `users` table.

## Key Services (client `app/appwrite/`)

- `auth.ts` — AuthService: createAccount, login, getCurrentUser, createJWT, logout, update*, password recovery, OAuth redirects.
- `auth.server.ts` — server-side JWT validation (node-appwrite).
- `dbservice.ts` — DbService: full CRUD per entity over TablesDB + Storage, incl. `acceptApplication`.

Server services (`server/services/`): `project.service.ts`, `profile.service.ts`, `application.service.ts`, `stats.service.ts` — join row tables into the nested frontend models (`lib/models.ts`: Project, TeamMember, SkillNeed, UserProfile, Application, DashboardStats).

The assistant builds a read-only project catalog from `server/assistant/catalog.ts`, ranks open projects in memory, and prompts Gemini from `server/assistant/prompt.ts`. `server/rate-limit.ts` keeps an in-memory hourly bucket per user.

## Environment Variables

`NEXT_PUBLIC_APPWRITE_URL`, `NEXT_PUBLIC_APPWRITE_PROJECT_ID`, `NEXT_PUBLIC_APPWRITE_PROJECT_NAME`, `NEXT_PUBLIC_APPWRITE_ENDPOINT`, `NEXT_PUBLIC_APPWRITE_BUCKET_ID`, `NEXT_PUBLIC_APPWRITE_DATABASE_ID`, 8× `NEXT_PUBLIC_APPWRITE_TABLE_*` (all in `app/config/config.ts`), plus server-only `APPWRITE_API_KEY`, `GEMINI_API_KEY` (project assistant), and optional `GEMINI_MODEL` (defaults to `gemini-3.8-flash`).

## Commands

- `npm run dev` — dev server
- `npm run build` / `npm run start` — production
- `npm run lint` — eslint
- `npx tsx scripts/init-appwrite.ts` — (re)create the PeerBuild database/tables

## Known Issues / Notes

- "Forgot password?" link on sign-in and project "Edit" link are dead.
- `/browse` My University toggle is hardcoded to `MIT`.
- `scripts/init-appwrite.ts` contains hardcoded real credentials — should be moved to env vars.
- `lib/data.ts` is legacy mock data, no longer used by pages.
- `app/projects/[projectId]/page.tsx` has an Apply button with a circular dependency warning in hooks (see `hooks/use-applications.ts`).
- `BFF-Integration-Analysis.md` documents the BFF migration plan (now mostly implemented); `DatabaseArchitecture.md` has the ER design (Firestore translation superseded).
- The project assistant keeps chat history in browser memory only, and its hourly rate limit lives in server process memory (best effort, not shared across serverless instances).