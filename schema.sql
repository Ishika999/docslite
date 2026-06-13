-- Run this entire file in your Supabase SQL Editor
-- Go to: supabase.com → your project → SQL Editor → New Query → paste → Run

-- Users table (seeded, no real auth needed for demo)
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  created_at timestamptz default now()
);

-- Documents table
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled document',
  content text not null default '',
  owner_id uuid references users(id) on delete cascade not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Shares table (who has access to which doc)
create table if not exists shares (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(document_id, user_id)
);

-- Seed 3 demo users
insert into users (id, name, email) values
  ('00000000-0000-0000-0000-000000000001', 'Alice', 'alice@demo.com'),
  ('00000000-0000-0000-0000-000000000002', 'Bob', 'bob@demo.com'),
  ('00000000-0000-0000-0000-000000000003', 'Carol', 'carol@demo.com')
on conflict (email) do nothing;

-- Seed a welcome document owned by Alice
insert into documents (title, content, owner_id) values (
  'Welcome to Docslite',
  '<h2>Welcome to Docslite</h2><p>A lightweight collaborative document editor. You can:</p><ul><li><strong>Create</strong> and edit rich-text documents</li><li><em>Share</em> documents with teammates</li><li>Import <code>.txt</code>, <code>.md</code>, and <code>.docx</code> files</li></ul>',
  '00000000-0000-0000-0000-000000000001'
);

-- Disable RLS for demo (required — without this the app sees empty tables)
alter table users disable row level security;
alter table documents disable row level security;
alter table shares disable row level security;

-- If disable doesn't work, add permissive policies instead:
-- create policy "public_read_users" on users for select using (true);
-- create policy "public_all_documents" on documents for all using (true) with check (true);
-- create policy "public_all_shares" on shares for all using (true) with check (true);
