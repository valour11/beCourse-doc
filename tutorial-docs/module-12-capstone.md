# Module 12 — Capstone Project
### Lessons: Building End-to-End Without Hand-Holding

---

## Why This Module Exists

Every project so far has been the *same* app (Notes), rebuilt and evolved step by step, with heavy guidance at every stage. The capstone flips that completely: a **new** app, chosen by the student, built with far less hand-holding — this is the module that proves the skills transfer beyond the one guided example.

> Teaching framing: "For eleven modules, I've been the training wheels. Today those come off. You already know everything required to build a real backend from scratch — this module is about proving that to yourself."

---

## Lesson 12.1 — Framing the Capstone Correctly

### Set Expectations Before Students Pick a Project

Most beginners either wildly overscope ("I'll build the next Twitter") or underscope ("I'll just do exactly what we did in class again"). Address both directly:

> "Your capstone doesn't need to be original or ambitious — it needs to prove you can independently make the same *kind* of decisions we've been making together all course: what data needs to be stored, how it relates, who's allowed to touch it, and how to expose it safely through an API. A small, complete, well-built app beats a big, half-finished one every time — in this course and in real interviews."

### The Three Suggested Options (Give Students the Choice)

**1. A blogging platform**
- Core entities: `User`, `Post`, `Comment`
- Interesting decisions: Should comments be embedded or referenced? Should posts have a `published`/`draft` status? Who can edit/delete a comment — only its author, or also the post's author?

**2. A task manager with teams/roles**
- Core entities: `User`, `Team`, `Task`
- Interesting decisions: A `Task` belongs to a `Team`, not directly to a `User` — this is a genuinely harder relationship than anything in the Notes app. What roles exist within a team (owner, member)? Can a task be reassigned?

**3. A URL shortener with click analytics**
- Core entities: `User`, `ShortLink`, `Click`
- Interesting decisions: Generating unique short codes, redirect logic (`GET /:code` → `302` redirect to the original URL), and logging a `Click` record every time a link is visited — a genuinely new pattern (a redirect route) not covered elsewhere in the course.

> **Teaching tip:** Briefly sketch the entity relationships for all three options on a whiteboard/slide before students choose — seeing "this one has a harder relationship, this one has a genuinely new route pattern" helps students pick based on what will stretch them, not just what sounds fun.

---

## Lesson 12.2 — Planning Before Building (The Step Beginners Skip)

### A Lightweight Planning Template

Before any code, require every student to write out:

1. **Entities & fields** — what data exists, and what fields does each piece have?
2. **Relationships** — how do entities connect? (one-to-many, many-to-many)
3. **Routes** — list every endpoint needed, with method + path (e.g. `POST /api/v1/posts`, `GET /api/v1/posts/:id`)
4. **Auth rules** — which routes are public, which require login, which require a specific role/ownership check?

### Worked Example: Planning the Blogging Platform

```
ENTITIES
--------
User: id, name, email, password, role
Post: id, title, body, published, authorId, createdAt
Comment: id, body, postId, authorId, createdAt

RELATIONSHIPS
-------------
User 1---many Post   (a user writes many posts)
User 1---many Comment (a user writes many comments)
Post 1---many Comment (a post has many comments)

ROUTES
------
POST   /api/v1/auth/register        public
POST   /api/v1/auth/login           public
GET    /api/v1/posts                public (only published posts)
GET    /api/v1/posts/:id            public
POST   /api/v1/posts                auth required
PUT    /api/v1/posts/:id            auth required, owner only
DELETE /api/v1/posts/:id            auth required, owner only
POST   /api/v1/posts/:id/comments   auth required
DELETE /api/v1/comments/:id         auth required, owner OR post author

AUTH RULES
----------
- Draft posts (published: false) only visible to their author
- Only a comment's author can delete it — EXCEPT the post's author can also
  delete any comment on their own post (moderation)
```

> **Point out the last auth rule specifically** — "only a comment's author can delete it, except the post's author can also moderate comments on their own post" — this is a genuinely interesting authorization decision that goes slightly beyond the simple ownership pattern from Module 6. This is exactly the kind of design thinking the capstone should surface.

**Require this document before any code is written** — planning on paper is dramatically cheaper than re-architecting a half-built app.

---

## Lesson 12.3 — A Reference Build-Order (Not a Script)

Rather than prescribing exact code (students should be pulling this from memory and their own past projects), give a **build order checklist** — the sequence that's worked throughout the course:

