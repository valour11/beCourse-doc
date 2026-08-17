# Module 5 — REST API Design Done Right
### Lessons: From "It Works" to "It's Well Designed"

---

## Why This Module Exists

The Notes API works — but "works" and "well-designed" aren't the same thing. This module is about the polish that separates a beginner project from something that looks and behaves like a professional API. It's shorter than other modules by design — it's about refining what already exists, not building something new.

> Teaching framing: "Anyone can make an API that works when *you* use it correctly. A well-designed API protects itself from everyone else — bad input, huge result sets, inconsistent errors. Today we make our API defensive."

---

## Lesson 5.1 — REST Principles, Naming & Status Codes

### Quick Recap: What Makes an API "RESTful"

- **Resources**, not actions, are the nouns in your URLs (`/notes`, not `/getNotes`)
- HTTP **verbs** describe the action (`GET`, `POST`, `PUT`, `DELETE`) — the URL shouldn't repeat it
- Responses use meaningful **status codes**, not just 200 for everything

### Naming Conventions

| ❌ Avoid | ✅ Prefer | Why |
|---|---|---|
| `/getAllNotes` | `GET /notes` | The verb belongs in the HTTP method, not the URL |
| `/notes/delete/5` | `DELETE /notes/5` | Same reason |
| `/Note` | `/notes` | Plural, lowercase, consistent |
| `/notes_list` | `/notes` | No unnecessary suffixes |

### Status Codes Students Should Know Cold by Now

| Code | Meaning | When to use it |
|---|---|---|
| `200 OK` | Success | Successful GET, PUT |
| `201 Created` | Resource created | Successful POST |
| `204 No Content` | Success, nothing to return | Successful DELETE |
| `400 Bad Request` | Client sent invalid data | Missing/invalid fields |
| `401 Unauthorized` | Not logged in | Missing/invalid auth (Module 6) |
| `403 Forbidden` | Logged in, but not allowed | Wrong role/permissions (Module 6) |
| `404 Not Found` | Resource doesn't exist | Invalid ID |
| `500 Internal Server Error` | Something broke on the server | Unhandled exceptions |

**Real-life scenario:** A frontend developer integrating with your API relies entirely on status codes to decide what UI to show — a `404` might show "Note not found," while a `500` might show "Something went wrong, try again." If every response returns `200` with an error message buried in the body, the frontend can't react correctly without parsing every response body manually. **Status codes are part of your API's contract.**

### API Versioning

```javascript
app.use("/api/v1/notes", notesRoutes);
```

> Why this matters: If you need to make a breaking change later (e.g. renaming a field), `/api/v2/notes` can exist alongside `/api/v1/notes` — old clients (like an old mobile app version still in use) don't break.

---

## Lesson 5.2 — Pagination, Filtering & Sorting

### The Problem

`GET /notes` currently returns *everything*. Fine with 5 notes. Catastrophic with 5 million.

### Real-life analogy: A library, not a warehouse dump

> "Imagine asking a librarian for 'all the books' and they hand you every book in the building at once. Instead, a good librarian asks: how many do you want, sorted how, filtered by what topic? APIs should behave the same way."

### Pagination

```javascript
async function getAllNotes(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const notes = await Note.find().skip(skip).limit(limit);
    const total = await Note.countDocuments();

    res.json({
      data: notes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

Test with: `GET /notes?page=2&limit=5`

> **Teaching tip:** Point out the response shape change — wrapping data in `{ data, pagination }` instead of returning a bare array. This is a deliberate, common professional pattern: it leaves room to attach metadata without breaking the shape of `data` itself.

### Filtering

```javascript
async function getAllNotes(req, res) {
  try {
    const { search } = req.query;
    const filter = search
      ? { title: { $regex: search, $options: "i" } } // case-insensitive match
      : {};

    const notes = await Note.find(filter);
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

Test with: `GET /notes?search=grocery`

### Sorting

```javascript
async function getAllNotes(req, res) {
  try {
    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    const notes = await Note.find().sort({ [sortBy]: order });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

Test with: `GET /notes?sortBy=title&order=asc`

**Combine all three in the final version students build** — pagination, filtering, and sorting stacked in a single, real-world-shaped route.

---

## Lesson 5.3 — Input Validation Done Properly

### Why Manual `if` Checks Don't Scale

The `if (!title || !content)` pattern from Module 3 works for two fields. It falls apart fast with 10+ fields, nested objects, or specific formats (emails, number ranges).

### Introducing Zod

```bash
npm install zod
```

```javascript
// validators/note.validator.js
const { z } = require("zod");

const createNoteSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  content: z.string().min(1, "Content is required"),
});

