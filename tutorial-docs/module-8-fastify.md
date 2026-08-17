# Module 8 — Moving to Fastify
### Lessons: A Second Framework, and Why Performance/Schema-First Design Matters

---

## Why This Module Exists

Students have built deep muscle memory in Express. This module deliberately unsettles that comfort a little — showing a second, respected framework that solves some of the same problems differently, so students learn to evaluate tools instead of treating "the framework I learned first" as the only way backend code can look.

> Teaching framing: "This module isn't about replacing Express — plenty of real jobs use it, and you're good at it now. It's about proving to yourself that the *concepts* (routes, middleware, request/response) transfer to a new tool, so the next framework you ever have to learn on a job feels like this, not like starting over."

---

## Lesson 8.1 — Why Fastify Exists

### The Pitch, Honestly

Fastify was built to address a few specific gaps in Express:

1. **Speed** — Fastify's routing and JSON serialization are significantly faster under high load, largely because of how it handles schema-based serialization (more on this shortly)
2. **Built-in schema validation** — instead of adding Zod as a separate layer (Module 5), Fastify treats JSON Schema as a first-class citizen
3. **Native async/await support** — Express was built before async/await existed in JS and bolts it on; Fastify was designed around it from day one
4. **Enforced plugin encapsulation** — large Express apps can develop tangled global state; Fastify's plugin system makes isolation the default, not something you have to enforce by discipline

### Real-life analogy: A kitchen with labeled stations vs. one shared counter

> "Express is like one big shared kitchen counter — powerful and flexible, but it's on you to keep it organized as more cooks join. Fastify is more like a kitchen with dedicated, walled-off stations — each plugin gets its own space by default, and has to explicitly ask permission to share tools with another station. Neither kitchen is 'wrong' — but Fastify's structure scales more predictably as a team grows."

**Real-life scenario:** A high-traffic API (e.g. handling thousands of requests per second, like a payments or ticketing system at peak times) is exactly where Fastify's performance and validation-driven speed advantages start to matter in practice — not so much for a small side project, but very much for production systems at scale.

---

## Lesson 8.2 — Setup & Mapping What You Already Know

```bash
mkdir notes-api-fastify
cd notes-api-fastify
npm init -y
npm install fastify
```

```javascript
// index.js
const fastify = require("fastify")({ logger: true });

fastify.get("/", async (request, reply) => {
  return { message: "Welcome to the Notes API (Fastify edition)" };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

### Direct Translation Table (Put This on Screen First)

| Concept | Express | Fastify |
|---|---|---|
| Create app | `const app = express()` | `const fastify = require("fastify")()` |
| Define a route | `app.get("/", (req, res) => {...})` | `fastify.get("/", async (request, reply) => {...})` |
| Send a response | `res.send(data)` / `res.json(data)` | `return data` (Fastify auto-serializes) — or `reply.send(data)` |
| Set status code | `res.status(201).json(data)` | `reply.code(201).send(data)` |
| Route params | `req.params.id` | `request.params.id` |
| Query params | `req.query.search` | `request.query.search` |
| Request body | `req.body` | `request.body` |
| Start server | `app.listen(3000, cb)` | `await fastify.listen({ port: 3000 })` |
| Middleware | `app.use(fn)` | Hooks (next lesson) |

> **Teaching tip:** Have students literally rewrite one route from their Module 3 Express project into Fastify syntax side by side, using only this table — no new explanation needed yet. It builds confidence immediately that this isn't "learning backend again from scratch."

### The Big Syntax Difference to Call Out

```javascript
// Express — you manually send the response
app.get("/notes", async (req, res) => {
  const notes = await Note.find();
  res.json(notes);
});

// Fastify — you just RETURN the data, Fastify handles sending it
fastify.get("/notes", async (request, reply) => {
  const notes = await Note.find();
  return notes;
});
```

> Explain why: Fastify was designed around `async/await` from the start, so a route handler is expected to simply `return` its result, the same way any other async function would. This isn't just cosmetic — it's a direct expression of Fastify's "async-native" design philosophy from Lesson 8.1.

---

## Lesson 8.3 — Hooks vs Middleware

### Express's `app.use()` Becomes Fastify's Hooks

```javascript
// Express middleware (recap)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
```

```javascript
// Fastify equivalent — a hook
fastify.addHook("onRequest", async (request, reply) => {
  console.log(`${request.method} ${request.url}`);
  // no next() needed — Fastify uses async/await instead of a callback
});
```

### Common Fastify Hooks

| Hook | Runs when |
|---|---|
| `onRequest` | As soon as a request arrives |
| `preHandler` | Right before the route handler runs (common spot for auth checks) |
| `onSend` | Just before the response is sent |
| `onResponse` | After the response has been sent |

### Rebuilding the Auth Middleware as a Fastify Hook

```javascript
// plugins/auth.js
const jwt = require("jsonwebtoken");

async function protect(request, reply) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return reply.code(401).send({ success: false, message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    request.user = decoded;
  } catch (error) {
    return reply.code(401).send({ success: false, message: "Invalid or expired token" });
  }
}

module.exports = protect;
```

```javascript
// Applying it as a preHandler on a specific route
const protect = require("../plugins/auth");

