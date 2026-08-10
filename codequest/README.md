# CodeQuest

A Duolingo-style app for learning to code — **NestJS API backend + PostgreSQL** + a **Next.js/Tailwind
frontend** with a responsive desktop (3-column, sidebar + right panel) and mobile (top bar + bottom nav)
layout.

```
codequest/
├── docker-compose.yml   One-command Postgres for local dev
├── backend/     NestJS API — lessons, progress (XP/streak/hearts), leaderboard, profile, daily quests
└── frontend/    Next.js app — Learn / Practice / Leaderboard / Quests / Profile pages
```

## Features

- **Real accounts** — register/login/logout with hashed passwords (bcrypt) and JWTs; every API route except
  `/auth/register` and `/auth/login` requires a valid token
- **8 courses** (HTML, CSS, JavaScript, React, Next.js, PHP, Python, SQL), 3 lessons each, mixed question
  types (multiple choice, fill-in-the-blank, write-the-code)
- **Server-side answer grading** — the frontend never sees correct answers; the API grades and returns
  feedback + hints
- **XP, streak & hearts** tracked and persisted per user in PostgreSQL
- **Lesson unlocking** — finishing a lesson unlocks the next one, server-enforced
- **Leaderboard** — ranks you (by your real name) against a set of other learners by XP
- **Profile page** — name/email, stats, per-course progress bars, unlockable achievements, reset-progress,
  log out
- **Daily quests** — XP/lesson/no-mistake goals with live progress bars
- **Practice page** — replay any unlocked or completed lesson
- **Fully responsive**: mobile gets the original top-bar + bottom-nav app shell; laptop/desktop (`lg:`/`xl:`)
  gets a 3-column layout — left nav sidebar, center lesson path, right panel with streak/quests/leaderboard
  widgets, Duolingo-style
- Every nav item, lesson node, and card is a real clickable link/button — nothing is a placeholder

## Running it locally

You need [Node.js](https://nodejs.org) 18+ and a PostgreSQL database. Three terminals total.

### 1. PostgreSQL

Easiest option — Docker:

```bash
docker compose up -d
```

This starts Postgres on `localhost:5432` with user/password `postgres` / `postgres` and a `codequest`
database already created (matches `backend/.env.example`).

No Docker? Install PostgreSQL locally instead and create a database:

```sql
CREATE DATABASE codequest;
```

Then set `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` in `backend/.env` to match your
install.

### 2. Backend (NestJS API)

```bash
cd backend
npm install
copy .env.example .env      # Windows PowerShell — use `cp` on macOS/Linux
npm run start:dev
```

On first boot, TypeORM auto-creates the `user_progress` table (`synchronize: true` — fine for a demo, swap
for real migrations before shipping to production). Runs on **http://localhost:3001/api**.

### 3. Frontend (Next.js)

```bash
cd frontend
npm install
copy .env.local.example .env.local   # Windows PowerShell — use `cp` on macOS/Linux
npm run dev
```

Runs on **http://localhost:3000**. Resize the window (or open dev tools' responsive mode) to see the
mobile bottom-nav layout switch to the desktop sidebar + right-panel layout around the `lg`/`xl` breakpoints.

First time visiting, you'll land on **http://localhost:3000/login** — click "Create an account" to register,
then you're straight into the app.

## How progress is tracked

There's now real accounts: register with name/email/password (hashed with bcrypt), or log in to get back a
JWT. The frontend stores the token in `localStorage` (`cq_token`) and sends it as `Authorization: Bearer
<token>` on every API call. The backend validates the token (Passport JWT strategy) and looks up your row in
the Postgres `user_progress` table via TypeORM
(`backend/src/progress/entities/user-progress.entity.ts`) — XP, streak, hearts, and per-lesson unlock state
all persist across backend restarts, tied to your actual account.

Logging out clears the token client-side (there's also a `POST /auth/logout` the frontend calls for a clean
contract, but since JWTs are stateless there's nothing to invalidate server-side without adding a token
blacklist — deleting the client's copy is what actually ends the session). Tokens expire after
`JWT_EXPIRES_IN` (7 days by default).

## API overview

| Method | Route                                       | Auth? | Purpose                          |
| ------ | -------------------------------------------- | ----- | --------------------------------- |
| POST   | `/api/auth/register`                         | No    | Create an account, returns a JWT  |
| POST   | `/api/auth/login`                            | No    | Log in, returns a JWT             |
| POST   | `/api/auth/logout`                           | Yes   | No-op server-side (stateless JWT) |
| GET    | `/api/auth/me`                               | Yes   | Current user's profile            |
| GET    | `/api/modules`                               | Yes   | Courses + lessons with unlock state |
| GET    | `/api/lessons/:lessonId`                     | Yes   | Questions for a lesson (answers stripped) |
| POST   | `/api/lessons/:lessonId/check/:questionIndex`| Yes   | Grade an answer                   |
| GET    | `/api/progress`                              | Yes   | XP, streak, hearts, lesson status |
| POST   | `/api/progress/complete-lesson`              | Yes   | Mark a lesson done, award XP, unlock next |
| POST   | `/api/progress/lose-heart`                   | Yes   | Decrement hearts                  |
| POST   | `/api/progress/reset`                        | Yes   | Wipe progress for the current user |
| GET    | `/api/leaderboard`                           | Yes   | Ranked XP list                    |
| GET    | `/api/profile`                               | Yes   | Stats + achievements              |
| GET    | `/api/quests`                                | Yes   | Today's quests                    |
