# Module 6 — Authentication & Authorization
### Lessons: Securing the API

---

## Why This Module Exists

Right now, anyone can create, edit, or delete *anyone's* notes — there's no concept of "who is making this request." This is the module where the Notes API becomes a real, secure, multi-user application. It's also one of the most job-relevant skills in this entire course — almost every backend role touches auth.

> Teaching framing: "So far our API trusts every request blindly. Today we teach it to ask: 'Who are you, and are you allowed to do this?'"

---

## Lesson 6.1 — Authentication vs Authorization (Don't Skip This Distinction)

Beginners conflate these constantly — nail it down with a clean, memorable line:

> **Authentication** = "Who are you?" (logging in)
> **Authorization** = "What are you allowed to do?" (permissions)

### Real-life analogy: A concert

> "Authentication is showing your ID at the entrance to prove you're really you. Authorization is your wristband — general admission vs VIP — determining *which areas* you're allowed into once you're inside. You can be authenticated (you got in) but still not authorized (you can't access backstage)."

**Real-life scenario:** A logged-in regular user (authenticated) tries to delete another user's note or access an admin dashboard (not authorized). This module builds both checks — proving identity, and then checking permissions.

---

## Lesson 6.2 — Sessions vs Tokens (JWT)

### Two Common Approaches

| | Sessions | Tokens (JWT) |
|---|---|---|
| Where identity is stored | Server (in memory/DB) + a session ID cookie on the client | Entirely inside the token itself, held by the client |
| Server needs to remember state? | Yes — server tracks active sessions | No — server just verifies the token's signature |
| Common use case | Traditional web apps | APIs, mobile apps, microservices |

> We'll use **JWT (JSON Web Tokens)** — the standard approach for REST APIs like ours, and what students will encounter constantly in real jobs.

### Real-life analogy: A wristband vs a guest list

> "A session is like a bouncer checking your name against a guest list every single time you walk through a door — the list (server memory) has to be maintained. A JWT is like a tamper-proof wristband — once issued, the bouncer just glances at it and knows it's valid without checking a list at all, because the wristband itself can't be faked."

### What's Actually Inside a JWT

A JWT has 3 parts, separated by dots: `header.payload.signature`

```
eyJhbGciOiJIUzI1NiJ9.eyJpZCI6IjEyMyIsIm5hbWUiOiJBZGEifQ.4f9c2...
```

- **Header** — algorithm info
- **Payload** — the actual data (e.g. `{ id: "123", name: "Ada" }`) — NOT encrypted, just encoded, so never put secrets like passwords in here
- **Signature** — proves the token wasn't tampered with, created using a **secret key** only the server knows

