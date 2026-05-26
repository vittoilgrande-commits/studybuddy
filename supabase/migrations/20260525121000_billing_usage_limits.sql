create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  plan_id text not null check (plan_id in ('trial', 'monthly', 'quarterly', 'annual')),
  status text not null default 'trialing' check (status in ('trialing', 'active', 'past_due', 'canceled', 'expired')),
  current_period_start timestamptz not null,
  current_period_end timestamptz not null,
  provider text not null default 'system',
  provider_customer_id text,
  provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (current_period_end > current_period_start)
);

create unique index if not exists subscriptions_provider_subscription_uidx
  on public.subscriptions(provider, provider_subscription_id);

create index if not exists subscriptions_user_period_idx
  on public.subscriptions(user_id, status, current_period_end desc);

create table if not exists public.ai_usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  operation text not null check (
    operation in (
      'material_embedding',
      'material_ocr',
      'rag_retrieval',
      'chat_message',
      'quiz_generation',
      'flashcard_generation',
      'oral_exam_turn',
      'voice_stt',
      'voice_tts',
      'realtime_session'
    )
  ),
  estimated_cost_cents integer not null default 0 check (estimated_cost_cents >= 0),
  units integer not null default 1 check (units > 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_events_user_period_idx
  on public.ai_usage_events(user_id, created_at desc);

create index if not exists ai_usage_events_user_operation_idx
  on public.ai_usage_events(user_id, operation, created_at desc);

alter table public.subscriptions enable row level security;
alter table public.ai_usage_events enable row level security;

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

drop policy if exists "Users can read own subscriptions" on public.subscriptions;
create policy "Users can read own subscriptions"
on public.subscriptions for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can read own ai usage" on public.ai_usage_events;
create policy "Users can read own ai usage"
on public.ai_usage_events for select
to authenticated
using ((select auth.uid()) = user_id);

insert into public.subscriptions (
  user_id,
  plan_id,
  status,
  current_period_start,
  current_period_end,
  provider
)
select
  users.id,
  'trial',
  'trialing',
  date_trunc('month', now()),
  date_trunc('month', now()) + interval '1 month',
  'system'
from public.users
where not exists (
  select 1
  from public.subscriptions
  where subscriptions.user_id = users.id
    and subscriptions.status in ('trialing', 'active')
    and subscriptions.current_period_end > now()
);
