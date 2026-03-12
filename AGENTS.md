# AGENTS.md

This file provides guidance for AI coding agents operating in this repository.

## Project Overview

A simple CRUD task manager built with **Next.js 15 App Router**, **Prisma ORM 7** (SQLite), **React 19**, and **TailwindCSS 3**. The entire codebase is **plain JavaScript** (not TypeScript). It uses `.jsx` and `.js` files with `jsconfig.json` for path aliases.

## Build / Lint / Test Commands

```bash
npm run dev        # Start development server (next dev)
npm run build      # Production build (next build)
npm run start      # Start production server (next start)
npm run lint       # Run ESLint via Next.js (next lint)
```

### Prisma Commands

```bash
npx prisma migrate dev       # Run migrations in development
npx prisma migrate deploy    # Apply migrations in production
npx prisma generate          # Regenerate Prisma client after schema changes
npx prisma studio            # Open Prisma database GUI
```

### Testing

There is **no test framework** installed. No jest, vitest, playwright, or cypress. No test scripts exist in `package.json`. If you need to add tests, choose a framework and configure it from scratch.

### Environment Setup

The project requires a `DATABASE_URL` environment variable for Prisma (SQLite). Create a `.env` file at the project root:

```
DATABASE_URL="file:./dev.db"
```

## Project Structure

```
prisma.config.ts                # Prisma 7 config (datasource URL, schema path)
prisma/
├── schema.prisma               # Database schema (single Task model)
└── migrations/                 # Migration history
src/
├── app/                        # Next.js App Router (pages + API routes)
│   ├── layout.jsx              # Root layout (Server Component)
│   ├── page.jsx                # Home page - lists tasks (Server Component)
│   ├── not-found.jsx           # Custom 404 page
│   ├── globals.css             # Global styles (Tailwind)
│   ├── about/page.jsx          # About page (Server Component)
│   ├── new/page.jsx            # Create/edit task form (Client Component)
│   ├── task/edit/[id]/page.jsx # Edit page (re-exports NewPage)
│   └── api/tasks/
│       ├── route.js            # GET all tasks, POST new task
│       └── [id]/route.js       # GET, PUT, DELETE single task
├── components/                 # Reusable React components
│   ├── Navbar.jsx
│   └── TaskCard.jsx
├── generated/prisma/           # Auto-generated Prisma Client (gitignored)
└── libs/                       # Utility modules (note: "libs" not "lib")
    └── prisma.js               # Prisma client singleton with adapter
```

## Code Style Guidelines

### Language and Framework

- **JavaScript only** — no TypeScript. Do not introduce `.ts` or `.tsx` files (exception: `prisma.config.ts` required by Prisma 7).
- **Next.js 15 App Router** — use `app/` directory conventions, not `pages/`.
- **React 19** — use hooks (`useState`, `useEffect`, `useRouter`, `use`).
- **TailwindCSS 3** for all styling — inline utility classes, no CSS modules or styled-components.

### File Naming

- **Page components:** `page.jsx` (App Router convention)
- **API routes:** `route.js` (App Router convention)
- **React components:** PascalCase with `.jsx` extension — `TaskCard.jsx`, `Navbar.jsx`
- **Utility/library files:** camelCase with `.js` extension — `prisma.js`
- **Route directories:** lowercase — `about/`, `new/`, `task/`, `api/`
- **Dynamic route segments:** bracket notation — `[id]/`

### Imports

- Use the **`@/*` path alias** for imports from `src/` (configured in `jsconfig.json`):
  ```js
  import { prisma } from "@/libs/prisma"
  import TaskCard from "@/components/TaskCard"
  ```
- Prisma Client is imported via relative path from the generated output:
  ```js
  import { PrismaClient } from '../generated/prisma/client'
  ```
- Use ES module imports exclusively (`import`/`export`, no `require`).
- Next.js imports: `next/server`, `next/font/google`, `next/link`, `next/navigation`.
- Exception: `next.config.js` uses `module.exports` (CommonJS, required by Next.js).

### Component Patterns

