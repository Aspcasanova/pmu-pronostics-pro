create table public.race_programs (
  id uuid primary key default gen_random_uuid(),
  race_date date not null unique,
  meeting_name text not null,
  hippodrome text,
  source_label text not null default 'Programme officiel fourni par l’administrateur',
  document_path text,
  published boolean not null default false,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.races add column program_id uuid references public.race_programs(id) on delete set null;
create index races_program_idx on public.races(program_id, race_number);
create trigger set_updated_at before update on public.race_programs
  for each row execute function public.set_updated_at();

alter table public.race_programs enable row level security;
create policy "published race programs are public" on public.race_programs
  for select to anon using (published);
create policy "users read published programs and admins read all" on public.race_programs
  for select to authenticated using (published or private.is_admin());
create policy "admins manage race programs" on public.race_programs
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
grant select on public.race_programs to anon, authenticated;
grant insert, update, delete on public.race_programs to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('official-programs', 'official-programs', false, 20971520,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "admins upload official programs" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'official-programs' and private.is_admin());
create policy "admins update official programs" on storage.objects
  for update to authenticated
  using (bucket_id = 'official-programs' and private.is_admin())
  with check (bucket_id = 'official-programs' and private.is_admin());
create policy "admins or subscribers read official programs" on storage.objects
  for select to authenticated
  using (bucket_id = 'official-programs' and (private.is_admin() or private.has_access(auth.uid(), 'subscriber')));
create policy "admins delete official programs" on storage.objects
  for delete to authenticated
  using (bucket_id = 'official-programs' and private.is_admin());

insert into public.plans (code, label, price_xof, duration_days, tier) values
  ('journalier', 'Accès journalier · 24 h', 500, 1, 'subscriber'),
  ('mensuel', 'Abonné · 30 jours', 5000, 30, 'subscriber'),
  ('trimestriel', 'Abonné · 90 jours', 12000, 90, 'subscriber'),
  ('vip-mensuel', 'VIP · 30 jours', 15000, 30, 'vip')
on conflict (code) do update set
  label = excluded.label,
  price_xof = excluded.price_xof,
  duration_days = excluded.duration_days,
  tier = excluded.tier;
