create table if not exists public.daily_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);
create table if not exists public.coach_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_date date not null,
  source_snapshot jsonb not null default '{}'::jsonb,
  coach_response jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.daily_snapshots enable row level security;
alter table public.coach_plans enable row level security;
create policy "Users own daily snapshots" on public.daily_snapshots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own coach plans" on public.coach_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant usage on schema public to authenticated;
grant select, insert, update on public.daily_snapshots to authenticated;
grant select on public.coach_plans to authenticated;
