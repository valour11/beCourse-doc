# Module 9 — Testing & Debugging
### Lessons: Building the Habit of Verifying Your Own Code

---

## Why This Module Exists

Every project so far has been tested manually — clicking buttons in Thunder Client/Postman, eyeballing responses. That doesn't scale, and it doesn't protect against regressions (breaking something that used to work while fixing something else). This module builds the habit of writing code that checks your code.

> Teaching framing: "Manual testing tells you your code works *right now, for the one thing you just tried*. Automated tests tell you your code still works *every time*, for *everything you've ever tested* — including six months from now when you've forgotten how half the app works."

---

## Lesson 9.1 — Why Test Backend Code At All

### Real-life analogy: A pilot's pre-flight checklist

> "A pilot doesn't re-learn how to fly before every flight — they run a checklist, fast, mechanically, to confirm nothing's broken before takeoff. Automated tests are your app's pre-flight checklist — run in seconds, before every 'takeoff' (deploy), confirming nothing you touched broke something else."

### The Real Problem Tests Solve: Regressions

**Real-life scenario:** A developer fixes a bug in the `updateNote` route. Two weeks later, without tests, nobody notices that the fix accidentally broke `deleteNote` — because nobody manually re-tests every old route every time they touch the code. A test suite catches this in seconds, automatically, every single time.

### What's Worth Testing (Set Realistic Expectations)

- ✅ Core business logic (does creating a note actually create a note?)
- ✅ Auth flows (does a wrong password actually get rejected?)
- ✅ Edge cases (what happens with missing fields, invalid IDs?)
- ❌ Not everything needs 100% coverage — especially for a learning project. Testing is a habit to build, not a perfection target.

---

## Lesson 9.2 — Unit Tests With Jest (or Vitest)

### Setup

```bash
npm install --save-dev jest
```

```json
// package.json
{
  "scripts": {
    "test": "jest"
  }
}
```

> Note: Vitest is a modern, faster alternative with a nearly identical API — mention it exists, but standardize on Jest for this course since it's still the most widely used in real job postings.

### Your First Unit Test

Unit tests check a single, isolated piece of logic — no database, no network, no server running.

```javascript
// utils/calculateTotal.js
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

module.exports = calculateTotal;
```

```javascript
// utils/calculateTotal.test.js
const calculateTotal = require("./calculateTotal");

test("calculates total price correctly", () => {
  const items = [
    { price: 10, quantity: 2 },
    { price: 5, quantity: 3 },
  ];
  expect(calculateTotal(items)).toBe(35);
});

test("returns 0 for an empty cart", () => {
  expect(calculateTotal([])).toBe(0);
});
```

```bash
npm test
```

### Anatomy of a Test

```javascript
test("description of what should happen", () => {
  // Arrange — set up the data
  const input = [...];

  // Act — run the function
  const result = someFunction(input);

  // Assert — check the result is what you expect
  expect(result).toBe(expectedValue);
});
```

> Teach the **Arrange / Act / Assert** pattern explicitly and have students label these three parts in every test they write for the rest of the module — it's a habit that makes tests far easier to read and write consistently.

### Common Matchers

```javascript
expect(value).toBe(5);              // exact equality (primitives)
expect(obj).toEqual({ id: 1 });     // deep equality (objects/arrays)
expect(value).toBeNull();
expect(value).toBeDefined();
expect(array).toHaveLength(3);
expect(fn).toThrow();               // expects a function to throw an error
```

### Grouping Tests With `describe`

```javascript
describe("calculateTotal", () => {
  test("calculates total price correctly", () => {
    expect(calculateTotal([{ price: 10, quantity: 2 }])).toBe(20);
  });

  test("returns 0 for an empty cart", () => {
    expect(calculateTotal([])).toBe(0);
  });
});
```

---

## Lesson 9.3 — Testing API Endpoints With Supertest

Unit tests check isolated functions. **Integration tests** check that your actual API routes behave correctly end-to-end — this is where we test the Notes API for real.

```bash
npm install --save-dev supertest
```

### Real-life analogy: Reuse the airport security analogy

> "A unit test checks one checkpoint in isolation — does the metal detector work? An integration test sends a whole traveler through the *entire* airport process — ticket check, security, boarding — and confirms the full journey works, start to finish. Supertest lets us send a fake 'traveler' (an HTTP request) through our whole Express/Fastify app without needing a real running server or a real browser."

### Setting Up a Testable App

```javascript
// app.js — export the app WITHOUT starting the server
const express = require("express");
const notesRoutes = require("./routes/notes.routes");

const app = express();
app.use(express.json());
app.use("/api/v1/notes", notesRoutes);

module.exports = app;
```

```javascript
// index.js — this file starts the actual server
const app = require("./app");
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

> **Explain why this split matters:** Supertest needs the Express `app` object itself, but doesn't want it already listening on a port — separating "define the app" from "start the server" is what makes testing possible at all. This is a small structural change with a big payoff, worth calling out explicitly.

### Writing an Integration Test

```javascript
// tests/notes.test.js
const request = require("supertest");
const app = require("../app");

describe("GET /api/v1/notes", () => {
  test("returns 401 when no token is provided", async () => {
    const response = await request(app).get("/api/v1/notes");
    expect(response.status).toBe(401);
  });
});

