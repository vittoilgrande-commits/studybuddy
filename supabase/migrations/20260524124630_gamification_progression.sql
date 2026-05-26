create table if not exists public.progression_state (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  level integer not null default 1 check (level >= 1),
  xp integer not null default 0 check (xp >= 0),
  mastery_score integer not null default 0 check (mastery_score >= 0 and mastery_score <= 100),
  unlocked_games text[] not null default '{}',
  weak_topics text[] not null default '{}',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists progression_state_user_level_idx
  on public.progression_state(user_id, level desc);

drop trigger if exists progression_state_set_updated_at on public.progression_state;
create trigger progression_state_set_updated_at
before update on public.progression_state
for each row execute function public.set_updated_at();

alter table public.progression_state enable row level security;

drop policy if exists "Users can read own progression" on public.progression_state;
create policy "Users can read own progression"
on public.progression_state for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own progression" on public.progression_state;
create policy "Users can insert own progression"
on public.progression_state for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own progression" on public.progression_state;
create policy "Users can update own progression"
on public.progression_state for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
