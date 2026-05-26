create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  mode text not null check (mode in ('practice', 'exam')),
  questions jsonb not null,
  answers jsonb not null default '[]'::jsonb,
  score integer not null default 0 check (score >= 0 and score <= 100),
  total_questions integer not null default 0 check (total_questions >= 0),
  weak_topics text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  front text not null,
  back text not null,
  topic text,
  mastery integer not null default 0 check (mastery >= 0 and mastery <= 5),
  created_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_created_idx
  on public.quiz_attempts(user_id, created_at desc);

create index if not exists quiz_attempts_material_idx
  on public.quiz_attempts(material_id);

create index if not exists flashcards_user_material_idx
  on public.flashcards(user_id, material_id);

alter table public.quiz_attempts enable row level security;
alter table public.flashcards enable row level security;

drop policy if exists "Users can read own quiz attempts" on public.quiz_attempts;
create policy "Users can read own quiz attempts"
on public.quiz_attempts for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own quiz attempts" on public.quiz_attempts;
create policy "Users can insert own quiz attempts"
on public.quiz_attempts for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can read own flashcards" on public.flashcards;
create policy "Users can read own flashcards"
on public.flashcards for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own flashcards" on public.flashcards;
create policy "Users can insert own flashcards"
on public.flashcards for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own flashcards" on public.flashcards;
create policy "Users can update own flashcards"
on public.flashcards for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own flashcards" on public.flashcards;
create policy "Users can delete own flashcards"
on public.flashcards for delete
to authenticated
using ((select auth.uid()) = user_id);