fastify.get("/notes", { preHandler: protect }, async (request, reply) => {
  const notes = await Note.find({ user: request.user.id });
  return notes;
});
```

> **Point out the philosophical difference:** In Express, middleware is applied broadly with `app.use()` and route-specific protection requires remembering to add it to each route individually. In Fastify, `preHandler` is passed directly into the route's options object — the protection is visually attached to the exact route it protects, which some teams find easier to audit at a glance.

---

## Lesson 8.4 — Schema-Based Validation & Serialization

This is Fastify's headline feature — spend real time here.

### Defining a Schema

```javascript
const createNoteSchema = {
  body: {
    type: "object",
    required: ["title", "content"],
    properties: {
      title: { type: "string", minLength: 1, maxLength: 100 },
      content: { type: "string", minLength: 1 },
    },
  },
  response: {
    201: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        data: {
          type: "object",
          properties: {
            id: { type: "number" },
            title: { type: "string" },
            content: { type: "string" },
          },
        },
      },
    },
  },
};
```

```javascript
fastify.post("/notes", { schema: createNoteSchema, preHandler: protect }, async (request, reply) => {
  const { title, content } = request.body;
  const note = await prisma.note.create({
    data: { title, content, userId: request.user.id },
  });
  reply.code(201);
  return { success: true, data: note };
});
```

### Why This Is a Bigger Deal Than It Looks

> Explain both halves of what's happening here:
>
> 1. **Input validation** — invalid request bodies are rejected automatically, before your handler code even runs (similar benefit to the Zod middleware from Module 5, but built into the framework itself)
> 2. **Response serialization** — the `response` schema tells Fastify *exactly* what shape the output will be, which lets it skip a lot of the generic JSON.stringify work Node normally has to do, and serialize much faster. This response-schema-driven serialization is a big part of why Fastify benchmarks faster than Express in real-world load tests.

**Real-life scenario:** An endpoint accidentally leaking a sensitive field (e.g. a user's password hash) because a developer forgot to exclude it in the response — with a Fastify response schema defined, only the fields explicitly listed in the schema are ever serialized into the output, even if the JavaScript object being returned accidentally contains more. This is a genuine, practical security benefit worth naming.

---

## Lesson 8.5 — Plugins & Encapsulation

### Registering a Plugin

```javascript
// plugins/notes.routes.js
async function notesRoutes(fastify, options) {
  fastify.get("/", { preHandler: protect }, async (request, reply) => {
    const notes = await prisma.note.findMany({ where: { userId: request.user.id } });
    return { success: true, data: notes };
  });

  fastify.post("/", { schema: createNoteSchema, preHandler: protect }, async (request, reply) => {
    const note = await prisma.note.create({ data: { ...request.body, userId: request.user.id } });
    reply.code(201);
    return { success: true, data: note };
  });
}

module.exports = notesRoutes;
```

```javascript
// index.js
fastify.register(require("./plugins/notes.routes"), { prefix: "/api/v1/notes" });
```

### The Encapsulation Concept

> "Anything you decorate, register, or set up *inside* a plugin (e.g. `fastify.decorate("db", prisma)` inside `notesRoutes`) is only available inside that plugin and its children, by default — it doesn't leak out into the rest of the app. This is deliberate: it stops large apps from turning into a tangle of global state that any file can quietly depend on, which is a real problem that happens naturally in large, long-lived Express codebases."

**Real-life scenario:** A large team where one engineer accidentally relies on a piece of global middleware state set up by a completely different team's route file — a subtle, hard-to-trace bug in Express. Fastify's encapsulation model makes this class of bug structurally harder to create in the first place.

---

## Module 8 Project: Port the Notes API to Fastify

**Requirements checklist:**
- [ ] Fastify project set up, connected to the same Postgres database (via Prisma) from Module 7
- [ ] At least `GET /notes`, `POST /notes`, and `GET /notes/:id` ported over
- [ ] Auth `protect` function rebuilt as a Fastify `preHandler`
- [ ] `POST /notes` uses a Fastify JSON schema for both body validation and response serialization
- [ ] Routes organized using a plugin (`fastify.register`), not all crammed into `index.js`
- [ ] **Stretch goal:** Port the full CRUD set, plus the pagination/filtering query params from Module 5

**Reflection exercise to close the module:** Ask students to write 2–3 sentences comparing their experience building the same feature in Express vs Fastify — which felt more natural, and why? This isn't graded on "getting the right answer" — there isn't one — it's about building the habit of evaluating tools deliberately instead of defaulting to whatever was learned first.

---

## Instructor Notes

- This module works best when kept short and comparison-driven — the goal is *transfer*, not depth. Resist the urge to teach every Fastify feature; stick to the direct mappings from Express.
- If a student asks "so should I just always use Fastify now?" — an honest answer: Express still has the largest ecosystem, the most tutorials, and is still extremely common in real jobs; Fastify shines particularly at scale or when schema-first design is a priority. Knowing both makes them more hireable and more adaptable than knowing only one.
- Common friction point: forgetting that Fastify route handlers `return` data instead of calling `res.send()` — if a student's route hangs or returns nothing, this is almost always the first thing to check.
