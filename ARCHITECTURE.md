# Architecture Note

## Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | Next.js 14 (App Router) + React | Single repo, API routes included, deploys trivially to Vercel |
| Editor | TipTap | Headless, composable, TypeScript-native. Faster to style than Quill or CKEditor |
| Backend | Next.js API routes | No separate server needed; reduces ops surface for a 4-hour build |
| Database | Supabase (Postgres) | Free tier, instant REST + realtime, no migration tooling needed at this scope |
| Deployment | Vercel + Supabase cloud | Both free tiers, zero config, reviewers can test immediately |

## Data model

```
users (id, name, email)
documents (id, title, content, owner_id → users, created_at, updated_at)
shares (id, document_id → documents, user_id → users)   -- unique on (doc, user)
```

Content is stored as HTML strings (TipTap's native output). This is pragmatic at this scope — a production system would use a structured format like ProseMirror JSON or a CRDT (Yjs) for real-time collaboration.

## What I prioritised

1. **Document editing** — the core job. TipTap with StarterKit gives bold/italic/underline/headings/lists/undo/redo in ~10 lines.
2. **Autosave** — debounced 800ms after each keystroke, with a visible status indicator. Feels like Google Docs without websockets.
3. **Sharing model** — simple and correct. A `shares` table with a unique constraint prevents duplicate grants. Owner vs viewer distinction is enforced both in the API and the UI.
4. **File import** — `.txt`/`.md` with a line-by-line markdown parser, `.docx` via mammoth. Unsupported types are rejected with a clear error.

## What I deprioritised (and why)

- **Real-time collaboration** — requires Yjs/WebSockets or Supabase Realtime with conflict resolution. Significant complexity for a 4-hour build; the autosave model is a clean substitute for solo-with-sharing.
- **Real auth** — seeded users + a client-side switcher keeps the reviewer experience frictionless. A production build would use Supabase Auth (email+password or OAuth).
- **Row-level security** — RLS is disabled in the schema for demo simplicity. Enabling it would be the first production hardening step.
- **Version history** — the `updated_at` timestamp is tracked, but content snapshots are not stored. Would need a `document_versions` table.
- **Role-based permissions** — the shares table tracks access, not role. All shared users are viewers; a `role` column (viewer/editor/commenter) would extend this cleanly.

## With another 2–4 hours I would add

1. Enable Supabase Auth (email magic link, 30 min)
2. Enable RLS — one policy per table (30 min)
3. Real-time presence indicators using Supabase Realtime (1 hour)
4. Document version history with restore (1 hour)
