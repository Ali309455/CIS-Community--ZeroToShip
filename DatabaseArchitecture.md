# Database Architecture — Peer Project Collaboration Platform

## 1. Overview

This document describes the database architecture behind the Peer Project Collaboration Platform — a directory where students list ongoing side-projects, mark their status, and post the specific skills/roles they need, so other students can discover and apply to join.

The architecture is documented in two layers:

- **Conceptual model** — a relational Entity-Relationship (ER) design, used to reason about entities and relationships cleanly, independent of any specific database technology.
- **Implementation model** — the Firestore (NoSQL/document-based) structure actually used to build the platform, since the project uses Firebase as a Backend-as-a-Service rather than a custom SQL backend.

The relational model was designed first because it forces every relationship (one-to-many, many-to-many) to be made explicit. That model was then translated into Firestore's document/collection structure, deciding for each relationship whether to embed it directly in a parent document or keep it as a separate, independently-queryable collection.

---

## 2. Conceptual ER Diagram (Relational Model)

```mermaid
erDiagram
  USERS ||--o{ USER_LINKS : has
  USERS ||--o{ USER_SKILLS : has
  SKILLS ||--o{ USER_SKILLS : "listed in"
  USERS ||--o{ PROJECTS : owns
  PROJECTS ||--o{ PROJECT_MEMBERS : has
  USERS ||--o{ PROJECT_MEMBERS : "joins as"
  PROJECTS ||--o{ PROJECT_SKILL_NEEDS : needs
  SKILLS ||--o{ PROJECT_SKILL_NEEDS : "requested as"
  PROJECTS ||--o{ APPLICATIONS : receives
  USERS ||--o{ APPLICATIONS : submits
  SKILLS ||--o{ APPLICATIONS : "applied for"

  USERS {
    int id PK
    string name
    string email
    string department
    string university
  }
  USER_LINKS {
    int id PK
    int user_id FK
    string platform
    string url
  }
  SKILLS {
    int id PK
    string name
    string category
  }
  USER_SKILLS {
    int id PK
    int user_id FK
    int skill_id FK
    string proficiency_level
  }
  PROJECTS {
    int id PK
    int owner_id FK
    string title
    string status
    string scale
  }
  PROJECT_MEMBERS {
    int id PK
    int project_id FK
    int user_id FK
    string role
  }
  PROJECT_SKILL_NEEDS {
    int id PK
    int project_id FK
    int skill_id FK
    string role_title
    int spots_open
  }
  APPLICATIONS {
    int id PK
    int project_id FK
    int applicant_id FK
    int skill_id FK
    string status
  }
```

---

## 3. Field-Level Explanation — Conceptual (Relational) Model

### 3.1 `users`
Represents a single student on the platform.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the user. |
| `name` | String | Display name shown across the platform. |
| `email` | String, unique | Login/contact identifier; enforced unique to prevent duplicate accounts. |
| `department` | String | Academic department (e.g. Computer Science), used for context on profile. |
| `university` | String | Enables scoping feeds to "My University" vs "All Universities." |
| `created_at` | Timestamp | Account creation date. |
dont think why isnt any password feild here it will be handled by firebase auth

### 3.2 `user_links`
Stores external portfolio/social links for a user (LinkedIn, GitHub, personal site, etc.), designed as a separate table rather than fixed columns so any number of links — of any platform — can be added without changing the schema.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the link entry. |
| `user_id` | Integer (FK → users.id) | Owner of the link. |
| `platform` | String | Label identifying the type of link (e.g. `linkedin`, `github`). |
| `url` | String | The actual external URL. |

### 3.3 `skills`
A master reference list of skills used across the platform (for tagging both users and project vacancies), so skill names stay consistent and filterable rather than free-text.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the skill. |
| `name` | String, unique | Skill name (e.g. "React", "UI/UX", "Machine Learning"). |
| `category` | String | Broad grouping (e.g. "Frontend", "Design", "Data") used for organizing filters. |

### 3.4 `user_skills`
Junction table linking students to the skills they possess — a many-to-many relationship, since a user can have many skills and a skill can belong to many users.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the record. |
| `user_id` | Integer (FK → users.id) | The student who has this skill. |
| `skill_id` | Integer (FK → skills.id) | The skill being claimed. |
| `proficiency_level` | String | Self-reported level: `beginner`, `intermediate`, or `expert`. |

### 3.5 `projects`
The core entity — a student-created project entry.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the project. |
| `owner_id` | Integer (FK → users.id) | The student who created/owns the project. |
| `title` | String | Project name. |
| `description` | Text | Full explanation of the project. |
| `status` | String | Current stage: `idea`, `in_progress`, `recruiting`, or `completed`. |
| `scale` | String | Rough size indicator: `personal` or `industry_level`. |
| `created_at` | Timestamp | When the project was posted. |

### 3.6 `project_members`
Junction table tracking who is actively on a project's team — distinct from applications, since this represents *confirmed* membership, not a pending request.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the record. |
| `project_id` | Integer (FK → projects.id) | The project being worked on. |
| `user_id` | Integer (FK → users.id) | The team member. |
| `role` | String | Their role on this specific project (e.g. "Backend Dev"). |
| `joined_at` | Timestamp | When they joined the team. |

