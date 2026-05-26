create extension if not exists "pgcrypto";

do $$
begin
  create type public.material_type as enum ('pdf', 'text', 'image', 'youtube');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.material_status as enum ('pending', 'processing', 'ready', 'error');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.study_session_type as enum ('chat', 'quiz', 'exam');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.message_role as enum ('user', 'assistant');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  avatar_name text default 'Buddy',
  avatar_personality text default 'calm',
  avatar_voice text default 'nova',
  study_goal text,
  difficulty_level text default 'adaptive',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  type public.material_type not null,
  storage_path text,
  status public.material_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  material_id uuid references public.materials(id) on delete cascade,
  type public.study_session_type not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  score integer check (score is null or (score >= 0 and score <= 100))
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  role public.message_role not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists profiles_user_id_idx on public.profiles(user_id);
create index if not exists materials_user_id_created_at_idx on public.materials(user_id, created_at desc);
create index if not exists sessions_user_id_started_at_idx on public.sessions(user_id, started_at desc);
create index if not exists sessions_material_id_idx on public.sessions(material_id);
create index if not exists messages_session_id_created_at_idx on public.messages(session_id, created_at asc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url;

  insert into public.profiles (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.materials enable row level security;
alter table public.sessions enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Users can read own user row" on public.users;
create policy "Users can read own user row"
on public.users for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Users can update own user row" on public.users;
create policy "Users can update own user row"
on public.users for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can read own materials" on public.materials;
create policy "Users can read own materials"
on public.materials for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own materials" on public.materials;
create policy "Users can insert own materials"
on public.materials for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own materials" on public.materials;
create policy "Users can update own materials"
on public.materials for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own materials" on public.materials;
create policy "Users can delete own materials"
on public.materials for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can read own sessions" on public.sessions;
create policy "Users can read own sessions"
on public.sessions for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own sessions" on public.sessions;
create policy "Users can insert own sessions"
on public.sessions for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own sessions" on public.sessions;
create policy "Users can update own sessions"
on public.sessions for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can read messages for own sessions" on public.messages;
create policy "Users can read messages for own sessions"
on public.messages for select
to authenticated
using (
  exists (
    select 1 from public.sessions
    where sessions.id = messages.session_id
      and sessions.user_id = auth.uid()
  )
);

drop policy if exists "Users can insert messages for own sessions" on public.messages;
create policy "Users can insert messages for own sessions"
on public.messages for insert
to authenticated
with check (
  exists (
    select 1 from public.sessions
    where sessions.id = messages.session_id
      and sessions.user_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict (id) do nothing;
