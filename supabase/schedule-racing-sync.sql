-- Enable pg_cron, pg_net and Vault in Supabase before running this file.
-- Store the project URL and the exact RACING_SYNC_SECRET in Vault first:
-- select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
-- select vault.create_secret('<same-value-as-the-edge-secret>', 'racing_sync_secret');
-- This schedules a source check every five minutes. It does not invent data;
-- feeds must be authorized and configured as Edge Function secrets first.
select cron.schedule(
  'racing-data-sync-every-five-minutes',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/sync-racing-data',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-sync-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'racing_sync_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
