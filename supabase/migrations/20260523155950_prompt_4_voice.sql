create table if not exists public.voice_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  usage_date date not null default current_date,
  stt_seconds integer not null default 0 check (stt_seconds >= 0),
  tts_characters integer not null default 0 check (tts_characters >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, usage_date)
);

create index if not exists voice_usage_user_date_idx
  on public.voice_usage(user_id, usage_date desc);

alter table public.voice_usage enable row level security;

drop trigger if exists voice_usage_set_updated_at on public.voice_usage;
create trigger voice_usage_set_updated_at
before update on public.voice_usage
for each row execute function public.set_updated_at();

drop policy if exists "Users can read own voice usage" on public.voice_usage;
create policy "Users can read own voice usage"
on public.voice_usage for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own voice usage" on public.voice_usage;
create policy "Users can insert own voice usage"
on public.voice_usage for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own voice usage" on public.voice_usage;
create policy "Users can update own voice usage"
on public.voice_usage for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
