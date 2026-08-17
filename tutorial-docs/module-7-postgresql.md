# Module 7 — Databases Part 2: PostgreSQL & SQL
### Lessons: Relational Databases, SQL, and Prisma

---

## Why This Module Exists

Students have now built the Notes API twice — in-memory, then MongoDB. This module rebuilds it a **third** time, on PostgreSQL — the most in-demand database skill in the industry, and the natural next step now that "learning Postgres" was already on your own list.

> Teaching framing: "By now you've seen this app evolve twice. Watching it evolve a third time — onto a completely different kind of database — is what proves you actually understand databases, not just 'how to use MongoDB.'"

---

## Lesson 7.1 — Relational Modeling: Tables, Rows, Keys

### Real-life analogy: Revisit the filing cabinet from Module 4

> "Remember: SQL is a filing cabinet with strict, labeled folders. Today we open that cabinet for real. Every folder (table) has the exact same fields (columns) for every entry (row) — no exceptions, unless we explicitly redesign the folder."

### Core Vocabulary

| SQL term | Meaning | Notes-app example |
|---|---|---|
| Table | A collection of similar records | `notes`, `users` |
| Row | A single record | One specific note |
| Column | A field on every row | `title`, `content`, `user_id` |
| Primary Key | Uniquely identifies a row | `id` |
| Foreign Key | A column referencing another table's primary key | `notes.user_id` → `users.id` |

### Visualizing the Relationship

```
users                          notes
┌────┬───────┬─────────┐       ┌────┬──────────┬─────────┬─────────┐
│ id │ name  │ email   │       │ id │ title    │ content │ user_id │
├────┼───────┼─────────┤       ├────┼──────────┼─────────┼─────────┤
│ 1  │ Ada   │ a@x.com │  ◄────┤ 1  │ Grocery  │ Milk... │ 1       │
│ 2  │ Grace │ g@x.com │  ◄────┤ 2  │ Workout  │ Leg day │ 1       │
└────┴───────┴─────────┘       └────┴──────────┴─────────┴─────────┘
                                │ 3  │ Recipe   │ Pasta   │ 2       │
                                └────┴──────────┴─────────┴─────────┘
```

> `notes.user_id` is a **foreign key** — it points to `users.id`. This is the relational equivalent of the `ref: "User"` referencing pattern taught in Module 4, except SQL *enforces* this relationship at the database level — you literally cannot insert a note with a `user_id` that doesn't exist. MongoDB never stopped you from doing that; Postgres will.

---

## Lesson 7.2 — SQL Fundamentals

Teach these with the same `users`/`notes` tables throughout so queries build naturally.

### SELECT — Reading Data

```sql
-- Get everything
SELECT * FROM notes;

-- Get specific columns
SELECT title, content FROM notes;

-- Filter with WHERE
SELECT * FROM notes WHERE user_id = 1;

-- Multiple conditions
SELECT * FROM notes WHERE user_id = 1 AND title LIKE '%grocery%';
```

### INSERT — Creating Data

```sql
INSERT INTO users (name, email) VALUES ('Ada', 'a@x.com');

INSERT INTO notes (title, content, user_id) VALUES ('Groceries', 'Milk, eggs', 1);
```

### UPDATE — Changing Data

```sql
UPDATE notes SET title = 'Updated Groceries' WHERE id = 1;
```

> **Warn students loudly here:** Running `UPDATE notes SET title = 'Oops'` **without** a `WHERE` clause updates *every single row* in the table. This is one of the most infamous real-world mistakes in software — demo it deliberately on throwaway test data so the lesson sticks without real damage.

### DELETE — Removing Data

```sql
DELETE FROM notes WHERE id = 3;
```

> Same warning applies: `DELETE FROM notes;` with no `WHERE` wipes the entire table.

### JOIN — Combining Tables

This is the concept that doesn't exist in MongoDB the same way — spend real time here.

```sql
SELECT notes.title, notes.content, users.name AS author
FROM notes
JOIN users ON notes.user_id = users.id;
```

**Result:**
```
title      | content     | author
-----------|-------------|-------
Groceries  | Milk, eggs  | Ada
Workout    | Leg day     | Ada
Recipe     | Pasta       | Grace
```

> **Real-life analogy:** "A JOIN is like stapling two related documents together on the fly — you're not duplicating Ada's name into every single note she owns (like embedding would in MongoDB); you're looking it up and attaching it only when asked."

### GROUP BY — Aggregating Data

```sql
SELECT users.name, COUNT(notes.id) AS note_count
FROM users
JOIN notes ON users.id = notes.user_id
GROUP BY users.name;
```

**Result:**
```
name  | note_count
------|------------
Ada   | 2
Grace | 1
```

**Real-life scenario:** "How many orders has each customer placed this month?" or "How many notes has each user created?" — this exact pattern (`JOIN` + `GROUP BY` + `COUNT`) answers questions like these constantly in real backend work, e.g. building an admin dashboard.

---

## Lesson 7.3 — Setup: Postgres Without the Pain

### Recommended for Beginners: A Free Hosted Postgres (Neon or Supabase)

