# AI Workflow Note

## Tools used

- **Claude (claude.ai)** — architecture planning, component scaffolding, API route boilerplate
- **GitHub Copilot** — inline completions during editing, especially repetitive TypeScript types and CSS-in-JS patterns

---

## Where AI materially sped up my work

- **Initial scaffold** — Claude generated the full file structure, package.json, and Supabase schema in one pass. Saved ~45 minutes of setup and configuration.
- **API routes** — The GET/PATCH/DELETE pattern for `/api/documents/[id]` was generated almost entirely by Claude. I reviewed and trimmed it.
- **TipTap integration** — Claude knew the exact extension imports and `chain().focus()` API patterns. I didn't need to read the docs for the basics.
- **SQL schema** — Claude wrote the `CREATE TABLE` statements and seed inserts correctly on the first try.

---

## What I changed or rejected

- **Rejected:** Claude initially suggested using Prisma for database access. I replaced it with the Supabase client directly — fewer abstractions for a 4-hour build, and Supabase's client already handles types.
- **Changed:** The initial editor toolbar used `document.execCommand` (like the prototype). I replaced it with TipTap's `chain().focus()` API, which is not deprecated and handles ProseMirror state correctly.
- **Changed:** Claude put the auth context in a server component. I moved it to a client component (`'use client'`) because it uses `localStorage` and `useState`.
- **Trimmed:** Several API routes had over-engineered error handling (try/catch with custom error classes). I simplified to straightforward `if (error) return 400/500`.

---

## How I verified correctness

- Ran the app locally and manually tested every user flow: create, rename, edit, save, reload, share, switch user, import file, export, delete.
- Checked the Supabase table viewer to confirm documents and shares were persisting correctly after each operation.
- Ran `npm test` to confirm the file-parser unit tests passed.
- Tested sharing flows end-to-end: shared a doc as Alice, switched to Bob, confirmed the doc appeared under "Shared with me" and was read-only.
- Tested file import with a real `.docx`, a `.md` file, and a `.txt` file.
- Verified the export button downloaded a valid HTML file that opened correctly in a browser.

---

## Honest assessment

AI tools were most useful for removing setup friction and for code I've written many times before (API CRUD routes, React context patterns). They were less useful for product decisions — what to cut, how the sharing model should feel, how to structure the autosave UX. Those required judgment I supplied myself.
