# Docslite

A lightweight collaborative document editor. Create, edit, and share rich-text documents with teammates.

**Live demo:** https://docslite-three.vercel.app/ 
**Test accounts:** alice@demo.com · bob@demo.com · carol@demo.com (switch via the user menu, top right)

---

## Features

- Rich-text editing: bold, italic, underline, headings, lists, undo/redo
- Document create, rename, delete, autosave
- File import: `.txt`, `.md`, `.docx`
- Sharing: owner can grant/revoke access to other users
- Export to HTML
- Persistent storage via Supabase (Postgres)

---

## Local setup

### 1. Clone and install

```bash
git clone https://github.com/Ishika999/docslite
cd docslite
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free project
2. In the SQL Editor, run the entire contents of `schema.sql`
3. Go to **Settings → API** and copy your Project URL and anon key

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://vwsiroalzhwgspwzndsh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xpbZVEjWip-iulwfO6qthA_sWlpcROf
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Run tests

```bash
npm test
```

---

## Deployment (Vercel)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → import repo
3. Add environment variables (same as `.env.local`) in Vercel project settings
4. Deploy

---

## Supported file types for import

| Type | Behaviour |
|------|-----------|
| `.txt` | Each line becomes a paragraph; `#` prefixes become headings |
| `.md`  | Same as `.txt` — basic heading and list conversion |
| `.docx` | Full conversion via `mammoth` |

Files not matching these types are rejected with a clear error message.

---

## Demo credentials

The seeded users (created by `schema.sql`) are:

| Name  | Email            | Password |
|-------|------------------|----------|
| Alice | alice@demo.com   | *(no password — switch via UI)* |
| Bob   | bob@demo.com     | *(no password — switch via UI)* |
| Carol | carol@demo.com   | *(no password — switch via UI)* |

To test sharing: sign in as Alice, open a document, click **Share**, add Bob. Then switch to Bob via the user switcher — the document appears under "Shared with me".