1. Go to [neon.tech](https://neon.tech) (or [supabase.com](https://supabase.com)), create a free account
2. Create a new project/database
3. Copy the connection string, e.g.:

```
postgresql://user:password@ep-xyz.neon.tech/notesdb?sslmode=require
```

> **Instructor tip:** Local Postgres installs are notoriously fiddly across Windows/Mac/Linux and eat lesson time on setup issues unrelated to learning SQL. A hosted free-tier option gets students to writing real queries faster — mention local setup as optional for students who want it for other reasons.

### Exploring the Database Visually

Both Neon and Supabase provide a web-based SQL editor/table view — use this for Lesson 7.2's queries before writing any code, so students see raw SQL results before adding an ORM layer on top.

---

## Lesson 7.4 — Connecting Node to Postgres With Prisma

### Why an ORM (and Why Prisma Specifically)

> "You could write raw SQL strings inside your Node code — and you'll see why some teams do. But Prisma gives you a JavaScript-friendly way to interact with Postgres that catches mistakes before runtime, and since you already know Mongoose, Prisma's model will feel familiar."

```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init
```

This creates a `prisma/schema.prisma` file and a `.env` with a `DATABASE_URL` placeholder.

```
# .env
DATABASE_URL="postgresql://user:password@ep-xyz.neon.tech/notesdb?sslmode=require"
```

### Defining the Schema

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  role      String   @default("user")
  notes     Note[]
  createdAt DateTime @default(now())
}

model Note {
  id        Int      @id @default(autoincrement())
  title     String
  content   String
  user      User     @relation(fields: [userId], references: [id])
  userId    Int
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

> Point out directly: `notes Note[]` on `User` and `user User @relation(...)` on `Note` is the schema-level version of the JOIN relationship drawn out in Lesson 7.1 — Prisma is just giving us a JS-friendly way to declare it.

### Migrations — What They Are and Why They Matter

```bash
npx prisma migrate dev --name init
```

> **Explain clearly:** "A migration is a recorded, versioned change to your database's structure — like Git commits, but for your database schema instead of your code. This command reads your `schema.prisma`, generates the actual SQL needed to create these tables, and runs it. If you later add a field, you run another migration — Prisma tracks the history so your database structure evolves safely, and so the *same* structure can be recreated on a teammate's machine or in production."

This is a fundamentally different mental model from MongoDB, worth naming explicitly: **MongoDB let you just start inserting documents with whatever shape you wanted. Postgres requires the structure to exist first — migrations are how that structure gets created and evolved.**

---

## Lesson 7.5 — CRUD With Prisma

```javascript
// prisma/client.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

module.exports = prisma;
```

```javascript
// controllers/notes.controller.js
const prisma = require("../prisma/client");

async function getAllNotes(req, res, next) {
  try {
    const notes = await prisma.note.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: notes });
  } catch (error) {
    next(error);
  }
}

async function getNoteById(req, res, next) {
  try {
    const note = await prisma.note.findFirst({
      where: { id: Number(req.params.id), userId: req.user.id },
    });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    res.json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}

async function createNote(req, res, next) {
  try {
    const { title, content } = req.body;
    const note = await prisma.note.create({
      data: { title, content, userId: req.user.id },
    });
    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}

async function updateNote(req, res, next) {
  try {
    const note = await prisma.note.findFirst({
      where: { id: Number(req.params.id), userId: req.user.id },
    });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    const updated = await prisma.note.update({
      where: { id: note.id },
      data: req.body,
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteNote(req, res, next) {
  try {
    const note = await prisma.note.findFirst({
      where: { id: Number(req.params.id), userId: req.user.id },
    });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    await prisma.note.delete({ where: { id: note.id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { getAllNotes, getNoteById, createNote, updateNote, deleteNote };
```

### The Big Reveal — Show This Comparison on Screen

| | Mongoose (Module 4/6) | Prisma (Module 7) |
|---|---|---|
| Find all | `Note.find({ user: req.user.id })` | `prisma.note.findMany({ where: { userId: req.user.id } })` |
| Find one | `Note.findById(id)` | `prisma.note.findFirst({ where: { id } })` |
| Create | `Note.create({...})` | `prisma.note.create({ data: {...} })` |
| Ownership check | `_id` + `user` match (IDOR-safe) | `id` + `userId` match (same principle) |

> This table is the payoff of the whole module: the *routes and controllers structure is identical* — only the data-layer syntax changed. Same lesson as Module 4, reinforced with a completely different database. This is what "backend skills transfer" actually looks like in practice.

---

## Module 7 Project: Notes API on PostgreSQL

**Requirements checklist:**
- [ ] Postgres database set up (Neon/Supabase)
- [ ] `User` and `Note` models defined in `schema.prisma` with a proper relation
- [ ] Migration run successfully (`npx prisma migrate dev`)
- [ ] All 5 CRUD routes rebuilt using Prisma, reusing the same `protect` auth middleware from Module 6
- [ ] Notes still scoped per-user (same ownership check pattern as Module 6)
- [ ] **Stretch goal:** Write a raw SQL `JOIN` + `GROUP BY` query (using `prisma.$queryRaw`) that returns each user's note count — connecting Lesson 7.2's SQL directly to working code

---

## Instructor Notes

- This module works best if students genuinely compare their own Module 4/6 code side-by-side with what they write here — encourage opening both projects in split-screen VS Code windows.
- The biggest conceptual hurdle is usually **migrations** — MongoDB's "just insert whatever shape you want" habit makes Postgres's upfront schema requirement feel restrictive at first. Reframe this as a feature: catching structural mistakes *before* bad data gets in, not after.
- If a student asks "so which one should I actually use for my own projects?" — give an honest, non-dogmatic answer: it depends on the data's shape and how important strict relationships/consistency are, not "one is just better." Point back to the SQL vs NoSQL comparison table from Module 4.
