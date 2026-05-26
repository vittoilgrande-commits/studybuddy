create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  content text not null check (char_length(trim(content)) > 0),
  page_number integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  excerpt text not null check (char_length(trim(excerpt)) > 0),
  note text,
  page_number integer,
  color text not null default '#f8d96a',
  created_at timestamptz not null default now()
);

create index if not exists notes_user_material_created_idx
  on public.notes(user_id, material_id, created_at desc);

create index if not exists highlights_user_material_created_idx
  on public.highlights(user_id, material_id, created_at desc);

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at
before update on public.notes
for each row execute function public.set_updated_at();

alter table public.notes enable row level security;
alter table public.highlights enable row level security;

drop policy if exists "Users can read own notes" on public.notes;
create policy "Users can read own notes"
on public.notes for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own notes" on public.notes;
create policy "Users can insert own notes"
on public.notes for insert
to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1 from public.materials
    where materials.id = notes.material_id
      and materials.user_id = auth.uid()
  )
);

drop policy if exists "Users can update own notes" on public.notes;
create policy "Users can update own notes"
on public.notes for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own notes" on public.notes;
create policy "Users can delete own notes"
on public.notes for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can read own highlights" on public.highlights;
create policy "Users can read own highlights"
on public.highlights for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own highlights" on public.highlights;
create policy "Users can insert own highlights"
on public.highlights for insert
to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1 from public.materials
    where materials.id = highlights.material_id
      and materials.user_id = auth.uid()
  )
);

drop policy if exists "Users can delete own highlights" on public.highlights;
create policy "Users can delete own highlights"
on public.highlights for delete
to authenticated
using (auth.uid() = user_id);
