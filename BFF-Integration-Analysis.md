# BFF Integration Analysis — PeerBuild

## Architecture Overview

**Current pattern:** Browser → Appwrite SDK (client-side)  
**Desired pattern:** Browser → BFF layer (Next.js API routes) → Appwrite

The app uses `appwrite` client SDK directly in the browser. There is no BFF layer. The `figmafrontend/BACKEND_DATA_CONTRACT.md` describes the REST API the frontend expects, but it is **not implemented** anywhere.

---

## What's Already Made

### Appwrite Config (`app/config/config.ts`)
- Appwrite endpoint, project ID, database ID, storage bucket ID
- All 8 table IDs (users, userLinks, skills, userSkills, projects, projectMembers, projectSkillNeeds, applications)

### Types (`app/types.ts`)
- 8 table row interfaces extending `Models.Row` (`UserRow`, `UserLinkRow`, `SkillRow`, `UserSkillRow`, `ProjectRow`, `ProjectMemberRow`, `ProjectSkillNeedRow`, `ApplicationRow`)
- Enum types (`LinkPlatform`, `SkillCategory`, `ProficiencyLevel`, `ProjectStatus`, `ProjectScale`, `ApplicationStatus`)
- 8 `New*` creation payload types

### Auth Service (`app/appwrite/auth.ts`)
- `createAccount()` — creates Appwrite account + profile row + login
- `login()`, `logout()`, `logoutAllSessions()`
- `getCurrentUser()`
- `updateName()`, `updateEmail()`, `updatePassword()`
- `sendPasswordRecovery()`, `confirmPasswordRecovery()`
- `sendVerificationEmail()`, `confirmVerification()`

### Database Service (`app/appwrite/dbservice.ts`)
- **Users:** create, get, update, listByUniversity
- **UserLinks:** add, list, delete
- **Skills:** create, list, listByCategory
- **UserSkills:** add, list, remove
- **Projects:** create, get, update, delete, list (filterable by status), listByOwner
- **ProjectMembers:** add, list, listByUser, remove
- **ProjectSkillNeeds:** add, list, listBySkill, updateSpots, delete
- **Applications:** apply, listByApplicant, listByProject, updateStatus, accept, reject
- **Storage:** upload, delete, getPreview

### Setup Script (`app/setup-tables.mjs`)
- Script to create all 8 tables and columns in Appwrite via server SDK

### Mock Data (`lib/data.ts`)
- 8 hardcoded projects, 1 current user, 3 sent applications, 3 received applications, skills list, status labels

### Frontend Pages (all using mock data, no real API calls)

| Page | File | Mock Data Used |
|---|---|---|
| Landing | `app/page.tsx` | `PROJECTS` |
| Browse | `app/browse/page.tsx` | `PROJECTS` |
| Project Detail | `app/projects/[projectId]/page.tsx` | `PROJECTS`, `CURRENT_USER` |
| Dashboard | `app/dashboard/page.tsx` | `PROJECTS`, `CURRENT_USER`, `MOCK_APPLICATIONS`, `MOCK_RECEIVED` |
| Applications | `app/dashboard/applications/page.tsx` | `MOCK_APPLICATIONS`, `MOCK_RECEIVED` |
| New Project | `app/new/page.tsx` | `SKILLS_LIST` (for dropdown) |
| Settings | `app/settings/page.tsx` | `CURRENT_USER`, `SKILLS_LIST` |
| User Profile | `app/u/[username]/page.tsx` | `PROJECTS`, `CURRENT_USER` |
| Sign In | `app/sign-in/page.tsx` | none (uses `setTimeout` mock) |
| Sign Up | `app/sign-up/page.tsx` | none (uses `setTimeout` mock) |

---

## What Needs to Be Built

### A) BFF Layer — Next.js API Routes

Create `app/api/` routes that the frontend calls instead of hitting Appwrite directly. This keeps Appwrite credentials and business logic off the client. Documented in `BACKEND_DATA_CONTRACT.md`:

| Endpoint | Method | Auth | Status |
|---|---|---|---|
| `POST /api/auth/sign-in` | POST | No | ❌ Not built |
| `POST /api/auth/sign-up` | POST | No | ❌ Not built |
| `POST /api/auth/sign-out` | POST | Yes | ❌ Not built |
| `GET /api/auth/me` | GET | Yes | ❌ Not built |
| `GET /api/projects` | GET | No | ❌ Not built |
| `GET /api/projects/:id` | GET | No | ❌ Not built |
| `POST /api/projects` | POST | Yes | ❌ Not built |
| `PATCH /api/projects/:id` | PATCH | Yes (owner) | ❌ Not built |
| `GET /api/users/:username` | GET | No | ❌ Not built |
| `PATCH /api/users/me` | PATCH | Yes | ❌ Not built |
| `GET /api/users/me/stats` | GET | Yes | ❌ Not built |
| `GET /api/applications?direction=sent\|received` | GET | Yes | ❌ Not built |
| `POST /api/applications` | POST | Yes | ❌ Not built |
| `PATCH /api/applications/:id` | PATCH | Yes (owner) | ❌ Not built |
| `GET /api/skills` | GET | No | ❌ Not built |

### B) BFF Service Layer