> **Important beginner misconception to correct:** A JWT is *readable* by anyone (paste one into [jwt.io](https://jwt.io) to prove it) — it's not encrypted. Its security comes from the signature being unforgeable without the secret key, not from hiding its contents.

---

## Lesson 6.3 — Password Hashing With bcrypt

### Why We Never Store Plain Passwords

**Real-life scenario:** If a database is ever breached (it happens to real companies regularly) and passwords are stored in plain text, every single user's password is instantly exposed — and since people reuse passwords, this often compromises their accounts on *other* sites too. Hashing makes stored passwords useless to an attacker even in a breach.

### Real-life analogy: A one-way blender

> "Hashing is like putting a fruit through a blender — you get a smoothie (the hash) that can never be turned back into the original fruit (the password). But if you put the *same* fruit through the *same* blender again, you get an identical smoothie — so the server can check a login attempt by hashing it fresh and comparing smoothies, without ever knowing the original password."

```bash
npm install bcrypt
```

```javascript
const bcrypt = require("bcrypt");

async function hashPassword(plainPassword) {
  const saltRounds = 10;
  const hashed = await bcrypt.hash(plainPassword, saltRounds);
  return hashed;
}

async function checkPassword(plainPassword, hashedPassword) {
  const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
  return isMatch;
}
```

> `saltRounds` controls how computationally expensive the hash is — higher is more secure but slower. 10 is a solid, standard default.

---

## Lesson 6.4 — Building Register & Login Routes

### The User Model

```javascript
// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
```

### Register Route

```javascript
// controllers/auth.controller.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      success: true,
      data: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    next(error);
  }
}
```

> Notice the response never includes `user.password` — not even the hashed version. **Never send password data back to the client, ever, even hashed.**

### Login Route

```javascript
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ success: true, data: { token } });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login };
```

```
# .env (add this)
JWT_SECRET=a-long-random-string-only-the-server-knows
```

> **Teaching tip — a subtle but important security detail:** Notice both failure cases ("user not found" and "wrong password") return the *exact same* message: "Invalid credentials." This is deliberate — telling an attacker specifically "that email doesn't exist" vs "wrong password" leaks information about which emails are registered. Point this out; it's the kind of detail that separates security-aware developers from beginners.

```bash
npm install jsonwebtoken
```

---

## Lesson 6.5 — Protecting Routes With Middleware

### The Auth Middleware

```javascript
// middleware/auth.js
const jwt = require("jsonwebtoken");

function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach user info to the request for later use
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}

module.exports = protect;
```

### Applying It to Routes

```javascript
// routes/notes.routes.js
const protect = require("../middleware/auth");

router.get("/", protect, getAllNotes);
router.post("/", protect, validate(createNoteSchema), createNote);
router.put("/:id", protect, updateNote);
router.delete("/:id", protect, deleteNote);
```

**How a client sends the token:**
```
GET /api/v1/notes
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJpZCI6...
```

> Demo this live in Thunder Client/Postman: hit a protected route with no token (see the 401), then add the header with a real token from `/login` and watch it succeed. This "click and see it fail, then click and see it work" moment is one of the most satisfying in the whole course.

---

## Lesson 6.6 — Connecting Notes to Their Owner

Now that `req.user` exists on every protected request, use it to scope data per-user.

```javascript
// models/Note.js (updated)
const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);
```

```javascript
// controllers/notes.controller.js (updated)
async function getAllNotes(req, res, next) {
  try {
    const notes = await Note.find({ user: req.user.id });
    res.json({ success: true, data: notes });
  } catch (error) {
    next(error);
  }
}

async function createNote(req, res, next) {
  try {
    const { title, content } = req.body;
    const note = await Note.create({ title, content, user: req.user.id });
    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}

async function updateNote(req, res, next) {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    Object.assign(note, req.body);
    await note.save();
    res.json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
}
```

> **Critical security point to emphasize:** Notice `getAllNotes` filters by `{ user: req.user.id }` and `updateNote` looks up the note by *both* `_id` **and** `user`. If you only checked `_id`, a logged-in user could edit or delete *anyone's* note just by guessing/knowing its ID. This single detail is one of the most common real-world security bugs (called an "IDOR" — Insecure Direct Object Reference) — worth naming explicitly so students recognize it later.

---

## Lesson 6.7 — Role-Based Access Control (Admin vs User)

```javascript
// middleware/authorize.js
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }
    next();
  };
}

module.exports = authorize;
```

```javascript
// Example: only admins can view all users
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");

router.get("/users", protect, authorize("admin"), getAllUsers);
```

**Real-life scenario:** A support dashboard where regular staff can view tickets, but only managers can delete them: `router.delete("/tickets/:id", protect, authorize("admin", "manager"), deleteTicket)`.

---

## Lesson 6.8 — Refresh Tokens (Conceptual + Basic Version)

### The Problem

Our current JWT expires in 1 hour — after that, the user is logged out and must log in again. Annoying for real apps.

### The Fix, Conceptually

> "Instead of one long-lived token, issue **two**: a short-lived **access token** (e.g. 15 minutes) used for every request, and a long-lived **refresh token** (e.g. 7 days) stored securely, used *only* to request a new access token when the old one expires. This limits the damage if an access token is ever stolen — it expires quickly — while keeping the user logged in seamlessly."

```javascript
function generateTokens(user) {
  const accessToken = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
  return { accessToken, refreshToken };
}
```

```javascript
async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const newAccessToken = jwt.sign(
      { id: decoded.id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );
    res.json({ success: true, data: { accessToken: newAccessToken } });
  } catch (error) {
    res.status(401).json({ success: false, message: "Invalid refresh token" });
  }
}
```

> Keep this lesson light — the goal is that students understand *why* refresh tokens exist and can implement a basic version, not that they master every production edge case (token rotation, revocation lists, etc.) at this stage.

---

## Module 6 Project: Full Auth on the Notes API

**Requirements checklist:**
- [ ] `User` model with hashed passwords
- [ ] `POST /auth/register` and `POST /auth/login` working, returning a JWT
- [ ] `protect` middleware guarding all `/notes` routes
- [ ] Notes scoped to `req.user.id` — users can only see/edit/delete their own notes (test this by creating 2 users and confirming they can't see each other's notes)
- [ ] `role` field on `User`, with at least one admin-only route using `authorize`
- [ ] **Stretch goal:** Implement the refresh token flow end-to-end

**Verification exercise (do this with students):** Register two different users (User A and User B). Log in as User A, grab their token, try to `GET` or `DELETE` one of User B's notes by ID. It should fail with a 404 — not because the note doesn't exist, but because it doesn't belong to User A. This single test proves the whole module worked.

---

## Instructor Notes

- This module has the highest "real job relevance" of anything so far — spend extra time here if the schedule allows.
- The IDOR bug callout in Lesson 6.6 is worth its own few minutes — it's a genuinely common real-world vulnerability, and naming it gives students a term to recognize in security discussions later.
- Common beginner mistake: forgetting that `req.user` only exists *after* the `protect` middleware runs — if a student sees `req.user is undefined`, the first thing to check is whether `protect` was added to that route.
- If students ask about storing JWTs on the frontend (localStorage vs httpOnly cookies) — this is a real, nuanced debate. A short honest answer: "localStorage is simple but vulnerable to XSS attacks reading the token; httpOnly cookies are safer but require more setup. For this course's scope, we're focused on the backend issuing and verifying tokens correctly — frontend storage strategy is worth its own deeper dive later."
