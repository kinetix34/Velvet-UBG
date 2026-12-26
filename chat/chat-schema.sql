create table if not exists public.chat_messages (
    id uuid primary key default gen_random_uuid(),
    display_name text not null check (char_length(btrim(display_name)) between 1 and 24),
    content text not null check (char_length(btrim(content)) between 1 and 500),
    created_at timestamptz not null default now()
);

alter table public.chat_messages enable row level security;

revoke all on public.chat_messages from anon;
grant select on public.chat_messages to anon;
grant insert (display_name, content) on public.chat_messages to anon;

drop policy if exists "Public can read chat messages" on public.chat_messages;
create policy "Public can read chat messages"
    on public.chat_messages
    for select
    to anon
    using (true);

drop policy if exists "Public can send chat messages" on public.chat_messages;
create policy "Public can send chat messages"
    on public.chat_messages
    for insert
    to anon
    with check (
        char_length(btrim(display_name)) between 1 and 24
        and char_length(btrim(content)) between 1 and 500
    );

do $$
begin
    alter publication supabase_realtime add table public.chat_messages;
exception
    when duplicate_object then null;
end
$$;
