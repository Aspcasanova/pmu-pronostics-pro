create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

alter function public.has_access(uuid, public.tip_tier) set schema private;
alter function public.is_admin() set schema private;

revoke all on function private.has_access(uuid, public.tip_tier) from public, anon, authenticated;
revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.has_access(uuid, public.tip_tier) to authenticated, service_role;
grant execute on function private.is_admin() to authenticated, service_role;
