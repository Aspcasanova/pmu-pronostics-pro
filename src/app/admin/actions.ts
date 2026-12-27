"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function adminClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase n’est pas configuré.");
  const auth = supabase.auth as unknown as { getUser: () => Promise<{ data: { user: { id: string } | null } }> };
  const { data: { user } } = await auth.getUser();
  if (!user) throw new Error("Connecte-toi avec ton compte administrateur.");
  const { data: profile, error } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle() as unknown as { data: { role: string } | null; error: { message: string } | null };
  if (error || profile?.role !== "admin") throw new Error("Ce compte n’a pas les droits administrateur.");
  return { supabase, user };
}

export async function saveProgram(formData: FormData) {
  const { supabase, user } = await adminClient();
  const raceDate = String(formData.get("race_date") ?? "");
  const meetingName = String(formData.get("meeting_name") ?? "").trim();
  const hippodrome = String(formData.get("hippodrome") ?? "").trim();
  const sourceLabel = String(formData.get("source_label") ?? "Programme officiel").trim();
  const documentPath = String(formData.get("document_path") ?? "").trim() || null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raceDate) || !meetingName || !sourceLabel) throw new Error("Vérifie la date, la réunion et la source du programme.");
  const { error } = await supabase.from("race_programs").upsert({
    race_date: raceDate,
    meeting_name: meetingName,
    hippodrome: hippodrome || null,
    source_label: sourceLabel,
    document_path: documentPath,
    published: true,
    created_by: user.id,
  } as never, { onConflict: "race_date" });
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function publishRaceAndTip(formData: FormData) {
  const { supabase } = await adminClient();
  const raceDate = String(formData.get("race_date") ?? "");
  const meetingName = String(formData.get("meeting_name") ?? "").trim();
  const hippodrome = String(formData.get("hippodrome") ?? "").trim();
  const raceNumber = Number(formData.get("race_number"));
  const raceTime = String(formData.get("race_time") ?? "");
  const discipline = String(formData.get("discipline") ?? "").trim();
  const betTypes = String(formData.get("bet_types") ?? "").split(",").map((value) => value.trim()).filter(Boolean);
  const picks = String(formData.get("picks") ?? "").split(/[\s,;]+/).map((value) => Number(value)).filter(Number.isInteger);
  const analysis = String(formData.get("analysis") ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raceDate) || !meetingName || !Number.isInteger(raceNumber) || raceNumber < 1 || !/^\d{2}:\d{2}$/.test(raceTime)) throw new Error("Vérifie les informations de la course.");
  if (!analysis || picks.length < 2 || new Set(picks).size !== picks.length || picks.some((value) => value < 1)) throw new Error("Ajoute une analyse et au moins deux numéros différents.");
  const { data: program, error: programError } = await supabase.from("race_programs").select("id").eq("race_date", raceDate).maybeSingle() as unknown as { data: { id: string } | null; error: { message: string } | null };
  if (programError || !program) throw new Error("Enregistre d’abord le programme officiel de cette date.");
  const { data: race, error: raceError } = await supabase.from("races").insert({
    meeting_name: meetingName,
    hippodrome: hippodrome || null,
    race_number: raceNumber,
    race_time: `${raceDate}T${raceTime}:00.000Z`,
    discipline: discipline || null,
    bet_types: betTypes,
    program_id: program.id,
    source_key: "manual",
    source_race_id: `${raceDate}-R${raceNumber}`,
    status: "draft",
  } as never).select("id").single() as unknown as { data: { id: string } | null; error: { message: string } | null };
  if (raceError || !race) throw new Error(raceError?.message ?? "Impossible de créer la course.");
  const { data: tip, error: tipError } = await supabase.from("tips").insert({
    race_id: race.id,
    tier: "subscriber",
    analysis,
    confidence: Math.min(5, Math.max(1, Number(formData.get("confidence")) || 3)),
  } as never).select("id").single() as unknown as { data: { id: string } | null; error: { message: string } | null };
  if (tipError || !tip) throw new Error(tipError?.message ?? "Impossible d’enregistrer le pronostic.");
  const { error: selectionsError } = await supabase.from("tip_selections").insert(picks.map((horseNumber, index) => ({
    tip_id: tip.id,
    horse_number: horseNumber,
    position: index + 1,
    role: index === 0 ? "base" as const : "associe" as const,
  })) as never);
  if (selectionsError) throw new Error(selectionsError.message);
  const { error: publishError } = await supabase.from("races").update({ status: "published", published_at: new Date().toISOString() } as never).eq("id", race.id);
  if (publishError) throw new Error(publishError.message);
  revalidatePath("/");
  revalidatePath("/admin");
}
