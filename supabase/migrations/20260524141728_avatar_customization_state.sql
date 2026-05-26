alter table public.profiles
add column if not exists avatar_outfit text not null default 'cream-hoodie',
add column if not exists avatar_accessory text not null default 'none',
add column if not exists avatar_room text not null default 'warm-studio',
add column if not exists avatar_palette text not null default 'cream';
