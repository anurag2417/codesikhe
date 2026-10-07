# CodeSikhe

Learn Python and Ruby in the browser. Roadmaps, courses, in-browser execution, timed
skill tests, and completion certificates.

- Free for all users at launch.
- Execution runs entirely in the browser (Pyodide for Python, ruby.wasm for Ruby).
- Full plan: [`docs/PLAN.md`](docs/PLAN.md).

## Stack

Vite + React + TypeScript + Tailwind + shadcn/ui · Node + Express + Prisma · PostgreSQL
(Neon dev/test, Render Postgres prod) · Firebase Auth · Groq (server-only) · Sentry.

## Prerequisites

- Node 20.11+
- pnpm 9+ (via Corepack: `corepack enable && corepack prepare pnpm@latest --activate`)
- Git

## First-time setup

```powershell
pnpm install
Copy-Item .env.example .env
# fill in .env with your Firebase, Neon, and (optionally) Groq keys
pnpm check:env
pnpm db:generate
