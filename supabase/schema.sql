create table if not exists public.bookings (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  data jsonb not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.bookings enable row level security;

drop policy if exists "own rows only" on public.bookings;

create policy "own rows only" on public.bookings
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists bookings_user_updated_idx
  on public.bookings (user_id, updated_at desc);

do $$
begin
  alter publication supabase_realtime add table public.bookings;
exception
  when duplicate_object then null;
end $$;
