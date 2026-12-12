-- Apply only after live-host rollout approval; unrelated to existing Stripe subscriptions.
begin;
create table public.virtus_connect_live_hosts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reservation_id uuid not null unique default gen_random_uuid(),
  country text not null check (country ~ '^[A-Z]{2}$'),
  contact_email text not null check (length(contact_email) between 3 and 320),
  stripe_account_id text unique check (stripe_account_id ~ '^acct_[A-Za-z0-9]+$'),
  created_at timestamptz not null default now()
);
alter table public.virtus_connect_live_hosts enable row level security;
revoke all on table public.virtus_connect_live_hosts from public, anon, authenticated;
grant select, insert, update on table public.virtus_connect_live_hosts to service_role;
commit;
