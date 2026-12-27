drop policy if exists "published races public" on public.races;
create policy "published races public" on public.races for select to anon,authenticated
using(status in ('published','locked','settled'));
