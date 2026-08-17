# Module 1 — JavaScript Refresher for Backend
### Lessons: The JS Concepts Backend Development Leans On Hardest

---

## Why This Module Exists

Most students coming into backend already know *some* JavaScript (especially if they've touched React). But frontend JS and backend JS lean on different muscles:

- Frontend leans on: DOM manipulation, events, rendering
- Backend leans on: **data shaping, control flow, and heavily — asynchronous code**

This module doesn't re-teach JS from scratch. It sharpens exactly the parts that matter for what's coming: talking to databases, calling APIs, and handling requests — all of which are asynchronous by nature.

---

## Lesson 1.1 — Variables, Functions & Objects (Speed Refresher)

Keep this lesson brisk — it's a refresher, not new material. Use one running example throughout.

### Variables

```javascript
const name = "Ada";       // use const by default — value won't be reassigned
let age = 25;              // use let only when the value will change
age = 26;                  // ✅ works

// const name2 = "Grace"; name2 = "Hopper"; ❌ error — can't reassign a const
```

> **Rule of thumb for students:** Start every variable as `const`. Only switch to `let` if you get an error telling you that you're reassigning it.

### Functions (regular vs arrow)

```javascript
// Regular function
function greet(user) {
  return `Hello, ${user}!`;
}

// Arrow function (shorter, common in backend code)
const greet2 = (user) => {
  return `Hello, ${user}!`;
};

// Arrow function, implicit return (no curly braces needed for one-liners)
const greet3 = (user) => `Hello, ${user}!`;
```

**Real scenario:** In an Express route, you'll write dozens of small arrow functions like this — handling what happens when a specific request comes in. Getting this syntax automatic now saves confusion later.

### Objects & Arrays

```javascript
const user = {
  name: "Ada",
  age: 25,
  isAdmin: false,
};

const users = [
  { name: "Ada", age: 25 },
  { name: "Grace", age: 30 },
];
```

> This is the shape almost all backend data takes — a single "thing" is an object, a list of "things" is an array of objects. This is exactly what a database returns.

### Destructuring & Spread (used constantly in backend code)

```javascript
// Destructuring — pull values out of an object directly
const { name, age } = user;
console.log(name); // "Ada"

// Spread — copy/merge objects (very common when updating data)
const updatedUser = { ...user, age: 26 };
console.log(updatedUser); // { name: "Ada", age: 26, isAdmin: false }
```

**Real scenario:** When a user updates their profile, you'll often do exactly this — spread the old data, override just the changed field.

---

## Lesson 1.2 — Asynchronous JavaScript (The Big One)

### Why This Matters More Than Anything Else in This Module

Here's the mental model to give students before any code:

> "In the frontend, most things happen instantly — a click, a render. In the backend, almost nothing is instant. Reading from a database takes time. Calling another API takes time. Backend code spends its life **waiting** — and JavaScript's async tools exist to handle that waiting without freezing everything else."

### Real-life analogy: Ordering coffee

- **Synchronous** = You order coffee and stand at the counter doing nothing until it's ready. No one else can be served.
- **Asynchronous** = You order coffee, get given a buzzer, and go sit down. When it's ready, the buzzer goes off. Meanwhile, the barista served other customers.

Backend servers work like the buzzer system — while waiting on a database, the server can handle *other* requests.

### The Evolution: Callbacks → Promises → async/await

**1. Callbacks (the old way — show briefly, don't dwell)**

```javascript
function getUser(id, callback) {
  setTimeout(() => {
    callback({ id, name: "Ada" });
  }, 1000);
}

getUser(1, (user) => {
  console.log(user); // logs after 1 second
});
```

> Mention this exists mainly so students recognize it when they see old code — but don't spend time practicing it.

**2. Promises (the improvement)**

```javascript
function getUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id) {
        resolve({ id, name: "Ada" });
      } else {
        reject("No id provided");
      }
    }, 1000);
  });
}

getUser(1)
  .then((user) => console.log(user))
  .catch((error) => console.log(error));
```

**3. async/await (what we'll actually use — this is the standard in modern backend code)**

```javascript
async function main() {
  try {
    const user = await getUser(1);
    console.log(user);
  } catch (error) {
    console.log(error);
  }
}

main();
```

> **Teach this rule and repeat it often:** `await` can only be used inside a function marked `async`. And always wrap `await` calls in `try/catch` — this is *exactly* how you'll handle database calls and API calls for the rest of the course.

### Hands-On Example: Fetching Real Data

This is the mini task — build it together, live:

```javascript
// script.js
async function getJoke() {
  try {
    const response = await fetch("https://official-joke-api.appspot.com/random_joke");
    const data = await response.json();
    console.log(`${data.setup}\n${data.punchline}`);
  } catch (error) {
    console.log("Something went wrong:", error.message);
  }
}

getJoke();
```

Run it:
```bash
node script.js
```

> **Teaching tip:** Deliberately break the URL (typo it) and run it again so students *see* the catch block fire. Backend developers spend a lot of time in error paths — normalize that early.

### Common Beginner Mistake to Call Out

```javascript
// ❌ Forgetting to await — this logs a Promise object, not the data
async function getUserWrong() {
  const user = getUser(1); // missing await!
  console.log(user); // Promise { <pending> }
}

// ✅ Correct
async function getUserRight() {
  const user = await getUser(1);
  console.log(user); // { id: 1, name: "Ada" }
}
```

---

## Lesson 1.3 — Modules: Organizing Code Across Files

Backend projects are never one file — they're split into routes, controllers, models, etc. Modules are how files talk to each other.

### CommonJS (what Node uses by default)

```javascript
// math.js
function add(a, b) {
  return a + b;
}

module.exports = { add };
```

```javascript
// app.js
const { add } = require("./math");
console.log(add(2, 3)); // 5
```

### ES Modules (modern syntax — used if project is configured for it)

```javascript
// math.js
export function add(a, b) {
  return a + b;
}
```

```javascript
// app.js
import { add } from "./math.js";
console.log(add(2, 3)); // 5
```

> **Tell students clearly:** "We'll use CommonJS (`require`) for most of this course since it's still the default and most tutorials/packages assume it — but you'll see ESM `import` syntax out in the wild too, especially in newer projects. Same idea, different syntax."

---

## Mini Project for Module 1: "Async User Fetcher"

Give this as the module's hands-on project — it touches everything covered.

**Task:** Build a script that:
1. Has a function `getUserById(id)` that simulates a database call using a `Promise` + `setTimeout` (return fake user data, or reject if `id` doesn't exist in a small fake array)
2. Has an `async` function that calls `getUserById`, handles both success and error with `try/catch`
3. Splits the fake data and the fetching function into two separate files using `require`/`module.exports`

```javascript
// users.js
const fakeUsers = [
  { id: 1, name: "Ada" },
  { id: 2, name: "Grace" },
];

function getUserById(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = fakeUsers.find((u) => u.id === id);
      if (user) {
        resolve(user);
      } else {
        reject(`No user found with id ${id}`);
      }
    }, 500);
  });
}

module.exports = { getUserById };
```

```javascript
// app.js
const { getUserById } = require("./users");

async function main() {
  try {
    const user = await getUserById(1);
    console.log("Found:", user);

    const missing = await getUserById(99);
    console.log("Found:", missing);
  } catch (error) {
    console.log("Error:", error);
  }
}

main();
```

**Expected output:**
```
Found: { id: 1, name: 'Ada' }
Error: No user found with id 99
```

> Notice: the second `console.log("Found:", missing)` never runs — because the rejected promise threw, and `catch` caught it. This is an important, slightly subtle behavior worth pausing on: **one failed await inside a try block skips the rest of the try block and jumps straight to catch.**

---

## Instructor Notes

- Spend roughly 70% of this module's time on async/await — it's the single most important concept for everything that follows (databases, APIs, Express routes are *all* async).
- If a student is shaky on plain JS functions/objects, don't hold up the class — point them to a quick refresher resource and keep moving; this module assumes basic JS familiarity.
- **Real-life framing that lands well:** "Every single Express route handler you write for the rest of this course will be `async`. Every single database call will use `await`. If this lesson clicks, the rest of the course gets much easier."
