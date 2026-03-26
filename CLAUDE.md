# CLAUDE.md

we are bulding app as decsribed in SPEC.md.read file for general architecture tasks,double check for database structure,tech stack.
keep replies short conscide dont give long codes snippets,other unncessary stuff

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

whenever working with third party libraries or similar you must look up official documentation for up yo date documentation.use DocsExplorer as subagent for documentation lookup.

## Commands

```bash
bun dev          # Start dev server (http://localhost:3000)
bun run build    # Production build
bun run start    # Start production server
bun run lint     # Run ESLint
```

Use `bun` for all package management — not npm/yarn/pnpm.

## What is being built

A note-taking web app. The full specification is in `SPEC.md`. The project is a **fresh scaffold** — application code has not been written yet. Only the Next.js boilerplate exists in `app/`.

## Architecture

- **Runtime:** Bun (not Node)
- **Framework:** Next.js 16 App Router with TypeScript (strict mode)
- **Styling:** TailwindCSS v4 (configured via PostCSS, not `tailwind.config.ts`)
- **Database:** SQLite via Bun's built-in `bun:sqlite` — raw SQL only, no ORM
- **Auth:** better-auth library (not yet installed)
- **Path alias:** `@/*` maps to the project root

### Planned directory structure (per SPEC.md)

```
app/
  (auth)/login/        # Login page
  (auth)/register/     # Register page
  api/notes/           # CRUD route handlers
  api/notes/[id]/
  api/notes/[id]/share/
  api/public-notes/[slug]/
  dashboard/           # Authenticated notes list
  notes/[id]/          # Note editor
  p/[slug]/            # Public read-only note view
lib/
  db.ts                # Bun SQLite singleton + query helpers
  notes.ts             # Note repository functions (raw SQL)
  auth.ts              # better-auth config + session helpers
components/
  NoteList.tsx
  NoteEditor.tsx       # TipTap rich text editor (client component)
  ShareToggle.tsx
  DeleteNoteButton.tsx
  PublicNoteViewer.tsx
data/
  app.db               # SQLite database file (gitignored)
scripts/
  init-db.ts           # DB schema initialization
```

### Key implementation details

- **DB column naming:** better-auth core tables use camelCase columns (`userId`, `createdAt`); the app `notes` table uses snake_case (`user_id`, `created_at`)
- **TipTap content** is stored as `JSON.stringify(editor.getJSON())` and loaded back with `JSON.parse`
- **Public slugs** are generated with `nanoid()` (16+ chars); sharing toggle sets/clears `public_slug` and `is_public`
- **Auth guard pattern:** server components redirect unauthenticated users; API routes return 401
- All note queries must include `WHERE user_id = ?` to scope to the authenticated user
- `"use client"` is required on the TipTap editor component and any component using browser APIs
