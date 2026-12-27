"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { publishRaceAndTip, saveProgram } from "./actions";

export function ProgramEditor({ date, meeting = "", hippodrome = "", documentPath = "", races }: {
  date: string; meeting?: string; hippodrome?: string; documentPath?: string;
  races: { id: string; race_number: number; race_time: string; status: string }[];
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [storedPath, setStoredPath] = useState(documentPath);
  const [currentDate, setCurrentDate] = useState(date);
  const [currentMeeting, setCurrentMeeting] = useState(meeting);
  const [currentHippodrome, setCurrentHippodrome] = useState(hippodrome);

  async function onProgramSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const file = values.get("official_file");
    setBusy(true); setMessage("");
    try {
      let path = storedPath;
      if (file instanceof File && file.size > 0) {
        if (file.size > 20 * 1024 * 1024) throw new Error("Le fichier doit faire 20 Mo maximum.");
        const safeName = file.name.replace(/[^\p{L}\p{N}._-]+/gu, "-");
        path = `${date}/${crypto.randomUUID()}-${safeName}`;
        const { error } = await createSupabaseBrowserClient().storage.from("official-programs").upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw new Error(error.message);
        setStoredPath(path);
      }
      setCurrentDate(String(values.get("race_date") ?? date));
      setCurrentMeeting(String(values.get("meeting_name") ?? "").trim());
      setCurrentHippodrome(String(values.get("hippodrome") ?? "").trim());
      const payload = new FormData();
      for (const key of ["race_date", "meeting_name", "hippodrome", "source_label"]) payload.set(key, String(values.get(key) ?? ""));
      payload.set("document_path", path);
      await saveProgram(payload);
      setMessage("Programme officiel enregistré.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Enregistrement impossible.");
    } finally { setBusy(false); }
  }

  return <div className="admin-workspace">
    <section className="admin-card">
      <div className="admin-card-title"><span>01</span><div><h2>Programme officiel</h2><p>Charge le PDF ou l’image source puis renseigne la réunion.</p></div></div>
      <form className="admin-form" onSubmit={onProgramSubmit}>
        <label>Date de course<input name="race_date" type="date" defaultValue={date} required /></label>
        <label>Réunion<input name="meeting_name" defaultValue={meeting} placeholder="Ex. Réunion de Dakar" required /></label>
        <label>Hippodrome<input name="hippodrome" defaultValue={hippodrome} placeholder="Hippodrome" /></label>
        <label>Source affichée<input name="source_label" defaultValue="Programme officiel" required /></label>
        <label className="file-field">Document officiel (PDF, JPG, PNG ou WEBP)<input name="official_file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" /></label>
        <button className="admin-primary" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le programme"}</button>
        {storedPath && <small className="admin-file-status">Document déjà chargé pour cette journée.</small>}
      </form>
      {message && <p className="admin-message" role="status">{message}</p>}
    </section>

    <section className="admin-card">
      <div className="admin-card-title"><span>02</span><div><h2>Course et pronostic</h2><p>Le pronostic est publié avec la course et visible aux abonnés.</p></div></div>
      <form className="admin-form" action={publishRaceAndTip}>
        <input type="hidden" name="race_date" value={currentDate} />
        <input type="hidden" name="meeting_name" value={currentMeeting} />
        <input type="hidden" name="hippodrome" value={currentHippodrome} />
        <label>Numéro de course<input name="race_number" type="number" min="1" placeholder="1" required /></label>
        <label>Heure de départ (Dakar)<input name="race_time" type="time" required /></label>
        <label>Discipline<input name="discipline" placeholder="Trot, galop…" /></label>
        <label>Paris proposés<input name="bet_types" placeholder="Quinté+, Tiercé" /></label>
        <label className="admin-wide">Numéros conseillés<input name="picks" placeholder="Ex. 4, 8, 2, 11, 6" required /></label>
        <label>Confiance (1 à 5)<select name="confidence" defaultValue="3"><option value="1">1 · prudente</option><option value="2">2</option><option value="3">3 · moyenne</option><option value="4">4</option><option value="5">5 · forte</option></select></label>
        <label className="admin-wide">Analyse<textarea name="analysis" rows={4} placeholder="Explique les bases, les associés et les outsiders." required /></label>
        <button className="admin-primary" disabled={!currentMeeting}>Publier la course et le pronostic</button>
      </form>
      {!currentMeeting && <p className="admin-message">Enregistre d’abord le programme avec le nom de la réunion.</p>}
    </section>

    <section className="admin-card admin-current">
      <div className="admin-card-title"><span>03</span><div><h2>Courses de cette journée</h2><p>{races.length} course{races.length === 1 ? "" : "s"} enregistrée{races.length === 1 ? "" : "s"}.</p></div></div>
      {races.length ? <ul>{races.map((race) => <li key={race.id}><b>R{String(race.race_number).padStart(2, "0")}</b><span>{new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Dakar", hour: "2-digit", minute: "2-digit" }).format(new Date(race.race_time))}</span><small>{race.status === "published" ? "Publié" : "Brouillon"}</small></li>)}</ul> : <p>Aucune course saisie pour aujourd’hui.</p>}
    </section>
  </div>;
}
