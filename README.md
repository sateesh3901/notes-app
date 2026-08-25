# Notes App

A small full-stack notes application built with TanStack Start, React, Drizzle ORM, PostgreSQL/Neon, Zod, and nanoid.

## Features

- Create, read, update, and delete notes
- Server-side Zod validation
- SQL-side search across title and body using PostgreSQL `ILIKE`
- Tag filtering for `PERSONAL`, `WORK`, and `IDEA`
- Search and tag state persisted in the URL
- No full-page reloads after CRUD mutations
- Responsive UI with loading, empty, and error states
- 18 seed notes
- PostgreSQL connection kept on the server
- SSR disabled for the notes route

## Requirements

- Node.js 22+
- PostgreSQL database (Neon works well)

## Setup

```bash
npm install
```

Create `.env` locally:

```env
DATABASE_URL=your-postgresql-connection-string
```

Run the Drizzle migration:

```bash
npm run db:migrate
```

Seed the database once:

```bash
npm run seed
```

Start development:

```bash
npm run dev
```

## Useful commands

```bash
npm run dev
npm run build
npm run db:generate
npm run db:migrate
npm run seed
```

`.env` is ignored by Git. Commit `.env.example`, never the real database URL.
