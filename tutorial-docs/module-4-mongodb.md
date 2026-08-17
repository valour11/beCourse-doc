# Module 4 — Databases Part 1: MongoDB
### Lessons: Persisting Real Data

---

## Why This Module Exists

The Notes API currently loses all its data every time the server restarts — it lives in a JavaScript array in memory. This module fixes that permanently by connecting to a real database. Students will **rebuild the same Notes API**, but now backed by MongoDB.

> Teaching framing: "Notice we're not starting a new project. We're upgrading the one we already have — this is what real-world development looks like: evolving an app, not rewriting from scratch every time."

---

## Lesson 4.1 — SQL vs NoSQL: The Conceptual Split

### Real-life analogy: A filing cabinet vs a folder of documents

> "A **relational (SQL) database** is like a filing cabinet with strict, labeled folders — every 'Customer' folder has exactly the same fields, in the same order, and folders can reference each other by ID (e.g. an 'Order' folder points to a 'Customer' folder). A **NoSQL database** like MongoDB is more like a folder of individual documents — each one can look a little different, and you don't need to define the shape upfront."

| | SQL (e.g. PostgreSQL) | NoSQL (e.g. MongoDB) |
|---|---|---|
| Structure | Tables, rows, strict schema | Collections, documents (JSON-like), flexible schema |
| Relationships | Foreign keys, joins | Embedding or manual references |
| Best for | Data with clear structure & relationships (finance, inventory) | Rapidly evolving data, prototypes, content-heavy apps |
| Data shape | Fixed columns for every row | Every document can technically differ |

**Real-life scenario:** A banking app (strict rules, relationships between accounts/transactions) leans SQL. A blogging platform where posts might have wildly different optional fields leans NoSQL. Neither is "better" — they solve different problems. **We'll learn both** (MongoDB now, PostgreSQL in Module 7) so students can choose deliberately.

---

## Lesson 4.2 — MongoDB Basics & Setup

### Core Vocabulary

| MongoDB term | SQL equivalent | Meaning |
|---|---|---|
| Database | Database | A container for collections |
| Collection | Table | A group of similar documents |
| Document | Row | A single record (a JSON-like object) |
| Field | Column | A single piece of data on a document |

```json
// A single MongoDB document — this is literally what gets stored
{
  "_id": "64fa1c2e9f1b2c001e8d4a3b",
  "title": "Groceries",
  "content": "Milk, eggs, bread",
  "createdAt": "2025-01-10T10:00:00Z"
}
```

> Every document automatically gets a unique `_id` — this replaces the `id: notes.length + 1` trick from the in-memory version, and it's globally unique, not just unique within one array.

### Setup: MongoDB Atlas (Cloud, Free Tier — Recommended for Beginners)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas), create a free account
2. Create a free **M0 cluster**
3. Under **Database Access**, create a database user (username + password)
4. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) for learning purposes
5. Click **Connect → Drivers**, copy the connection string:

```
mongodb+srv://<username>:<password>@cluster0.mongodb.net/notesdb?retryWrites=true&w=majority
```

> **Instructor tip:** Walk through this setup live/on screen — dashboard-based signups are where beginners get stuck silently. Show every click.

---

## Lesson 4.3 — Connecting Express to MongoDB With Mongoose

### Why Mongoose (Not the Raw MongoDB Driver)?

Mongoose adds **schemas** on top of MongoDB's flexibility — meaning we get some of the structure/safety benefits of SQL while keeping MongoDB's flexibility. For beginners, this also means friendlier, more readable code.

```bash
npm install mongoose
```

### Connecting

```javascript
// config/db.js
const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
```

```
# .env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/notesdb
PORT=3000
```

```javascript
// index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const notesRoutes = require("./routes/notes.routes");

const app = express();
connectDB();

app.use(cors());
app.use(express.json());
app.use("/notes", notesRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
```

### Defining a Schema & Model

```javascript
// models/Note.js
const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
  },
  { timestamps: true } // adds createdAt & updatedAt automatically
);

module.exports = mongoose.model("Note", noteSchema);
```

> **Explain `required`, `trim`, and `timestamps` explicitly** — this is students' first taste of a database enforcing rules *for* them, instead of manually writing `if (!title)` checks everywhere. It's a preview of why schemas matter.

---

