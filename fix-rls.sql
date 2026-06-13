-- Run this in Supabase SQL Editor if the app shows "No users found"
-- but you CAN see users in the Table Editor.
-- Cause: Row Level Security blocks the browser's anon API key.

alter table users disable row level security;
alter table documents disable row level security;
alter table shares disable row level security;