Create server-side services (or adapt existing ones) that run inside API routes:
- Server-side Appwrite admin client using `node-appwrite` and the `APPWRITE_API_KEY`
- Session verification middleware (parse Appwrite JWT/ session cookie)
- Data transformation helpers (map flat DB rows → nested response shapes like `Project` with `team`, `needs`, `skills`, `spotsOpen`)
- Auth/ownership enforcement (only project owner can accept applications)

### C) Frontend Integration — Per Page

**Auth pages (`/sign-in`, `/sign-up`):**
- Replace `setTimeout` mock with `authService.login()` / `authService.createAccount()` calls
- Add `@tanstack/react-query` mutations with loading/error states
- Handle session persistence and redirects

**Landing (`/`):**
- Replace `PROJECTS.filter(status === "recruiting").slice(0,3)` with `GET /api/projects?status=recruiting&limit=3`

**Browse (`/browse`):**
- Replace `PROJECTS.filter()` with `GET /api/projects` with composable query params (status, skill, university, q)
- Replace `POPULAR_SKILLS` static list with `GET /api/skills?popular=true`

**Project Detail (`/projects/[projectId]`):**
- Replace `PROJECTS.find()` with `GET /api/projects/:id`
- Wire "Submit application" modal to `POST /api/applications`
- Replace `CURRENT_USER` check with `GET /api/auth/me`

**Dashboard (`/dashboard`):**
- Replace `PROJECTS.filter(...)`, `CURRENT_USER`, `MOCK_APPLICATIONS`, `MOCK_RECEIVED` with:
  - `GET /api/auth/me` for user identity
  - `GET /api/users/me/stats` for counts
  - `GET /api/projects` for feed (with university/status filters)

**Applications (`/dashboard/applications`):**
- Replace `MOCK_APPLICATIONS` / `MOCK_RECEIVED` with:
  - `GET /api/applications?direction=sent`
  - `GET /api/applications?direction=received`
- Wire accept/reject buttons to `PATCH /api/applications/:id`

**New Project (`/new`):**
- Replace `SKILLS_LIST` with `GET /api/skills`
- Wire "Post project" to `POST /api/projects` (sends `needs` array too)

**Settings (`/settings`):**
- Replace `CURRENT_USER` with `GET /api/auth/me`
- Wire "Save changes" to `PATCH /api/users/me`
- Replace `SKILLS_LIST` with `GET /api/skills`

**User Profile (`/u/[username]`):**
- Replace mock user fallback + `PROJECTS.filter()` with:
  - `GET /api/users/:username`
  - `GET /api/projects?member=:username`

### D) Global Concerns

| Concern | Current State | Needed |
|---|---|---|
| Auth state management | None (mock only) | React context or `@appwrite.io/react` provider wrapping the app |
| Data fetching | Mock imports | `@tanstack/react-query` hooks/queries for every data dependency |
| Loading states | None (instant mock) | Skeleton loaders or spinner for each page |
| Error states | None (mock never fails) | Error boundaries, toast notifications, retry logic |
| Optimistic updates | None | For application accept/reject, settings save |
| Session refresh | None | Token refresh logic or session check on app mount |
| File uploads | Not wired | Profile image / project asset upload to Appwrite Storage |

### E) Derived / Computed Fields

The API must compute these before responding (the frontend must NOT compute them):

- `project.skills` → derived from `projectSkillNeeds[].skillId`
- `project.spotsOpen` → sum of `projectSkillNeeds[].spotsOpen`
- `project.team` → joined `projectMembers` + `users` for display names/initials
- `user.projectIds` → from `projectMembers` where userId matches
- `user.skills` → joined `userSkills` + `skills` for labels + `proficiencyLevel`
- `user.links` → from `userLinks` table
- Dashboard stats → computed counts from `projects`, `applications`

### F) Missing Database State

- The `setup-tables.mjs` exists but may not have been run against the Appwrite project
- The `skills` table needs to be seeded with the canonical skill list
- No real users/projects/applications exist in Appwrite

---

## Integration Priority Order

1. **Auth BFF routes** + sign-in/sign-up pages (gates everything else)
2. **Projects API** + browse/landing pages (public, immediately testable)
3. **Users API** + profile/settings pages (needs auth, straightforward CRUD)
4. **Applications API** + applications page (complex, multi-table)
5. **Dashboard API** + dashboard page (aggregation, depends on everything above)
6. **File upload** + settings page image support
7. **Error/lifecycle polish** (loading skeletons, error toasts, optimistic updates)

---

## Key Data Shape Mismatches

The `lib/data.ts` mock types differ from the `app/types.ts` Appwrite row types:

| Concept | Mock Type (`lib/data.ts`) | DB Row (`app/types.ts`) |
|---|---|---|
| Project ID | string slug (`"campuslens"`) | `$id` (auto-generated) |
| Skill reference | string label (`"React"`) | FK `skillId` → `skills.$id` |
| User reference | string username (`"priya_v"`) | FK `$id` (Appwrite account ID) |
| Team members | embedded array | separate `projectMembers` table |
| Skill needs | embedded array | separate `projectSkillNeeds` table |
| Nested `skills[]` on project | flat string array | derived from `projectSkillNeeds` |
| User skills/links | embedded arrays on User | separate `userSkills` / `userLinks` tables |
| Application note | field on Application | not in schema (`NewApplication` lacks `note`) |
| Application `roleTitle`, `skill`, `projectTitle` | fields on Application | not in schema (denormalized) |

The BFF layer must handle all these transformations.