## Lesson 4.4 — CRUD Operations Through Mongoose

Rewrite the controller from Module 3 — notice the shape barely changes, only the data source does.

```javascript
// controllers/notes.controller.js
const Note = require("../models/Note");

async function getAllNotes(req, res) {
  try {
    const notes = await Note.find();
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getNoteById(req, res) {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function createNote(req, res) {
  try {
    const { title, content } = req.body;
    const newNote = await Note.create({ title, content });
    res.status(201).json(newNote);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function updateNote(req, res) {
  try {
    const updated = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,          // return the updated document, not the old one
      runValidators: true, // re-run schema validation on update
    });
    if (!updated) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function deleteNote(req, res) {
  try {
    const deleted = await Note.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { getAllNotes, getNoteById, createNote, updateNote, deleteNote };
```

**Routes file doesn't change at all** from Module 3 — this is worth pointing out explicitly, since it reinforces the value of the routes/controllers split taught earlier.

### What Changed vs What Didn't (Make This Explicit to Students)

| Layer | Module 3 (in-memory) | Module 4 (MongoDB) | Changed? |
|---|---|---|---|
| Routes | `router.get("/", getAllNotes)` | Same | ❌ No |
| Controller signatures | `(req, res)` | Same, now `async` | Barely |
| Data access | `notes.find(...)` on an array | `await Note.find()` | ✅ Yes |
| Validation | Manual `if` checks | Schema-enforced | ✅ Yes (better) |

> This table is worth showing on screen — it's the clearest way to prove that **good architecture (routes/controllers separation) pays for itself** when the underlying data source changes.

---

## Lesson 4.5 — Relationships in MongoDB: Embedding vs Referencing

Introduce this with a slightly bigger example than Notes — say, Notes belonging to Users.

### Embedding (nest related data directly inside a document)

```javascript
{
  "_id": "...",
  "name": "Ada",
  "notes": [
    { "title": "Groceries", "content": "Milk, eggs" },
    { "title": "Workout", "content": "Leg day" }
  ]
}
```

**When to embed:** Data that's almost always accessed together, and doesn't grow unbounded (e.g. an address embedded in a user).

### Referencing (store an ID, look the related document up separately)

```javascript
// User document
{ "_id": "user123", "name": "Ada" }

// Note document
{ "_id": "note456", "title": "Groceries", "user": "user123" }
```

```javascript
// models/Note.js (updated)
const noteSchema = new mongoose.Schema({
  title: String,
  content: String,
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
});
```

```javascript
// Fetching a note with its user data populated
const note = await Note.findById(id).populate("user");
```

**When to reference:** Data that grows large or is shared/reused across many documents (e.g. a user with thousands of notes — embedding all of them inside the user document would get enormous and slow).

> **Real-life scenario to anchor this:** "If Instagram embedded every comment directly inside a post document, a viral post with 2 million comments would make that single document massive and slow to load. Instead, comments are stored separately and referenced by post ID." This is genuinely how large-scale systems think about this trade-off.

---

## Module 4 Project: Notes API on MongoDB

**Requirements checklist:**
- [ ] MongoDB Atlas cluster created and connected via Mongoose
- [ ] `Note` schema with `title` (required), `content` (required), and `timestamps`
- [ ] All 5 CRUD routes working against the real database (verify data persists after restarting the server — this is the payoff moment)
- [ ] Proper error handling for invalid IDs (e.g. a malformed MongoDB ID shouldn't crash the server)
- [ ] **Stretch goal:** Add a simple `User` model, add a `user` reference field to `Note`, and populate it when fetching notes

**Milestone moment to call out explicitly:** Have students restart their server (`Ctrl+C` then `npm run dev` again) and hit `GET /notes` — the data is still there. This is the first time in the course their data actually *persists*, and it's worth pausing on.

---

## Instructor Notes

- This module's biggest "aha" is the comparison table in Lesson 4.4 — budget real time for it, don't rush past it.
- Common beginner error: passing a malformed ID (e.g. `/notes/abc`) into `findById` — Mongoose throws a `CastError`. Show this live and explain the try/catch already handles it gracefully (returns a clean error instead of crashing).
- If a student's Atlas connection fails, the most common causes are: wrong password in the connection string, forgetting to URL-encode special characters in the password, or Network Access not allowing their IP. Keep this troubleshooting list handy.