- Use **named function declarations** with `export default` at the bottom:
  ```js
  function MyComponent() {
    return <div>...</div>
  }
  export default MyComponent
  ```
- Page component names typically end with `Page` — `HomePage`, `NewPage`, `AboutPage`.
- Mark client-side interactive components with `'use client'` at the top of the file.
- Components without `'use client'` are Server Components by default.

### Async Params (Next.js 15 Breaking Change)

- **`params` is now a Promise** in Next.js 15. Always `await` it before accessing properties.
- In **route handlers** (API routes):
  ```js
  export async function GET(request, { params }) {
    const { id } = await params
  }
  ```
- In **client components**, use React 19's `use()` hook to resolve the Promise:
  ```js
  import { use } from 'react'
  function MyPage({ params }) {
    const resolvedParams = params ? use(params) : {}
  }
  ```

### API Routes

- Use Next.js App Router route handlers with named exports for HTTP methods:
  ```js
  import { NextResponse } from 'next/server'
  import { prisma } from '@/libs/prisma'

  export async function GET() {
    const tasks = await prisma.task.findMany()
    return NextResponse.json(tasks)
  }
  ```
- Return responses using `NextResponse.json()`.
- Access dynamic params via `await` on the second argument: `const { id } = await params`.
- Access request body with `await request.json()`.

### Formatting

- **No Prettier configured** — there is no enforced formatter.
- **Quote style:** Mixed (single and double quotes both appear). Single quotes are more common.
- **Semicolons:** Not used — the codebase omits semicolons.
- **Indentation:** 2 spaces.
- **No trailing commas** enforced.

### ESLint

- Configuration extends only `next/core-web-vitals` (in `.eslintrc.json`).
- ESLint 9 is installed; `next lint` still supports `.eslintrc.json` format.
- No custom rules are defined.
- Run with `npm run lint`.

### Naming Conventions

- **Components/functions:** PascalCase — `TaskCard`, `Navbar`, `HomePage`
- **Variables/functions:** camelCase — `loadTasks`, `newTask`, `onSubmit`
- **Constants:** camelCase (no UPPER_SNAKE_CASE constants in codebase)
- **CSS classes:** TailwindCSS utility classes only

### Error Handling

- Error handling in this codebase is minimal. The existing pattern in API routes:
  ```js
  try {
    const { id } = await params
    const result = await prisma.task.delete({ where: { id: Number(id) } })
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(error.message)
  }
  ```
- When adding new API routes, wrap database operations in try/catch and return appropriate HTTP status codes:
  ```js
  catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  ```
- Client-side fetch calls currently do not check `res.ok` — consider adding error handling when modifying fetch logic.

### Database (Prisma 7)

- Single model: `Task` with fields `id` (Int, autoincrement), `title` (String), `description` (String?), `createdAt` (DateTime).
- Schema file: `prisma/schema.prisma` — uses `prisma-client` generator with output to `src/generated/prisma`.
- Config file: `prisma.config.ts` — defines datasource URL (loaded from `DATABASE_URL` env var via dotenv).
- Prisma client singleton exported from `src/libs/prisma.js`, using `PrismaBetterSqlite3` adapter and `globalThis` caching pattern.
- Always run `npx prisma generate` after modifying `schema.prisma`.
- Always create a migration with `npx prisma migrate dev --name <description>` after schema changes.

### UI / Styling

- Dark theme: `bg-gray-950` background, white text.
- TailwindCSS config includes the default content paths for `src/`.
- UI text is a mix of English and Spanish — maintain consistency with existing language for each section.

### Key Gotchas

- The Prisma client uses `globalThis` caching to prevent multiple instances during hot reload.
- The edit page (`src/app/task/edit/[id]/page.jsx`) re-exports `NewPage` — the form handles both create and edit modes via `params`.
- Dynamic route params (like `id`) must be `await`ed before use and converted to numbers with `Number(id)` for Prisma integer fields.
- The `.env` file is gitignored. The project needs `DATABASE_URL` set to function.
- The `src/generated/prisma/` directory is gitignored — run `npx prisma generate` after cloning.
