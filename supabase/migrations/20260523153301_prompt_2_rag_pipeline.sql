create extension if not exists vector with schema extensions;

alter table public.materials
  add column if not exists error_message text;

create table if not exists public.chunks (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials(id) on delete cascade,
  content text not null,
  embedding extensions.vector(1536) not null,
  chunk_index integer not null,
  created_at timestamptz not null default now(),
  unique (material_id, chunk_index)
);

create index if not exists chunks_material_id_chunk_index_idx
  on public.chunks(material_id, chunk_index);

create index if not exists chunks_embedding_ivfflat_idx
  on public.chunks using ivfflat (embedding extensions.vector_cosine_ops) with (lists = 100);

alter table public.chunks enable row level security;

drop policy if exists "Users can read chunks for own materials" on public.chunks;
create policy "Users can read chunks for own materials"
on public.chunks for select
to authenticated
using (
  exists (
    select 1 from public.materials
    where materials.id = chunks.material_id
      and materials.user_id = (select auth.uid())
  )
);

drop policy if exists "Users can insert chunks for own materials" on public.chunks;
create policy "Users can insert chunks for own materials"
on public.chunks for insert
to authenticated
with check (
  exists (
    select 1 from public.materials
    where materials.id = chunks.material_id
      and materials.user_id = (select auth.uid())
  )
);

drop policy if exists "Users can delete chunks for own materials" on public.chunks;
create policy "Users can delete chunks for own materials"
on public.chunks for delete
to authenticated
using (
  exists (
    select 1 from public.materials
    where materials.id = chunks.material_id
      and materials.user_id = (select auth.uid())
  )
);

create or replace function public.match_chunks(
  query_embedding extensions.vector(1536),
  match_material_id uuid,
  match_count int default 5
)
returns table (
  id uuid,
  material_id uuid,
  content text,
  chunk_index integer,
  similarity double precision
)
language sql
stable
as $$
  select
    chunks.id,
    chunks.material_id,
    chunks.content,
    chunks.chunk_index,
    1 - (chunks.embedding operator(extensions.<=>) query_embedding) as similarity
  from public.chunks
  where chunks.material_id = match_material_id
  order by chunks.embedding operator(extensions.<=>) query_embedding
  limit greatest(1, least(match_count, 20));
$$;

revoke all on function public.match_chunks(extensions.vector(1536), uuid, int) from public;
grant execute on function public.match_chunks(extensions.vector(1536), uuid, int) to authenticated, service_role;

drop policy if exists "Users can read own material objects" on storage.objects;
create policy "Users can read own material objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'materials'
  and split_part(name, '/', 1) = 'materials'
  and split_part(name, '/', 2) = (select auth.uid())::text
);

drop policy if exists "Users can insert own material objects" on storage.objects;
create policy "Users can insert own material objects"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'materials'
  and split_part(name, '/', 1) = 'materials'
  and split_part(name, '/', 2) = (select auth.uid())::text
);

drop policy if exists "Users can update own material objects" on storage.objects;
create policy "Users can update own material objects"
on storage.objects for update
to authenticated
using (
  bucket_id = 'materials'
  and split_part(name, '/', 1) = 'materials'
  and split_part(name, '/', 2) = (select auth.uid())::text
)
with check (
  bucket_id = 'materials'
  and split_part(name, '/', 1) = 'materials'
  and split_part(name, '/', 2) = (select auth.uid())::text
);

drop policy if exists "Users can delete own material objects" on storage.objects;
create policy "Users can delete own material objects"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'materials'
  and split_part(name, '/', 1) = 'materials'
  and split_part(name, '/', 2) = (select auth.uid())::text
);
