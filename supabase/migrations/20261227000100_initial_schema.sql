create extension if not exists pgcrypto with schema extensions;

create type public.user_role as enum ('user','admin');
create type public.race_status as enum ('draft','published','locked','settled');
create type public.tip_tier as enum ('free','subscriber','vip');
create type public.sub_status as enum ('pending','active','expired','cancelled');
create type public.pay_status as enum ('pending','success','failed','cancelled');

create table public.users (
 id uuid primary key references auth.users(id) on delete cascade, phone text unique not null,
 email text not null, display_name text, role public.user_role not null default 'user',
 is_blocked boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.devices (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
 fingerprint text not null, label text, otp_verified boolean not null default false,
 first_seen timestamptz not null default now(), last_seen timestamptz not null default now(),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,fingerprint)
);
create table public.races (
 id uuid primary key default gen_random_uuid(), meeting_name text not null, hippodrome text, race_number int not null check(race_number>0),
 race_time timestamptz not null, discipline text, bet_types text[] not null default '{}',
 status public.race_status not null default 'draft', official_arrival int[], published_at timestamptz, locked_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index races_race_time_idx on public.races(race_time);
create table public.tips (
 id uuid primary key default gen_random_uuid(), race_id uuid not null references public.races(id) on delete cascade,
 tier public.tip_tier not null default 'subscriber', analysis text, confidence int check(confidence between 1 and 5), image_url text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(race_id,tier)
);
create table public.tip_selections (
 id uuid primary key default gen_random_uuid(), tip_id uuid not null references public.tips(id) on delete cascade,
 horse_number int not null check(horse_number>0), horse_name text, position int not null check(position>0),
 role text not null check(role in ('base','associe','outsider')), created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(), unique(tip_id,position)
);
create table public.plans (
 id uuid primary key default gen_random_uuid(), code text unique not null, label text not null,
 price_xof int not null check(price_xof>=0), duration_days int not null check(duration_days>0), tier public.tip_tier not null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.subscriptions (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
 plan_id uuid not null references public.plans(id), status public.sub_status not null default 'pending',
 started_at timestamptz, expires_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index subscriptions_user_status_idx on public.subscriptions(user_id,status,expires_at desc);
create table public.payments (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id),
 subscription_id uuid not null references public.subscriptions(id) on delete cascade, provider text not null default 'saspay',
 provider_ref text unique, checkout_url text, amount int not null check(amount>=0),
 currency text not null default 'XOF' check(currency='XOF'), fee_charge_mode text,
 status public.pay_status not null default 'pending', raw_payload jsonb, verified_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.webhook_events (
 id uuid primary key default gen_random_uuid(), event text not null, provider_ref text, signature_valid boolean not null,
 payload jsonb not null, received_at timestamptz not null default now(), processed_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(provider_ref,event)
);
create table public.access_logs (
 id bigserial primary key, user_id uuid references public.users(id), race_id uuid references public.races(id),
 device_id uuid references public.devices(id), created_at timestamptz not null default now()
);
create table public.audit_log (
 id uuid primary key default gen_random_uuid(), actor_id uuid references public.users(id), action text not null,
 target_type text not null, target_id text, details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index audit_log_created_at_idx on public.audit_log(created_at desc);

create function public.set_updated_at() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
do $$
declare table_name text;
begin
 foreach table_name in array array['users','devices','races','tips','tip_selections','plans','subscriptions','payments','webhook_events'] loop
  execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',table_name);
 end loop;
end;
$$;

create function public.has_access(p_user_id uuid,p_tier public.tip_tier) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from public.users u join public.subscriptions s on s.user_id=u.id join public.plans p on p.id=s.plan_id
  where u.id=p_user_id and (auth.uid()=p_user_id or auth.role()='service_role') and not u.is_blocked
   and s.status='active' and s.expires_at>now() and (
    p_tier='free' or (p_tier='subscriber' and p.tier in ('subscriber','vip')) or (p_tier='vip' and p.tier='vip')
   )
 );
$$;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.users where id=auth.uid() and role='admin' and not is_blocked);
$$;

alter table public.users enable row level security;
alter table public.devices enable row level security;
alter table public.races enable row level security;
alter table public.tips enable row level security;
alter table public.tip_selections enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.access_logs enable row level security;
alter table public.audit_log enable row level security;

create policy "users read own profile" on public.users for select to authenticated using(id=auth.uid() or public.is_admin());
create policy "devices read own" on public.devices for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "published races public" on public.races for select to anon,authenticated using(status in ('published','locked','settled'));
create policy "tips require access" on public.tips for select to authenticated using(public.has_access(auth.uid(),tier) or public.is_admin());
create policy "selections require access" on public.tip_selections for select to authenticated using(
 exists(select 1 from public.tips t where t.id=tip_id and public.has_access(auth.uid(),t.tier)) or public.is_admin()
);
create policy "plans public" on public.plans for select to anon,authenticated using(true);
create policy "subscriptions owner read" on public.subscriptions for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "payments owner read" on public.payments for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "admin manages users" on public.users for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages devices" on public.devices for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages races" on public.races for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages tips" on public.tips for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages selections" on public.tip_selections for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages plans" on public.plans for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages subscriptions" on public.subscriptions for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages payments" on public.payments for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin manages webhooks" on public.webhook_events for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin reads access logs" on public.access_logs for select to authenticated using(public.is_admin());
create policy "admin reads audit log" on public.audit_log for select to authenticated using(public.is_admin());

revoke all on public.webhook_events,public.audit_log,public.access_logs from anon,authenticated;
grant select on public.webhook_events,public.access_logs,public.audit_log to authenticated;
