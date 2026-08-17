# Module 0 — Orientation
### Lesson: What Is Backend Development, Really?

---

## 1. Start With a Story Your Students Already Know

Before any code, set the scene with something everyone has done: **ordering food on an app like Uber Eats or Jumia Food.**

Walk through it out loud:

1. You open the app (this is the **frontend** — what you see and tap)
2. You tap "Order" → the app needs to check: is this restaurant open? Is the item in stock? What's the price with delivery fee?
3. Somewhere, far from your phone, a **server** receives your order, checks a **database** for the restaurant's menu and your saved address, calculates the total, saves the order, and tells a rider
4. Your phone gets a message: "Order confirmed"

**That entire invisible part — steps 3 and 4 — is the backend.**

> 🎯 Teaching tip: Ask students "What do you think happens between tapping 'Order' and seeing 'Confirmed'?" before you explain it. Let them guess first — it primes curiosity.

---

## 2. The Client–Server Relationship (Simple Terms)

Think of it like a **restaurant**:

| Restaurant | Software |
|---|---|
| You, the customer | **Client** (browser, mobile app) |
| The waiter | **API** (the messenger) |
| The kitchen | **Backend server** |
| The recipe book / fridge | **Database** |

- You (the client) never walk into the kitchen yourself.
- You tell the waiter (API) what you want.
- The waiter goes to the kitchen (server), which checks the fridge (database), cooks (business logic), and hands the food back to the waiter.
- The waiter brings it to you.

**This is exactly what happens every time you use an app.**

### The technical version of the same picture

```
[ Client/Frontend ]  --request-->  [ Backend Server ]  --query-->  [ Database ]
     (Browser,                        (Node.js,                     (MongoDB,
      React app,                       Express,                      PostgreSQL)
      mobile app)                      Fastify)
                     <--response--                     <--data--
```

A **request** goes out (e.g. "give me this user's profile"), and a **response** comes back (e.g. the profile data, or an error like "not found").

---

## 3. What Does a Backend Actually *Do*? (Break It Into 4 Jobs)

Give students these four buckets — almost everything backend developers do falls into one of these:

1. **Handle requests** — listen for things clients ask for (e.g. "get me all products", "log this user in")
2. **Talk to databases** — store, retrieve, update, delete data safely
3. **Run business logic** — the *rules* of the app (e.g. "you can't withdraw more money than your balance", "only admins can delete a post")
4. **Handle security & auth** — make sure the right people can access the right things, and passwords/data aren't exposed

### Real-life scenario: A banking app

Ask: *"If you build the backend for a banking app, what could go wrong if you get each of these 4 jobs wrong?"*

- Handle requests wrong → the app crashes or is painfully slow
- Talk to database wrong → a user's balance gets corrupted or lost
- Business logic wrong → someone withdraws money they don't have
- Security wrong → someone else can see or steal your money

This makes the stakes of backend work click immediately — it's not just "makes the app work," it's "makes the app *trustworthy*."

---

## 4. Backend vs Frontend vs Full-Stack

| Role | Focus | Example daily tasks |
|---|---|---|
| **Frontend** | What the user sees & interacts with | Building UI in React, styling, handling clicks |
| **Backend** | What happens behind the scenes | Building APIs, managing databases, auth, business logic |
| **Full-stack** | Both | Building the whole app, frontend talking to your own backend |

> Since your students may already know React: frame it as — *"You already know how to build the waiter's counter (the UI). Now we're going into the kitchen."*

---

## 5. Where Each Piece of Our Stack Fits

Since this course builds toward a specific stack, show the full map early so nothing feels random later:

```
              ┌─────────────────────────────┐
              │        Your Backend          │
              │                              │
Client  <-->  │  Express / Fastify (server)  │  <-->  MongoDB / PostgreSQL
              │  - Routes                    │        (Database)
              │  - Middleware                │
              │  - Auth logic                │
              └─────────────────────────────┘
                          │
                          ▼
                 n8n (automation layer)
           e.g. "when a new user signs up,
             send them a welcome email"
```

- **Node.js** — the engine that runs our backend JavaScript
- **Express / Fastify** — frameworks that make building APIs faster and more organized
- **MongoDB / PostgreSQL** — where data actually lives
- **n8n** — automation that connects your backend to other tools/services without writing everything by hand

---

## 6. Setup — Get Every Student's Machine Ready

Walk through each install one at a time. Don't rush this — a broken setup on day 1 kills momentum.

### Step 1: Install Node.js
- Go to [nodejs.org](https://nodejs.org)
- Install the **LTS** version (not "Current") — LTS is more stable for learning
- Verify in terminal:
```bash
node -v
npm -v
```
You should see version numbers, e.g. `v20.11.0` and `10.2.4`.

### Step 2: Install a code editor
- **VS Code** ([code.visualstudio.com](https://code.visualstudio.com)) — free, industry standard
- Recommend these extensions: *Prettier*, *ESLint*, *Thunder Client*

### Step 3: Install a terminal-based tool for testing APIs
- **Thunder Client** (VS Code extension, beginner-friendly) or **Postman** (standalone app)
- This is how we'll "talk to" our backend without needing a frontend yet

### Step 4: Install Git
- [git-scm.com](https://git-scm.com)
- Verify:
```bash
git --version
```

---

## 7. Mini Task (Hands-On, End of Lesson)

Give students this exact checklist to complete and screenshot/share:

```bash
# 1. Confirm Node is installed
node -v

# 2. Confirm npm is installed
npm -v

# 3. Confirm Git is installed
git --version

# 4. Create a project folder and initialize it
mkdir my-backend-journey
cd my-backend-journey
npm init -y
```

**Success criteria:** Running `npm init -y` should create a `package.json` file. Ask students to open it in VS Code and describe in their own words what they think it's for (don't explain yet — this primes Module 2).

---

## 8. Quick Recap (Say This Out Loud to Close the Lesson)

> "Today we learned that every app you use has an invisible half — the backend — that handles requests, talks to a database, enforces rules, and keeps things secure. We mapped that to a real example (food delivery), and got our machines ready to start building. Next lesson, we go back to JavaScript basics — but specifically the parts backend development leans on hardest: **asynchronous code**."

---

## Instructor Notes

- **Common beginner confusion:** Students often think "backend = database." Reinforce that the backend is the *logic layer* — the database is just where data is stored.
- **Pacing:** This lesson has almost no code — that's intentional. Resist the urge to show a server example yet; Module 2 is where they get their hands dirty. Module 0 should build *mental models*, not code fluency.
- **For video format:** The restaurant analogy (Section 2) works well as an animated diagram — consider visualizing it if recording for YouTube.