### 3.7 `project_skill_needs`
Represents an open "vacancy" on a project — the job-posting mechanic. Kept separate from `projects` so a project can have multiple open roles simultaneously, each independently searchable by skill.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the record. |
| `project_id` | Integer (FK → projects.id) | The project with the opening. |
| `skill_id` | Integer (FK → skills.id) | The skill required for this role. |
| `role_title` | String | Human-readable role name (e.g. "ML Engineer"). |
| `spots_open` | Integer | Number of people still needed for this role. |

### 3.8 `applications`
Represents the evaluation queue — a student applying to fill an open role on a project. Kept as its own table (rather than embedded in `project_members`) because it has a distinct lifecycle: it starts pending and only becomes membership if accepted.

| Field | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Unique identifier for the application. |
| `project_id` | Integer (FK → projects.id) | The project being applied to. |
| `applicant_id` | Integer (FK → users.id) | The student applying. |
| `skill_id` | Integer (FK → skills.id, nullable) | Which open skill/role they're applying for. |
| `status` | String | `pending`, `accepted`, or `rejected`. |
| `applied_at` | Timestamp | When the application was submitted. |

---

## 4. Implementation Model — Firestore (NoSQL)

Firestore has no native joins or foreign keys, so the relational model above was translated using two rules:

- **Embed** data that is small, bounded, and always read together with its parent (e.g. a user's skills are always fetched alongside the user).
- **Keep as a separate collection** data that needs independent querying, or could grow unbounded (e.g. a popular project could receive hundreds of applications — embedding these would bloat the parent document and make querying "all my applications across projects" inefficient).

### 4.1 Collection: `users`
Each document represents one student.

```
users/{userId}
  name: string
  email: string
  department: string
  university: string
  createdAt: timestamp
  links: [                          // embedded — small, always read with user
    { platform: "linkedin", url: "..." },
    { platform: "github", url: "..." }
  ]
  skills: [                         // embedded — small, always read with user
    { skillId: "react", level: "expert" },
    { skillId: "figma", level: "intermediate" }
  ]
```

**Field notes:**
- `links` and `skills` are embedded as arrays of maps rather than separate collections, since a user's link/skill list is small and virtually always needed whenever the user profile itself is loaded — avoiding extra reads.
- `skills` stores `skillId` as a reference to the `skills` collection (see 4.2) rather than duplicating the skill name, keeping skill names consistent platform-wide.

### 4.2 Collection: `skills`
A small, largely static reference collection.

```
skills/{skillId}
  name: string
  category: string
```

**Field notes:** kept as its own collection (not embedded anywhere) because it's shared reference data referenced from multiple places (`users`, `projects`) — duplicating it everywhere would risk inconsistency if a skill name is ever corrected.

### 4.3 Collection: `projects`
Each document represents one project.

```
projects/{projectId}
  ownerId: string                   // reference to users/{userId}
  ownerName: string                 // denormalized for display without extra read
  title: string
  description: string
  status: string                    // "idea" | "in_progress" | "recruiting" | "completed"
  scale: string                     // "personal" | "industry_level"
  createdAt: timestamp
  members: [                        // embedded — small, bounded team size
    { userId: "...", role: "Backend Dev" }
  ]
  skillsNeeded: [                   // embedded — small, bounded list of open roles
    { skillId: "ml", roleTitle: "ML Engineer", spotsOpen: 2 }
  ]
```

**Field notes:**
- `ownerName` is a deliberate denormalization — storing a copy of the owner's name directly on the project avoids an extra read just to display "posted by ___" in a project card. This trades a small amount of data duplication for significantly fewer reads.
- `members` and `skillsNeeded` are embedded, since a project's team size and open-role list are naturally small and always displayed together with the project itself.

### 4.4 Collection: `applications`
Kept as a fully separate, top-level collection — not embedded in `projects` — because it needs to be queried two different ways (by applicant, and by project owner), and could grow large for popular projects.

```
applications/{applicationId}
  projectId: string                 // reference to projects/{projectId}
  applicantId: string                // reference to users/{userId}
  skillId: string                    // which open role they applied for
  status: string                     // "pending" | "accepted" | "rejected"
  appliedAt: timestamp
```

**Field notes:**
- Kept separate so two independent queries are cheap and direct: `WHERE applicantId == currentUser` (a student's own application history) and `WHERE projectId == thisProject` (a project owner reviewing incoming applicants) — both are simple, indexed Firestore queries.
- On acceptance, the application's `status` is updated to `accepted`, and a corresponding entry is manually added to the project's `members` array — this handoff between the two structures is a deliberate application-level step, not automatic, since Firestore has no cross-document transactions triggered natively by a field change (this would require a Cloud Function if automation is desired later).

---

## 5. Summary of Design Decisions

| Decision | Reasoning |
|---|---|
| Relational model designed first | Forces explicit resolution of every relationship before choosing a storage technology. |
| `skills` kept as shared reference (both models) | Prevents inconsistent skill naming across users and project postings. |
| `applications` never embedded | Needs independent querying by two different actors (applicant and project owner) and can scale unpredictably. |
| `links` and `user_skills` embedded in Firestore | Small, bounded, always read together with the parent — embedding avoids unnecessary extra reads. |
| `ownerName` denormalized onto `projects` | Reduces reads needed to render a project card; acceptable tradeoff since owner names change rarely. |
| No in-app messaging modeled | Kept external (via `user_links`) to keep schema and scope focused on discovery, not communication. |