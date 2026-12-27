# Racing data integration

## Sources and attribution

The public race calendar and race pages at [France Galop](https://www.france-galop.com/fr/content/programme-des-courses-agenda) and [LeTROT](https://www.letrot.com/courses/aujourd-hui) expose official schedule and race information for their respective disciplines. PMU publishes the betting program and results on [PMU.fr](https://www.pmu.fr/turf/). Public page visibility does not itself grant a right to scrape or redistribute the content, and these websites do not document a supported public API contract for this app.

[Podium's Racing API](https://podiumsports.com/sport/horse-racing/) is the concrete provider candidate. Its current documentation lists France coverage, future race cards, horse/jockey/trainer form, event history and race results. Its API has production base `https://racing-api.podiumsports.com/v1`, uses bearer tokens, and requires customer credentials from Podium. It also documents a push service for race status and results after the initial card is fetched through REST. Connect licensed access and verify the redistribution rights and delivered official result statuses before enabling sync. A second authorized feed from PMU, France Galop or LeTROT can be used to reconcile final arrivals.

## Function and schedule

`sync-racing-data` is deployed to the Turf Privé Supabase project. It accepts a POST request only when `x-sync-secret` matches the Edge Function secret `RACING_SYNC_SECRET`. It upserts races, horse profiles, jockeys, trainers and runners. The provider adapter must map the licensed API response into the app's normalized contract. Use separate authorized normalized endpoints for program and results:

- `RACING_PROGRAM_FEED_URL`
- `RACING_RESULTS_FEED_URL`
- `RACING_FEED_ACCESS_KEY` (only when the provider requires an access key)
- `RACING_OFFICIAL_RESULT_SOURCES` (comma-separated source keys whose `official: true` result marker is contractually authoritative)

The program endpoint returns `{ sourceKey, fetchedAt?, races: [...] }`. Each race has `id`, `meeting`, `number`, ISO `time`, optional `hippodrome`, `discipline`, `betTypes`, and optional `runners`. A runner has a number, horse (`id`, `name`, optional form, stats and profile URL) and optional jockey/trainer objects (`id`, `name`, stats and profile URL).

The results endpoint returns `{ sourceKey, fetchedAt?, results: [{ raceSourceKey, raceId, official, arrival, confirmedAt? }] }`. Results become official only when `official` is true, the result source key is explicitly allow-listed, and the arrival is non-empty. Otherwise they stay provisional. The cron example in `supabase/schedule-racing-sync.sql` polls every five minutes and uses Supabase Vault for its URL and shared request secret. Enable `pg_cron`, `pg_net` and Vault, set the Edge Function secrets in Supabase, store the two Vault secrets, then run that SQL once.

## Current limitation

No authorized provider credentials or feed endpoints are configured in the project yet. The function therefore does not fetch or publish race data, and the cron is not scheduled. The website supports the last 90 days, today, and the next 30 days once those program/history records are synchronized. Do not copy unofficial PMU endpoints or scrape protected pages into production. After the provider issues credentials and confirms licensed redistribution, map its payload to this documented shape and activate the five-minute REST check; use provider push messages for faster race-day results if included in the contract.
