alter table public.profiles
  add column if not exists avatar_style text not null default 'senpai-calm',
  add column if not exists onboarding_completed boolean not null default false;