module.exports = { createNoteSchema };
```

### Using It as Middleware

```javascript
// middleware/validate.js
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => issue.message);
      return res.status(400).json({ errors });
    }
    req.body = result.data; // cleaned, validated data
    next();
  };
}

module.exports = validate;
```

```javascript
// routes/notes.routes.js
const validate = require("../middleware/validate");
const { createNoteSchema } = require("../validators/note.validator");

router.post("/", validate(createNoteSchema), createNote);
```

**Real-life scenario:** A client sends `{ "title": "" }` with no `content` field at all. Without validation middleware, this either crashes the server or silently creates a broken note. With Zod middleware in place, the request never even reaches the controller — it's rejected at the door with a clear `400` and a helpful message.

> **Teaching tip:** This is a great moment to reconnect to Module 3's middleware lesson — "Remember the airport security analogy? This is a checkpoint stopping bad data before it ever reaches the kitchen (the controller)."

---

## Lesson 5.4 — Consistent Error Response Shapes

### The Problem With Inconsistent Errors

Right now, error shapes differ across routes: sometimes `{ error: "..." }`, sometimes `{ errors: [...] }`. A frontend consuming this API has to guess the shape every time.

### A Standard Error Shape

```javascript
// Standardize on this shape everywhere:
{
  "success": false,
  "message": "Note not found"
}

// And for validation errors with multiple issues:
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Title is required", "Content is required"]
}
```

### Centralizing It With a Custom Error Class + Middleware

```javascript
// utils/AppError.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
```

```javascript
// controllers/notes.controller.js (excerpt)
const AppError = require("../utils/AppError");

async function getNoteById(req, res, next) {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return next(new AppError("Note not found", 404));
    }
    res.json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}
```

```javascript
// index.js — centralized error handler, registered last
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
  });
});
```

> This is the payoff of the error-handling middleware taught back in Module 3 — now it's doing real, structured work instead of just catching crashes.

---

## Module 5 Project: Polish the Notes API

**Requirements checklist:**
- [ ] `GET /notes` supports `page`, `limit`, `search`, `sortBy`, `order` query params
- [ ] All routes moved under `/api/v1/notes`
- [ ] Zod validation middleware on `POST` and `PUT` routes
- [ ] Every response — success or error — follows a consistent `{ success, data }` or `{ success, message }` shape
- [ ] Centralized `AppError` + error-handling middleware in place
- [ ] **Stretch goal:** Add a `GET /notes/stats` route returning `{ totalNotes, notesCreatedToday }` using Mongoose aggregation (`countDocuments`, `find` with a date filter)

---

## Instructor Notes

- This module is a great checkpoint to pair students up and have them **test each other's APIs** with Postman/Thunder Client — nothing exposes inconsistent design like a stranger poking at your API without instructions.
- Emphasize that this module isn't about new concepts as much as **professional habits** — the muscle memory of "always validate input, always version, always paginate, always use consistent error shapes" is what separates tutorial-following from job-ready.
- If time is short, the highest-value lessons to keep are 5.2 (pagination) and 5.3 (validation) — these come up in real interviews and real jobs constantly. 5.1 and 5.4 can be compressed if needed.