1. Set up the project, install dependencies, connect to the database
2. Define schemas/models for every entity, with relationships
3. Build the auth routes first (register/login) — almost everything else depends on this existing
4. Build one full resource's CRUD routes end-to-end (e.g. `Post`) before starting the next — resist building all models first and all routes second
5. Add ownership/role checks to protected routes
6. Add validation (Zod or framework-native schemas)
7. Write a handful of tests for the trickiest logic (the auth rules are usually the highest-value tests)
8. Deploy it live
9. Write a README

> **Teaching tip:** This order mirrors the actual module order of the course (auth-adjacent thinking from Module 6, testing from Module 9, deployment from Module 10) — reassure students explicitly that this isn't a new process, it's the same process, just self-directed now.

---

## Lesson 12.4 — Getting Unstuck Without Being Rescued

Since this module is deliberately less guided, give students (and instructors/TAs) a structured way to handle getting stuck that builds independence rather than dependency.

### The "Rubber Duck" Escalation Ladder

Teach this explicitly as a sequence to try, in order, before asking an instructor:

1. **Read the actual error message, slowly, out loud.** (Most bugs are explained directly in the error text — beginners often skim past this.)
2. **Check the stack trace's top line** (from Module 9) — which file, which line?
3. **Re-read the relevant lesson/module from this course** — most capstone bugs are variations of something already covered
4. **Explain the problem out loud to someone (or a rubber duck, literally)** — the act of articulating the bug often surfaces the fix
5. **Search the exact error message** — a specific skill worth teaching directly: copy the *exact* error text, not a vague paraphrase, into a search engine
6. **Only then, ask for help** — and when asking, require students to share what they already tried from steps 1–5

> This ladder is a genuinely valuable, transferable professional habit — not just a capstone-specific trick. Frame it that way.

---

## Lesson 12.5 — README & Presentation

A capstone isn't finished until someone else can understand and run it. This is a real, professional skill in itself.

### Minimum README Template

```markdown
# [Project Name]

A brief, one-sentence description of what this app does.

## Live Demo
[https://your-app.onrender.com](https://your-app.onrender.com)

## Tech Stack
- Node.js / Express (or Fastify)
- MongoDB (or PostgreSQL + Prisma)
- JWT authentication

## Features
- Bullet list of what the app actually does

## API Endpoints
| Method | Route | Auth required | Description |
|---|---|---|---|
| POST | /api/v1/auth/register | No | Register a new user |
| ... | ... | ... | ... |

## Running Locally
\`\`\`bash
git clone <repo-url>
cd project-folder
npm install
# create a .env file with the variables below
npm run dev
\`\`\`

## Environment Variables
| Variable | Description |
|---|---|
| DATABASE_URL | Connection string for the database |
| JWT_SECRET | Secret used to sign auth tokens |
```

> **Real-life scenario to motivate this:** "A recruiter or hiring manager will spend roughly 30 seconds on your GitHub repo before deciding whether to look closer. A clear README with a live demo link is very often the single highest-leverage thing in your entire portfolio — more than any one clever line of code."

---

## Module 12 Capstone Requirements Checklist

- [ ] Planning document completed (entities, relationships, routes, auth rules) **before coding began**
- [ ] REST API with proper status codes & validation
- [ ] Database persistence (MongoDB or PostgreSQL — student's choice)
- [ ] Authentication implemented
- [ ] At least one relationship (1-to-many or many-to-many)
- [ ] At least one authorization rule beyond simple ownership (e.g. a moderation/admin case, like the blog example)
- [ ] Deployed live with a public URL
- [ ] At least 5–10 automated tests covering the trickiest logic
- [ ] README following the template above

---

## Instructor Notes

- The planning document (Lesson 12.2) is the single highest-leverage requirement in this module — students who skip planning and jump straight to code are, by a wide margin, the ones who get stuck or have to restart. Enforce this requirement seriously, even though it feels like "not coding yet."
- Resist the urge to debug capstone projects directly when students get stuck — walk them through the escalation ladder (Lesson 12.4) instead, even if you already see the bug. The capstone's entire purpose is building independent debugging confidence; rescuing them undermines that goal.
- For a cohort/channel setting, consider ending the course with each student presenting their live capstone URL and walking through one interesting design decision from their planning doc (e.g. "why I chose to reference instead of embed comments") — this mirrors real technical interviews far more than a silent code review would.