describe("POST /api/v1/notes", () => {
  test("returns 400 when title is missing", async () => {
    const response = await request(app)
      .post("/api/v1/notes")
      .set("Authorization", `Bearer ${validTestToken}`)
      .send({ content: "Missing a title" });

    expect(response.status).toBe(400);
  });

  test("creates a note successfully with valid data", async () => {
    const response = await request(app)
      .post("/api/v1/notes")
      .set("Authorization", `Bearer ${validTestToken}`)
      .send({ title: "Test Note", content: "Test content" });

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe("Test Note");
  });
});
```

> **Teaching tip:** Point out the shape of these tests directly mirrors the requirements checklists from earlier modules ("returns 400 when title is missing," "returns 201 on success") — students have essentially been writing test cases in plain English the whole course without realizing it. This reframe often lands well.

### Testing Auth Flows Specifically

```javascript
describe("POST /api/v1/auth/login", () => {
  test("rejects login with wrong password", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "test@example.com", password: "wrongpassword" });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Invalid credentials");
  });

  test("logs in successfully with correct credentials", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "test@example.com", password: "correctpassword" });

    expect(response.status).toBe(200);
    expect(response.body.data.token).toBeDefined();
  });
});
```

> **Real-life scenario to anchor this:** "Imagine a teammate refactors the login route six months from now and accidentally makes it accept *any* password. Without this test, that ships to production silently. With it, `npm test` fails immediately, before it ever gets deployed." This is precisely the kind of security-critical regression tests are built to catch.

### A Note on Test Databases

> Briefly mention, without over-engineering it for this course's scope: real projects typically run tests against a separate test database (or an in-memory one) so tests never touch real user data. For this course, a dedicated test database on the same free-tier Mongo/Postgres instance is sufficient — just don't run tests against production data.

---

## Lesson 9.4 — Debugging Basics

### `console.log` Discipline

```javascript
// ❌ Vague, hard to trace back later
console.log(user);

// ✅ Labeled, easy to find and remove later
console.log("DEBUG - user in createNote:", user);
```

> Teach a habit: prefix debug logs consistently (e.g. `"DEBUG -"`) so they're easy to search for and strip out before committing code — and mention `console.table()` for quickly inspecting arrays of objects during debugging.

### Reading a Stack Trace

```
TypeError: Cannot read properties of undefined (reading 'id')
    at createNote (/app/controllers/notes.controller.js:15:32)
    at Layer.handle [as handle_request] (/app/node_modules/express/lib/router/layer.js:95:5)
    at next (/app/node_modules/express/lib/router/route.js:144:13)
```

Walk through this line by line:
- **The error message** tells you *what* went wrong (`Cannot read properties of undefined`) and *what specifically* (`reading 'id'`)
- **The first line under it** (`at createNote (...notes.controller.js:15:32)`) tells you *exactly where* — file, line 15, column 32. **This is almost always the line to look at first.**
- **The lines below that** are the "call chain" — how the code got there. For beginner debugging, these deeper Express-internal lines can usually be skimmed past; the top line pointing to your own code is the one that matters most.

> **Teaching tip:** Deliberately introduce a bug live (e.g. delete `protect` middleware from a route that assumes `req.user` exists), run it, and walk through reading the resulting stack trace together as a class. Debugging is best taught by doing it live, not by describing it.

### Using the Node Debugger (Brief Intro)

```bash
node --inspect index.js
```

Then open `chrome://inspect` in Chrome, or use VS Code's built-in debugger (set a breakpoint by clicking left of a line number, then run "Debug" from the VS Code sidebar).

> Keep this light — a full debugger walkthrough is worth its own optional session, but even knowing breakpoints *exist* as an alternative to scattering `console.log` everywhere is valuable for students to carry forward.

---

## Module 9 Project: Test the Auth & Notes Routes

**Requirements checklist:**
- [ ] `app.js`/server split so the app can be imported without starting a live server
- [ ] At least 5 tests covering the auth routes: successful register, duplicate email rejected, successful login, wrong password rejected, missing token rejected on a protected route
- [ ] At least 5 tests covering the notes routes: successful create, missing required field rejected, successful fetch, 404 on invalid ID, a user cannot access another user's note (reusing the Module 6 verification scenario, now automated)
- [ ] All tests passing via `npm test`
- [ ] **Stretch goal:** Add a simple `describe` block structure organizing tests by route group, and a short README section explaining how to run the test suite

**The big payoff moment to highlight:** The "User A can't touch User B's notes" test from Module 6 — which required manually registering two accounts and copy-pasting tokens between Postman requests — can now be run instantly, over and over, forever, with one command. This is the clearest before/after of what automated testing buys you.

---

## Instructor Notes

- This module is a natural moment to revisit the requirements checklists from Modules 3–6 and reframe them explicitly as test cases — many students will realize they were unconsciously writing test specifications in plain English throughout the course.
- Common beginner friction: forgetting that `supertest` needs the app *object*, not a running server on a port — if a student's tests hang or time out, this split (`app.js` vs `index.js`) is the first thing to check.
- Keep the debugger section (9.4, second half) light on time — most real beginner debugging happens through disciplined `console.log`s and reading stack traces, not deep debugger sessions. Don't let this eat time better spent on Supertest practice.
