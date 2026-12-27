create type public.result_state as enum ('pending', 'provisional', 'official');

alter table public.races
  add column source_key text,
  add column source_race_id text,
  add column result_state public.result_state not null default 'pending',
  add column result_source text,
  add column result_confirmed_at timestamptz,
  add column source_updated_at timestamptz;
create unique index races_source_identity_idx on public.races(source_key, source_race_id) where source_key is not null and source_race_id is not null;

create table public.horses (
  id uuid primary key default gen_random_uuid(),
  source_key text not null,
  source_horse_id text not null,
  name text not null,
  sex text,
  birth_year int,
  country text,
  career_stats jsonb not null default '{}'::jsonb,
  recent_form text,
  profile_url text,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(source_key, source_horse_id)
);

create table public.racing_people (
  id uuid primary key default gen_random_uuid(),
  source_key text not null,
  source_person_id text not null,
  full_name text not null,
  role text not null check (role in ('jockey', 'driver', 'trainer')),
  country text,
  career_stats jsonb not null default '{}'::jsonb,
  profile_url text,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(source_key, source_person_id, role)
);

create table public.race_participants (
  id uuid primary key default gen_random_uuid(),
  race_id uuid not null references public.races(id) on delete cascade,
  horse_id uuid not null references public.horses(id),
  horse_number int not null check(horse_number > 0),
  jockey_id uuid references public.racing_people(id),
  trainer_id uuid references public.racing_people(id),
  draw_number int,
  weight_kg numeric(5,2),
  odds numeric(8,2),
  participant_stats jsonb not null default '{}'::jsonb,
  finish_position int check(finish_position > 0),
  non_runner boolean not null default false,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(race_id, horse_number),
  unique(race_id, horse_id)
);
create index race_participants_race_idx on public.race_participants(race_id, horse_number);

create table public.racing_source_runs (
  id uuid primary key default gen_random_uuid(),
  source_key text not null,
  feed_kind text not null check(feed_kind in ('program', 'participants', 'profiles', 'results')),
  outcome text not null check(outcome in ('started', 'success', 'failed', 'partial')),
  records_seen int not null default 0,
  records_changed int not null default 0,
  message text,
  source_timestamp timestamptz,
  created_at timestamptz not null default now()
);
create index racing_source_runs_created_at_idx on public.racing_source_runs(created_at desc);

do $$ declare t text; begin
  foreach t in array array['horses','racing_people','race_participants'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

alter table public.horses enable row level security;
alter table public.racing_people enable row level security;
alter table public.race_participants enable row level security;
alter table public.racing_source_runs enable row level security;

create policy "horse profiles for published races" on public.horses for select to anon, authenticated using (
  exists(select 1 from public.race_participants rp join public.races r on r.id = rp.race_id where rp.horse_id = horses.id and r.status in ('published','locked','settled'))
);
create policy "racing profiles for published races" on public.racing_people for select to anon, authenticated using (
  exists(select 1 from public.race_participants rp join public.races r on r.id = rp.race_id where (rp.jockey_id = racing_people.id or rp.trainer_id = racing_people.id) and r.status in ('published','locked','settled'))
);
create policy "participants for published races" on public.race_participants for select to anon, authenticated using (
  exists(select 1 from public.races r where r.id = race_participants.race_id and r.status in ('published','locked','settled'))
);
create policy "admin manages horses" on public.horses for all to authenticated using(private.is_admin()) with check(private.is_admin());
create policy "admin manages racing people" on public.racing_people for all to authenticated using(private.is_admin()) with check(private.is_admin());
create policy "admin manages participants" on public.race_participants for all to authenticated using(private.is_admin()) with check(private.is_admin());
create policy "admin reads source runs" on public.racing_source_runs for select to authenticated using(private.is_admin());
revoke all on public.racing_source_runs from anon, authenticated;
grant select on public.racing_source_runs to authenticated;
grant select on public.horses, public.racing_people, public.race_participants to anon, authenticated;
grant all on public.horses, public.racing_people, public.race_participants to authenticated;
