# Module 3 — Express Fundamentals
### Lessons: Building Real REST APIs

---

## Why This Module Exists

Students just felt the pain of raw `http` routing in Module 2. Express exists to fix exactly that pain. This module builds the **Notes API** — the single project that will be reused and evolved across Modules 3 through 8.

> Teaching framing: "Everything from here to Module 8 builds on the same app. Today we lay its foundation."

---

## Lesson 3.1 — What Is Express, and Setting Up

### The Simple Definition

Express is a **framework** — a set of tools built on top of Node's `http` module that handles routing, request parsing, and middleware for you, so you write far less boilerplate.

### Real-life analogy: Building with bricks vs prefab walls

> "Raw `http` is like making your own bricks before you can build a wall. Express hands you prefab walls — you still design the house, but you're not manufacturing bricks by hand for every room."

### Setup

```bash
mkdir notes-api
cd notes-api
npm init -y
npm install express
```

```javascript
// index.js
const express = require("express");
const app = express();

const PORT = 3000;

app.get("/", (req, res) => {
  res.send("Welcome to the Notes API");
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

Run it:
```bash
node index.js
```

Visit `http://localhost:3000` — compare this to the raw `http` version from Module 2. Ask students: *"How many lines did that save us?"*

> **Tip:** Install `nodemon` (`npm install -D nodemon`) so the server restarts automatically on file changes. Add a script: `"dev": "nodemon index.js"` in `package.json`, then run `npm run dev`.

---

## Lesson 3.2 — Routes, Params, Query Strings, Request Body

### Basic Routes (mapped to HTTP verbs)

```javascript
app.get("/notes", (req, res) => {
  res.send("Get all notes");
});

app.post("/notes", (req, res) => {
  res.send("Create a note");
});

app.put("/notes/:id", (req, res) => {
  res.send("Update a note");
});

app.delete("/notes/:id", (req, res) => {
  res.send("Delete a note");
});
```

### Route Params — Identifying a Specific Resource

```javascript
app.get("/notes/:id", (req, res) => {
  const { id } = req.params;
  res.send(`Fetching note with id: ${id}`);
});
```

Visiting `/notes/5` → `req.params.id` is `"5"` (always a string).

### Query Params — Optional Filters/Options

```javascript
app.get("/notes", (req, res) => {
  const { search, limit } = req.query;
  res.send(`Searching for "${search}", limit ${limit}`);
});
```

Visiting `/notes?search=groceries&limit=10` → `req.query` is `{ search: "groceries", limit: "10" }`.

> **Teach the distinction clearly:** Params identify *which* resource (`/notes/5` — note number 5). Query params refine *how* you want the list (`/notes?limit=10` — give me 10 of them).

### Request Body — Data Sent From the Client

To read JSON sent in a POST/PUT request, Express needs a built-in middleware turned on:

```javascript
app.use(express.json());

app.post("/notes", (req, res) => {
  const { title, content } = req.body;
  res.send(`Received note titled "${title}"`);
});
```

**Real-life scenario:** When a mobile app submits a new note, it sends a JSON body like `{ "title": "Groceries", "content": "Milk, eggs" }`. Without `express.json()`, `req.body` would be `undefined` — this is one of the most common beginner bugs, so call it out explicitly.

---

## Lesson 3.3 — Middleware (The Concept That Unlocks Everything Else)

### The Simple Definition

Middleware is a function that runs **between** the request arriving and the final response being sent. It can inspect/modify the request, end the request early, or pass control forward.

### Real-life analogy: Airport security checkpoints

> "Before you board a plane, you pass through several checkpoints — ticket check, security scan, boarding gate check. Each checkpoint either lets you through to the next one, or stops you right there (e.g. banned item found). Middleware works the same way — each request passes through a chain of checks before reaching its final destination (the route handler)."

### Anatomy of Middleware

```javascript
function logger(req, res, next) {
  console.log(`${req.method} request to ${req.url}`);
  next(); // pass control to the next middleware/route
}

app.use(logger);
```

- `req` — the incoming request
- `res` — the outgoing response
- `next` — a function you call to move to the next step. **Forget to call `next()` and the request hangs forever** — a very common beginner bug worth demoing live.

### Order Matters

```javascript
app.use(express.json());   // 1. parse JSON body
app.use(logger);           // 2. log every request

app.get("/notes", (req, res) => {
  res.send("Get all notes");  // 3. finally reaches the route
});
```

Middleware registered with `app.use()` runs top-to-bottom, in the order it's written — this trips up beginners constantly, so demo it by swapping the order and showing broken behavior (e.g. put a route-specific middleware *after* the route it's meant to protect, and show it never runs).

### A Practical Example: Simple Request Timer

