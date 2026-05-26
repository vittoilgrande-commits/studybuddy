create table if not exists public.oral_exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  turns jsonb not null default '[]'::jsonb,
  score integer not null default 0 check (score >= 0 and score <= 100),
  passed boolean not null default false,
  weak_topics text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists oral_exam_attempts_user_created_idx
  on public.oral_exam_attempts(user_id, created_at desc);

create index if not exists oral_exam_attempts_material_idx
  on public.oral_exam_attempts(material_id);

alter table public.oral_exam_attempts enable row level security;

drop policy if exists "Users can read own oral exam attempts" on public.oral_exam_attempts;
create policy "Users can read own oral exam attempts"
on public.oral_exam_attempts for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own oral exam attempts" on public.oral_exam_attempts;
create policy "Users can insert own oral exam attempts"
on public.oral_exam_attempts for insert
to authenticated
with check ((select auth.uid()) = user_id);
