import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

type Person = { id: string; name: string; country?: string; stats?: Record<string, unknown>; profileUrl?: string };
type Horse = { id: string; name: string; sex?: string; birthYear?: number; country?: string; stats?: Record<string, unknown>; recentForm?: string; profileUrl?: string };
type Runner = { number: number; horse: Horse; jockey?: Person; trainer?: Person; draw?: number; weightKg?: number; odds?: number; stats?: Record<string, unknown>; nonRunner?: boolean; finishPosition?: number };
type Race = { id: string; meeting: string; hippodrome?: string; number: number; time: string; discipline?: string; betTypes?: string[]; runners?: Runner[] };
type ProgramFeed = { sourceKey: string; fetchedAt?: string; races: Race[] };
type Result = { raceSourceKey: string; raceId: string; official: boolean; arrival: number[]; confirmedAt?: string };
type ResultsFeed = { sourceKey: string; fetchedAt?: string; results: Result[] };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const required = (value: string | undefined, name: string) => { if (!value) throw new Error(`Missing ${name}`); return value; };
const headers = (key?: string) => key ? { authorization: `Bearer ${key}` } : {};
const readFeed = async <T>(url: string, key?: string): Promise<T> => {
  const response = await fetch(url, { headers: headers(key), signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`Feed returned ${response.status}`);
  return await response.json() as T;
};

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "POST required" }, 405);
  const syncSecret = Deno.env.get("RACING_SYNC_SECRET");
  if (!syncSecret || request.headers.get("x-sync-secret") !== syncSecret) return json({ error: "Unauthorized" }, 401);

  const url = required(Deno.env.get("SUPABASE_URL"), "SUPABASE_URL");
  const serviceKey = required(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), "SUPABASE_SERVICE_ROLE_KEY");
  const programUrl = Deno.env.get("RACING_PROGRAM_FEED_URL");
  const resultsUrl = Deno.env.get("RACING_RESULTS_FEED_URL");
  if (!programUrl && !resultsUrl) return json({ error: "No authorized feeds configured", hint: "Set RACING_PROGRAM_FEED_URL and/or RACING_RESULTS_FEED_URL" }, 503);

  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const accessKey = Deno.env.get("RACING_FEED_ACCESS_KEY");
  const officialSources = new Set((Deno.env.get("RACING_OFFICIAL_RESULT_SOURCES") ?? "").split(",").map((x) => x.trim()).filter(Boolean));
  const results = { feeds: 0, races: 0, runners: 0, officialResults: 0, provisionalResults: 0, errors: [] as string[] };

  if (programUrl) {
    try {
      const feed = await readFeed<ProgramFeed>(programUrl, accessKey);
      if (!feed.sourceKey || !Array.isArray(feed.races)) throw new Error("Program feed does not match the documented contract");
      for (const race of feed.races) {
        const identity = { source_key: feed.sourceKey, source_race_id: race.id };
        const { data: oldRace, error: findError } = await db.from("races").select("id,status,result_state,official_arrival").match(identity).maybeSingle();
        if (findError) throw findError;
        const payload = {
          ...identity, meeting_name: race.meeting, hippodrome: race.hippodrome ?? null, race_number: race.number,
          race_time: race.time, discipline: race.discipline ?? null, bet_types: race.betTypes ?? [],
          status: oldRace?.status === "settled" ? "settled" : "published",
          result_state: oldRace?.result_state ?? "pending",
          official_arrival: oldRace?.official_arrival ?? null,
          published_at: oldRace ? undefined : new Date().toISOString(), source_updated_at: feed.fetchedAt ?? new Date().toISOString(),
        };
        const { data: savedRace, error: raceError } = await db.from("races").upsert(payload, { onConflict: "source_key,source_race_id" }).select("id").single();
        if (raceError) throw raceError;
        results.races++;
        for (const runner of race.runners ?? []) {
          const horse = { source_key: feed.sourceKey, source_horse_id: runner.horse.id, name: runner.horse.name, sex: runner.horse.sex ?? null, birth_year: runner.horse.birthYear ?? null, country: runner.horse.country ?? null, career_stats: runner.horse.stats ?? {}, recent_form: runner.horse.recentForm ?? null, profile_url: runner.horse.profileUrl ?? null, source_updated_at: feed.fetchedAt ?? new Date().toISOString() };
          const { data: savedHorse, error: horseError } = await db.from("horses").upsert(horse, { onConflict: "source_key,source_horse_id" }).select("id").single();
          if (horseError) throw horseError;
          const savePerson = async (person: Person | undefined, role: "jockey" | "trainer") => {
            if (!person) return null;
            const row = { source_key: feed.sourceKey, source_person_id: person.id, full_name: person.name, role, country: person.country ?? null, career_stats: person.stats ?? {}, profile_url: person.profileUrl ?? null, source_updated_at: feed.fetchedAt ?? new Date().toISOString() };
            const { data, error } = await db.from("racing_people").upsert(row, { onConflict: "source_key,source_person_id,role" }).select("id").single();
            if (error) throw error;
            return data.id as string;
          };
          const jockeyId = await savePerson(runner.jockey, "jockey");
          const trainerId = await savePerson(runner.trainer, "trainer");
          const { error: runnerError } = await db.from("race_participants").upsert({ race_id: savedRace.id, horse_id: savedHorse.id, horse_number: runner.number, jockey_id: jockeyId, trainer_id: trainerId, draw_number: runner.draw ?? null, weight_kg: runner.weightKg ?? null, odds: runner.odds ?? null, participant_stats: runner.stats ?? {}, non_runner: runner.nonRunner ?? false, finish_position: runner.finishPosition ?? null, source_updated_at: feed.fetchedAt ?? new Date().toISOString() }, { onConflict: "race_id,horse_number" });
          if (runnerError) throw runnerError;
          results.runners++;
        }
      }
      await db.from("racing_source_runs").insert({ source_key: feed.sourceKey, feed_kind: "program", outcome: "success", records_seen: feed.races.length, records_changed: results.races, source_timestamp: feed.fetchedAt ?? null });
      results.feeds++;
    } catch (error) {
      results.errors.push(`program: ${error instanceof Error ? error.message : "unknown error"}`);
      await db.from("racing_source_runs").insert({ source_key: "program-feed", feed_kind: "program", outcome: "failed", message: results.errors.at(-1) });
    }
  }

  if (resultsUrl) {
    try {
      const feed = await readFeed<ResultsFeed>(resultsUrl, accessKey);
      if (!feed.sourceKey || !Array.isArray(feed.results)) throw new Error("Results feed does not match the documented contract");
      for (const result of feed.results) {
        const confirmedOfficial = result.official === true && officialSources.has(feed.sourceKey) && result.arrival.length > 0;
        const { error } = await db.from("races").update({
          status: confirmedOfficial ? "settled" : "locked",
          result_state: confirmedOfficial ? "official" : "provisional",
          official_arrival: confirmedOfficial ? result.arrival : null,
          result_source: feed.sourceKey,
          result_confirmed_at: confirmedOfficial ? (result.confirmedAt ?? feed.fetchedAt ?? new Date().toISOString()) : null,
          source_updated_at: feed.fetchedAt ?? new Date().toISOString(),
        }).match({ source_key: result.raceSourceKey, source_race_id: result.raceId });
        if (error) throw error;
        if (confirmedOfficial) results.officialResults++; else results.provisionalResults++;
      }
      await db.from("racing_source_runs").insert({ source_key: feed.sourceKey, feed_kind: "results", outcome: "success", records_seen: feed.results.length, records_changed: results.officialResults + results.provisionalResults, source_timestamp: feed.fetchedAt ?? null });
      results.feeds++;
    } catch (error) {
      results.errors.push(`results: ${error instanceof Error ? error.message : "unknown error"}`);
      await db.from("racing_source_runs").insert({ source_key: "results-feed", feed_kind: "results", outcome: "failed", message: results.errors.at(-1) });
    }
  }
  return json({ ok: results.errors.length === 0, ...results }, results.errors.length ? 207 : 200);
});
