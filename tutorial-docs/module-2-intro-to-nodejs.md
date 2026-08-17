# Module 2 — Intro to Node.js
### Lessons: Understanding the Engine Before the Framework

---

## Why This Module Exists

Students are about to spend the rest of the course inside Express and Fastify. Before that, they need to understand **what Node.js actually is** — otherwise frameworks feel like magic instead of tools built on something they understand.

> Teaching framing: "Express doesn't replace Node — it's built *on top of* Node. Today we look at the engine before we get in the nice car."

---

## Lesson 2.1 — What Is Node.js?

### The Simple Definition

JavaScript was originally built to run *only* inside browsers (to make web pages interactive). Node.js is a **runtime** that lets JavaScript run outside the browser — on a server, on your laptop, anywhere.

### Real-life analogy: A language vs where it's spoken

> "JavaScript is like the English language. The browser is one *room* where English is spoken. Node.js is a different room — a server room — where that same language is also spoken, but for different purposes: no buttons to click, no screens to update. Instead: handling requests, reading files, talking to databases."

### What Node Gives Us That Browser JS Doesn't

| Browser JS can... | Node.js can... |
|---|---|
| Manipulate the DOM | ❌ No DOM — there's no web page |
| `fetch()` external APIs | ✅ Also fetch external APIs |
| ❌ Cannot read/write files on a computer | ✅ Read/write files (`fs` module) |
| ❌ Cannot open network ports | ✅ Create servers, listen on ports |
| Runs inside a browser tab | Runs directly on a machine/server |

**Real-life scenario:** When Instagram's app checks if your password is correct, that check doesn't happen in your phone's browser — it happens on a server, in a language runtime like Node, with access to a database. That's the "room" we're working in now.

---

## Lesson 2.2 — The Event Loop (Just Enough to Be Dangerous)

Don't go deep here — the goal is just enough intuition to explain *why* async/await behaves the way it does.

### The Restaurant Analogy (Again — Reuse It)

> "Imagine one waiter running a restaurant alone. If they stood at one table waiting for food to cook before taking the next order, the restaurant would be painfully slow. Instead, the waiter takes an order, hands it to the kitchen, immediately goes to take the *next* table's order, and comes back when a dish is ready. Node.js works like this one waiter — it doesn't sit around waiting on slow tasks (like reading a file or querying a database). It moves on to the next task and comes back when the slow thing finishes."

This single-threaded-but-non-blocking behavior is *why* Node is popular for backend APIs — it can handle many requests at once without needing a separate thread for each one.

### A Simple Demo

```javascript
console.log("1: Order taken");

setTimeout(() => {
  console.log("3: Food is ready");
}, 2000);

console.log("2: Waiter moves to next table");
```

**Output:**
```
1: Order taken
2: Waiter moves to next table
3: Food is ready
```

> Run this live. Ask students to predict the output *before* running it — most beginners guess 1, 3, 2 the first time. That surprise is the lesson.

**Teaching note:** You don't need to explain the call stack, microtask queue, or macrotask queue in depth here — that's a deeper computer science topic. For a backend beginner course, the key takeaway is simply: *"Slow tasks don't block everything else. Node moves on and comes back."*

---

## Lesson 2.3 — Built-in Node Modules

Node comes with tools built in — no installation needed. We'll focus on three that matter for backend work.

### `path` — Working With File Paths Safely

```javascript
const path = require("path");

const filePath = path.join(__dirname, "data", "users.json");
console.log(filePath);
// e.g. /Users/you/project/data/users.json
```

> Why not just write the path as a string manually? Because Windows uses `\` and Mac/Linux use `/`. `path.join` handles that automatically so code works on every machine.

### `fs` — Reading & Writing Files

```javascript
const fs = require("fs");

// Writing a file
fs.writeFileSync("greeting.txt", "Hello from Node!");

// Reading a file
const content = fs.readFileSync("greeting.txt", "utf-8");
console.log(content); // "Hello from Node!"
```

**Real-life scenario:** Before we connect to real databases (Module 4), we'll use a JSON file as a "fake database" — this is exactly the tool that makes that possible.

```javascript
// Reading a JSON file as data
const fs = require("fs");

const rawData = fs.readFileSync("users.json", "utf-8");
const users = JSON.parse(rawData);
console.log(users);
```

### `http` — Node's Built-In Web Server Tool

This is the big one — the module Express is secretly built on top of.

```javascript
const http = require("http");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hello, World!");
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
```

Run it:
```bash
node server.js
```

Then visit `http://localhost:3000` in a browser, or use Thunder Client/Postman to send a request.

> **Teaching tip:** Let students sit with this for a minute. Ask: "What just happened? Your laptop is now a *server* — the same kind of thing that powers real apps, just not on the public internet yet." This is often a genuine "aha" moment.

---

## Lesson 2.4 — Why We're About to Use Express (Setting Up the Next Module)

Before moving to Express, show the pain point that makes frameworks make sense.

### The Problem: Routing With Raw `http` Gets Messy Fast

```javascript
const http = require("http");

const server = http.createServer((req, res) => {
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Welcome to the homepage");
  } else if (req.url === "/about" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("About us page");
  } else if (req.url === "/users" && req.method === "POST") {
    // ...handle creating a user, parsing body manually, etc.
    res.writeHead(201, { "Content-Type": "text/plain" });
    res.end("User created");
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  }
});

server.listen(3000);
```

Ask students: *"Imagine an app with 50 routes. What happens to this file?"*

It becomes a giant, unreadable chain of `if/else` statements, and things like parsing request bodies, handling errors consistently, and organizing code cleanly all have to be built by hand.

> This is exactly the pain Express (Module 3) solves. We're not learning Express because "that's just what people use" — we're learning it because we just felt the problem it fixes with our own hands.

---

## Mini Project for Module 2: "Raw Node Mini Server"

**Task:** Using only `http` and `fs` (no Express yet), build a tiny server that:
1. Reads a `users.json` file (a small fake list of users)
2. Has a route `GET /users` that returns all users as JSON
3. Has a route `GET /` that returns a plain welcome message
4. Returns a 404 for any other route

```javascript
// users.json
[
  { "id": 1, "name": "Ada" },
  { "id": 2, "name": "Grace" }
]
```

```javascript
// server.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const server = http.createServer((req, res) => {
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Welcome to the Raw Node Server");
  } else if (req.url === "/users" && req.method === "GET") {
    const filePath = path.join(__dirname, "users.json");
    const data = fs.readFileSync(filePath, "utf-8");
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(data);
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  }
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
```

**Test it:**
```bash
node server.js
```
Then open `http://localhost:3000/users` in a browser — students should see the raw JSON data returned.

---

## Instructor Notes

- This module is intentionally a little uncomfortable — raw `http` routing is clunky on purpose, to build appreciation for Express next module. Don't over-polish it.
- If students ask "why not just start with Express?" — this is the honest answer: *"You could. But understanding what Express is doing for you underneath makes you a much stronger debugger later, when something breaks and the framework's magic isn't enough to fix it."*
- Keep the event loop explanation shallow here. It gets revisited naturally once students hit real async database calls in Module 4 — that's a better time to go one level deeper if needed.
