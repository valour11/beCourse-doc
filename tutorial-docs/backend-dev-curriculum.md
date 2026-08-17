# Backend Development for Beginners — Full Curriculum

**Audience:** Complete beginners to backend development who may already know some HTML/CSS/JS or frontend basics (e.g. React).
**Stack taught:** Node.js → Express → Fastify, MongoDB → PostgreSQL, plus intro to APIs, auth, deployment, and automation (n8n).
**Format:** Each module = short theory + hands-on build. Designed for video lessons (~15–25 min each) or live cohort teaching.

---

## Module 0 — Orientation (1 lesson)

**Goal:** Students understand what "backend" even means before touching code.

- What is a client vs a server? (draw the request/response cycle)
- What does a backend actually *do*: handle requests, talk to databases, run business logic, handle auth, serve data to frontends/apps
- Backend vs frontend vs full-stack — where does each stack piece fit?
- Tools students need installed: Node.js, a code editor (VS Code), Postman/Insomnia or Thunder Client, Git, a terminal
- **Mini task:** Install everything, run `node -v`, `npm -v`, confirm setup works

---

## Module 1 — JavaScript Refresher for Backend (2–3 lessons)

**Goal:** Make sure JS fundamentals that backend work leans on hard are solid.

- Variables, functions, arrow functions
- Objects & arrays, destructuring, spread/rest
- **Asynchronous JS** (the big one): callbacks → Promises → `async/await`
- `try/catch` for error handling
- Modules: `require`/`module.exports` (CommonJS) vs `import`/`export` (ESM)
- **Mini task:** Write a script that fetches data from a public API (e.g. a joke API) using `async/await` and prints it

---

## Module 2 — Intro to Node.js (2 lessons)

**Goal:** Understand Node as a runtime, not just "how Express works."

- What is Node.js and why does it let JS run outside the browser?
- The event loop (conceptual, not deep-dive yet)
- Built-in modules: `fs`, `path`, `http`
- **Mini task:** Build a raw HTTP server with Node's built-in `http` module (no framework) that returns "Hello World" — this makes students *appreciate* Express later

---

## Module 3 — Express Fundamentals (4–5 lessons)

**Goal:** Build real REST APIs.

- What is a web framework, and why not just use raw `http`?
- Setting up an Express app, `app.get/post/put/delete`
- Route params, query params, request body
- Middleware: what it is, `app.use()`, order matters
- `express.json()`, CORS, environment variables (`dotenv`)
- Error handling middleware
- Project structure: routes / controllers / models pattern
- **Project:** Build a full CRUD REST API (e.g. a "Notes" or "Tasks" API) with in-memory data first, no DB yet

---

## Module 4 — Databases Part 1: MongoDB (4 lessons)

**Goal:** Persist real data using a document database.

- SQL vs NoSQL — conceptual differences, when to use which
- MongoDB basics: documents, collections, BSON
- MongoDB Atlas setup (cloud, free tier) vs local Mongo
- Connecting Express to MongoDB with **Mongoose**: schemas, models, validation
- CRUD operations through Mongoose
- Relationships in Mongo: embedding vs referencing
- **Project:** Rewrite the Notes/Tasks API to persist to MongoDB instead of memory

---

## Module 5 — REST API Design Done Right (2 lessons)

**Goal:** Move from "an API that works" to "an API that's well designed."

- REST principles: resources, verbs, status codes
- Naming conventions, versioning (`/api/v1/...`)
- Pagination, filtering, sorting query params
- Input validation (intro to `Zod` or `Joi`)
- Consistent error response shapes
- **Mini task:** Add pagination + validation to the existing Notes API

---

## Module 6 — Authentication & Authorization (3–4 lessons)

**Goal:** Secure an API — one of the most requested backend skills.

- Sessions vs tokens (JWT) — how each works
- Password hashing with `bcrypt`
- Building register/login routes
- Protecting routes with middleware (`req.user`)
- Role-based access control (admin vs user)
- Refresh tokens (conceptual + basic implementation)
- **Project:** Add full auth to the Notes API — users can only see/edit their own notes

---

## Module 7 — Databases Part 2: PostgreSQL & SQL (4–5 lessons)

**Goal:** Learn relational databases and SQL fundamentals — a critical, transferable skill.