```javascript
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} - ${duration}ms`);
  });
  next();
});
```

---

## Lesson 3.4 — Environment Variables & CORS

### Environment Variables (`.env`)

Hardcoding things like ports or secret keys is a bad habit to build early. Use `dotenv`:

```bash
npm install dotenv
```

```
# .env
PORT=4000
```

```javascript
// index.js
require("dotenv").config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

> **Important habit to instill:** Add `.env` to `.gitignore` immediately. Real secrets (database passwords, API keys) will live here later — this file should never be pushed to GitHub.

### CORS (Cross-Origin Resource Sharing)

**Real-life scenario:** A React app running on `localhost:5173` tries to call this API on `localhost:3000`. By default, browsers block this for security reasons — that's CORS. Fix it:

```bash
npm install cors
```

```javascript
const cors = require("cors");
app.use(cors());
```

> Keep this brief for now — just enough that when students later connect a real frontend and hit a CORS error in the browser console, they recognize it and know the fix.

---

## Lesson 3.5 — Error Handling & Project Structure

### Centralized Error-Handling Middleware

Express recognizes an error-handling middleware by its **four** parameters (`err, req, res, next`):

```javascript
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong" });
});
```

This must be registered **last**, after all routes.

```javascript
app.get("/crash-test", (req, res) => {
  throw new Error("Deliberate crash for testing");
});

// error handler goes here, at the bottom
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});
```

### Project Structure: Routes / Controllers / Models

Instead of one giant file, split responsibilities:

```
notes-api/
├── index.js              # app setup, starts server
├── routes/
│   └── notes.routes.js   # defines URLs + which controller handles them
├── controllers/
│   └── notes.controller.js  # the actual logic for each route
├── data/
│   └── notes.js          # temporary in-memory data (Module 3 only)
├── .env
└── package.json
```

```javascript
// data/notes.js
let notes = [
  { id: 1, title: "Groceries", content: "Milk, eggs, bread" },
  { id: 2, title: "Workout", content: "Leg day" },
];

module.exports = notes;
```

```javascript
// controllers/notes.controller.js
let notes = require("../data/notes");

function getAllNotes(req, res) {
  res.json(notes);
}

function getNoteById(req, res) {
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);
  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }
  res.json(note);
}

function createNote(req, res) {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required" });
  }
  const newNote = { id: notes.length + 1, title, content };
  notes.push(newNote);
  res.status(201).json(newNote);
}

function updateNote(req, res) {
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);
  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }
  const { title, content } = req.body;
  if (title) note.title = title;
  if (content) note.content = content;
  res.json(note);
}

function deleteNote(req, res) {
  const id = Number(req.params.id);
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Note not found" });
  }
  notes.splice(index, 1);
  res.status(204).send();
}

module.exports = { getAllNotes, getNoteById, createNote, updateNote, deleteNote };
```

```javascript
// routes/notes.routes.js
const express = require("express");
const router = express.Router();
const {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} = require("../controllers/notes.controller");

router.get("/", getAllNotes);
router.get("/:id", getNoteById);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
```

```javascript
// index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const notesRoutes = require("./routes/notes.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/notes", notesRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

> **Teaching tip:** Build this structure live, one file at a time, explaining *why* each piece is separated — "the route file only decides *which* function handles a URL; the controller decides *what happens*." This separation of concerns is a habit that pays off massively once apps grow.

---

## Module 3 Project: Full CRUD Notes API (In-Memory)

**Requirements checklist for students:**
- [ ] `GET /notes` — returns all notes
- [ ] `GET /notes/:id` — returns one note, 404 if not found
- [ ] `POST /notes` — creates a note, validates `title` and `content` exist, returns 201
- [ ] `PUT /notes/:id` — updates a note, 404 if not found
- [ ] `DELETE /notes/:id` — deletes a note, returns 204
- [ ] Uses routes/controllers/data folder structure
- [ ] Has a centralized error handler
- [ ] Uses `.env` for the port

**Test every route in Thunder Client/Postman before moving on** — this is a good checkpoint to make sure students can read and debug HTTP status codes (200, 201, 400, 404, 500) confidently, since that fluency is assumed from here on.

---

## Instructor Notes

- The routes/controllers/data split introduced here is what makes Module 4 (swapping in MongoDB) feel like a small change instead of a rewrite — only the `data` layer changes, controllers barely change. Flag this explicitly to students now so the payoff lands later.
- Common beginner bugs to watch for live: forgetting `express.json()`, forgetting `next()` in custom middleware, comparing `req.params.id` (a string) to a number without converting it.
- If a student asks "why not just use raw `http` forever, it's simpler" — remind them of the routing mess from Module 2's mini project. Nothing sells Express like having built its absence by hand.
