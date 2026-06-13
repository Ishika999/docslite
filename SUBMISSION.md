# Submission

## Contents of this folder

| File / Folder | Description |
|---------------|-------------|
| `src/` | Full Next.js application source |
| `schema.sql` | Run this in Supabase SQL Editor to set up the database |
| `README.md` | Local setup and run instructions |
| `ARCHITECTURE.md` | Tech decisions, tradeoffs, what I'd build next |
| `AI_WORKFLOW.md` | How AI tools were used |
| `SUBMISSION.md` | This file |
| `tests/upload.test.ts` | Unit test for the file parser utility |
| `.env.example` | Environment variable template |
| `VIDEO.txt` | Walkthrough video link |

## Live URL

https://your-app.vercel.app

## Test credentials

Switch users via the top-right menu — no password needed.

- **Alice** — alice@demo.com (has owned documents, can share)
- **Bob** — bob@demo.com (has a document shared with them by Alice)
- **Carol** — carol@demo.com (no documents by default)

## What's working

- [x] Document create, rename, delete
- [x] Rich-text editing: bold, italic, underline, headings (H1–H3), bullet/numbered lists, undo/redo
- [x] Autosave with status indicator
- [x] File import: .txt, .md, .docx
- [x] Sharing: grant/revoke access, owned vs shared distinction in sidebar
- [x] Persistence via Supabase Postgres
- [x] Export to HTML
- [x] One automated test (file parser)
- [x] Deployment on Vercel

## What's incomplete / would do next

- [ ] Real authentication (currently uses seeded accounts + UI switcher)
- [ ] Row-level security (currently disabled for demo)
- [ ] Real-time collaboration (would use Supabase Realtime + Yjs)
- [ ] Document version history
- [ ] Role-based sharing (viewer vs editor vs commenter)