- Relational modeling: tables, rows, primary/foreign keys
- SQL basics: `SELECT`, `WHERE`, `JOIN`, `GROUP BY`, `INSERT`, `UPDATE`, `DELETE`
- Setting up Postgres locally / with a free host (Neon, Supabase, Railway)
- Connecting Node to Postgres: raw `pg` driver vs an ORM
- Intro to an ORM (**Prisma** recommended for beginners — great DX, good for those coming from Mongoose)
- Migrations — what they are and why they matter
- **Project:** Rebuild the same Notes API again, but backed by Postgres + Prisma — reinforces that the *API layer* doesn't need to change much, only the data layer

> This "rebuild the same app three ways" pattern (memory → Mongo → Postgres) is intentional — it isolates what a database actually changes vs what stays the same.

---

## Module 8 — Moving to Fastify (2–3 lessons)

**Goal:** Show a second framework and why performance/schema-first design matters at scale.

- Why Fastify exists: speed, schema validation, plugin architecture
- Mapping Express concepts to Fastify (routes, hooks vs middleware, `reply` vs `res`)
- Schema-based validation & serialization
- Plugins and encapsulation
- **Mini task:** Port a couple of routes from the Express Notes API to Fastify

---

## Module 9 — Testing & Debugging (2 lessons)

**Goal:** Build the habit of testing backend code.

- Why test backend code at all (regression safety, confidence to refactor)
- Unit tests with **Jest** or **Vitest**
- Testing API endpoints with **Supertest**
- Basic debugging: `console.log` discipline, Node debugger, reading stack traces
- **Mini task:** Write tests for the auth routes

---

## Module 10 — Deployment & DevOps Basics (3 lessons)

**Goal:** Ship something real.

- Environment variables & secrets management in production
- Deploying Node apps: Render / Railway / Fly.io (simpler than AWS for beginners)
- Deploying databases: MongoDB Atlas, Neon/Supabase for Postgres
- Basic Docker intro (optional but valuable): what a container is, a simple `Dockerfile`
- Logging & monitoring basics (what to look at when something breaks in prod)
- **Project:** Deploy the full Notes API (with auth + DB) live, get a public URL

---

## Module 11 — Real-Time & Advanced Topics (2–3 lessons, optional/advanced track)

**Goal:** Round out backend knowledge for more advanced students.

- WebSockets basics with `socket.io` (e.g. live notifications)
- Caching basics with Redis (why and when)
- Rate limiting & basic security hardening (helmet, CORS pitfalls, SQL/NoSQL injection awareness)
- Background jobs / queues (conceptual intro — e.g. BullMQ)

---

## Module 12 — Capstone Project (2+ lessons, self-paced)

**Goal:** Students build something end-to-end without hand-holding, combining everything.

Suggested capstone options:
- A blogging platform (auth, CRUD posts, comments, Postgres)
- A task manager with teams/roles (Mongo or Postgres, auth, RBAC)
- A URL shortener with click analytics (great for showcasing DB + API design)

Requirements checklist for capstone:
- [ ] REST API with proper status codes & validation
- [ ] Database persistence (Mongo or Postgres)
- [ ] Authentication
- [ ] At least one relationship (1-to-many or many-to-many)
- [ ] Deployed live with a public URL
- [ ] Basic tests
- [ ] README with setup instructions

---

## Bonus Module — Backend + AI Automation (n8n) (1–2 lessons)

**Goal:** Since this is a differentiator for your channel, give students a taste of connecting backend skills to automation.

- What n8n is and where it fits vs writing custom backend code
- Triggering an n8n workflow from an Express webhook
- Calling an external API (e.g. OpenAI/Claude) from a workflow and returning data to your backend
- When to build custom backend logic vs when automation tooling is the faster path

---

## Suggested Pacing

| Track | Duration | Notes |
|---|---|---|
| Fast (daily uploads / bootcamp style) | 4–5 weeks | 1 module every 1–2 days |
| Standard (weekly YouTube series) | 10–12 weeks | 1 module/week |
| Self-paced course | No fixed timeline | Gate modules behind completed mini-projects |

## Teaching Notes for You as the Instructor

- Reuse **one running project** (the Notes/Tasks API) across modules 3–8. Students seeing the *same app* evolve (memory → Mongo → Postgres → Fastify) builds real intuition instead of disconnected toy examples.
- Each module should end with something **runnable**, not just theory — beginners disengage fast without visible progress.
- Given your n8n background, the bonus module is a strong differentiator most beginner backend courses don't have — consider leading with it in marketing even though it's taught last.
