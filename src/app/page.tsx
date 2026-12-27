import { Activity, ArrowUpRight, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Flag, Gauge, Info, MapPin, Search, ShieldCheck, Sparkles, Trophy, Users, Zap } from "lucide-react";
import Link from "next/link";
import { GoogleSignIn } from "@/components/google-sign-in";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export const dynamic = "force-dynamic";
type Race = Tables<"races">;
type Participant = {
  id: string; race_id: string; horse_number: number; finish_position: number | null; non_runner: boolean;
  odds: number | null; weight_kg: number | null; participant_stats: Record<string, unknown>;
  horses: { name: string; sex: string | null; birth_year: number | null; recent_form: string | null; career_stats: Record<string, unknown> } | null;
  jockey: { full_name: string; career_stats: Record<string, unknown> } | null;
  trainer: { full_name: string; career_stats: Record<string, unknown> } | null;
};
type VisibleTip = { id: string; race_id: string; analysis: string | null; confidence: number | null; tip_selections: { horse_number: number; position: number; role: string }[] };

function dakarDayBounds() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Dakar", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (key: string) => parts.find((part) => part.type === key)?.value ?? "";
  const day = `${get("year")}-${get("month")}-${get("day")}`;
  return { start: `${day}T00:00:00.000Z`, end: new Date(Date.parse(`${day}T00:00:00.000Z`) + 86_400_000).toISOString() };
}
function rangeBounds(period: "today" | "future" | "past") {
  const today = Date.parse(dakarDayBounds().start);
  const day = 86_400_000;
  if (period === "future") return { start: new Date(today + day).toISOString(), end: new Date(today + 31 * day).toISOString() };
  if (period === "past") return { start: new Date(today - 90 * day).toISOString(), end: new Date(today).toISOString() };
  return { start: new Date(today).toISOString(), end: new Date(today + day).toISOString() };
}
const time = (value: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Dakar", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
const dateLabel = (value: Date) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Dakar", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(value);
const number = (value: number) => new Intl.NumberFormat("fr-FR").format(value);
const compactStats = (stats: Record<string, unknown> | null | undefined) => Object.entries(stats ?? {}).filter(([, value]) => typeof value === "string" || typeof value === "number").slice(0, 2).map(([key, value]) => `${key.replaceAll("_", " ")} ${value}`).join(" · ");

export default async function HomePage({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const params = await searchParams;
  const period = params.periode === "avenir" ? "future" : params.periode === "passees" ? "past" : "today";
  const supabase = await createSupabaseServerClient();
  let races: Race[] = [];
  let participants: Participant[] = [];
  let visibleTips: VisibleTip[] = [];
  let isAdmin = false;
  let unavailable = !supabase;
  if (supabase) {
    const auth = supabase.auth as unknown as { getUser: () => Promise<{ data: { user: { id: string } | null } }> };
    const { data: { user } } = await auth.getUser();
    if (user) {
      const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle() as unknown as { data: { role: string } | null };
      isAdmin = profile?.role === "admin";
    }
    const { start, end } = rangeBounds(period);
    const result = await supabase.from("races").select("*").gte("race_time", start).lt("race_time", end).in("status", ["published", "locked", "settled"]).order("race_time");
    if (result.error) unavailable = true;
    else races = result.data;
    if (!unavailable && races.length) {
      const participantClient = supabase as unknown as { from: (table: string) => { select: (columns: string) => { in: (column: string, values: string[]) => Promise<{ data: Participant[] | null; error: { message: string } | null }> } } };
      const runnerResult = await participantClient.from("race_participants").select("id,race_id,horse_number,finish_position,non_runner,odds,weight_kg,participant_stats,horses(name,sex,birth_year,recent_form,career_stats),jockey:racing_people!race_participants_jockey_id_fkey(full_name,career_stats),trainer:racing_people!race_participants_trainer_id_fkey(full_name,career_stats)").in("race_id", races.map((race) => race.id));
      if (runnerResult.error) unavailable = true;
      else participants = runnerResult.data ?? [];
      const tipClient = supabase as unknown as { from: (table: string) => { select: (columns: string) => { in: (column: string, values: string[]) => Promise<{ data: VisibleTip[] | null; error: { message: string } | null }> } } };
      const tipsResult = await tipClient.from("tips").select("id,race_id,analysis,confidence,tip_selections(horse_number,position,role)").in("race_id", races.map((race) => race.id));
      if (tipsResult.error) unavailable = true;
      else visibleTips = tipsResult.data ?? [];
    }
  }
  const participantsByRace = new Map<string, Participant[]>();
  for (const runner of participants) participantsByRace.set(runner.race_id, [...(participantsByRace.get(runner.race_id) ?? []), runner]);
  const tipsByRace = new Map(visibleTips.map((tip) => [tip.race_id, tip]));
  const live = races.filter((race) => race.status === "locked").length;
  const official = races.filter((race) => race.status === "settled" && race.official_arrival?.length).length;

  return <main className="app-shell">
    <aside className="sidebar">
      <Link className="brand" href="/" aria-label="PMU Pronostics PRO, accueil"><span className="brand-mark"><Flag size={19} fill="currentColor" /></span><span className="brand-words">PMU <b>PRONOSTICS</b><small>PRO</small></span></Link>
      <div className="side-label">ESPACE COURSES</div>
      <nav className="side-nav" aria-label="Navigation principale">
        <a className="side-link active" href="#courses"><CalendarDays size={18} /> Programme <span className="side-count">{races.length}</span></a>
        <Link className="side-link" href="/connexion"><Users size={18} /> Connexion Google</Link>
        <Link className="side-link" href="/offres"><Sparkles size={18} /> Accès & tarifs</Link>
        <Link className="side-link" href="/admin"><ShieldCheck size={18} /> Espace éditeur{isAdmin ? " · Admin" : ""}</Link>
        <a className="side-link" href="#arrivees"><Trophy size={18} /> Arrivées</a>
        <a className="side-link" href="#analyses"><Activity size={18} /> Analyses & stats</a>
      </nav>
      <div className="sidebar-spacer" />
      <div className="side-data-card"><span className="side-data-icon"><ShieldCheck size={17} /></span><div><b>Infos vérifiées</b><small>Source et statut affichés</small></div></div>
      <div className="sidebar-foot">INFORMATION HIPPIQUE · 18+</div>
    </aside>

    <div className="main-column">
      <header className="topbar">
        <div className="mobile-brand"><span className="brand-mark"><Flag size={17} fill="currentColor" /></span> PMU <b>PRONOSTICS PRO</b></div>
        <div className="topbar-location"><span className="location-dot" /> DAKAR, SÉNÉGAL <span className="topbar-sep">/</span> <span>ESPACE TURF</span></div>
        <div className="topbar-actions"><Link className="offers-top-link" href="/offres">Tarifs</Link><button aria-label="Rechercher" className="icon-button"><Search size={17} /></button><GoogleSignIn /></div>
      </header>

      <div className="content-wrap">
        <section className="welcome-row">
          <div><div className="eyebrow"><span className="live-dot" /> VOTRE RENDEZ-VOUS HIPPIQUE</div><h1>La course se prépare<br /><em>dans les détails.</em></h1><p>Programmes officiels et pronostics publiés chaque jour par l’éditeur.</p><div className="welcome-actions"><Link className="welcome-primary" href="/connexion">Se connecter avec Google</Link><Link href="/offres">Voir les tarifs</Link><Link href="/admin">Publier un programme</Link></div></div>
          <div className="date-widget"><span className="date-icon"><CalendarDays size={17} /></span><div><small>{period === "future" ? "À VENIR · 30 JOURS" : period === "past" ? "HISTORIQUE · 90 JOURS" : "AUJOURD’HUI"}</small><b>{period === "today" ? dateLabel(new Date()) : period === "future" ? "Prochaines réunions" : "Courses précédentes"}</b><span>Heure locale · Dakar (GMT)</span></div><ChevronDown size={16} /></div>
        </section>

        <section className="stats-row" aria-label="Indicateurs du jour">
          <article className="stat-card"><span className="stat-icon stat-green"><CalendarDays size={18} /></span><div><small>{period === "future" ? "COURSES À VENIR" : period === "past" ? "COURSES PASSÉES" : "COURSES AU PROGRAMME"}</small><b>{number(races.length)}</b><span>{period === "future" ? "sur les 30 prochains jours" : period === "past" ? "sur les 90 derniers jours" : "publiées aujourd’hui"}</span></div><span className="stat-trend"><ArrowUpRight size={15} /></span></article>
          <article className="stat-card"><span className="stat-icon stat-amber"><Gauge size={18} /></span><div><small>EN COURS / CLÔTURÉES</small><b>{number(live)}</b><span>départs déjà verrouillés</span></div><span className="stat-trend muted"><Clock3 size={15} /></span></article>
          <article className="stat-card"><span className="stat-icon stat-blue"><Trophy size={18} /></span><div><small>ARRIVÉES OFFICIELLES</small><b>{number(official)}</b><span>confirmées par la source</span></div><span className="stat-trend"><CircleCheck size={15} /></span></article>
        </section>

        <section className="races-panel" id="courses">
          <div className="panel-heading"><div><div className="section-kicker">LE PROGRAMME DU JOUR</div><h2>Les réunions & courses</h2><p>Consultez les partants, leurs entourages et leurs dernières performances.</p></div><button className="filter-button"><span className="filter-dot" /> Toutes les courses <ChevronDown size={15} /></button></div>
          <nav className="period-tabs" aria-label="Période des courses"><Link className={period === "today" ? "period-tab selected" : "period-tab"} href="/?periode=jour">Aujourd’hui</Link><Link className={period === "future" ? "period-tab selected" : "period-tab"} href="/?periode=avenir">À venir · 30 j</Link><Link className={period === "past" ? "period-tab selected" : "period-tab"} href="/?periode=passees">Passées · 90 j</Link></nav>
          <div className="race-toolbar"><span>COURSES <b>{String(races.length).padStart(2, "0")}</b></span><span>HEURE DE DAKAR</span></div>
          {unavailable && <div className="notice" role="status"><Info size={17} /> Connexion à la base indisponible. Vérifiez la configuration Supabase avant d’afficher les données du jour.</div>}
          {!unavailable && races.length === 0 && <div className="empty-dashboard"><div className="empty-art"><span className="empty-art-circle"><CalendarDays size={27} /></span><span className="empty-art-line" /><span className="empty-art-dot" /></div><div><span className="empty-kicker">PROGRAMME À VENIR</span><h3>Les courses du jour apparaîtront ici</h3><p>Aucune course n’a encore été publiée pour cette date. Les fiches incluront les partants, jockeys, entraîneurs, performances et le statut des arrivées.</p><div className="source-note"><ShieldCheck size={15} /> Arrivée marquée officielle uniquement après confirmation de la source</div></div><span className="empty-date">{new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Dakar", day: "2-digit", month: "short" }).format(new Date()).toUpperCase()}</span></div>}
          <div className="race-list">
            {races.map((race) => <details className="race-card" key={race.id}>
              <summary><span className="race-time"><Clock3 size={16} /><b>{time(race.race_time)}</b></span><span className="race-summary-main"><span className="meeting-line"><b>{race.meeting_name}</b><span className="race-number">R{String(race.race_number).padStart(2, "0")}</span></span><span className="race-meta"><MapPin size={13} />{race.hippodrome ?? "Hippodrome à préciser"}<i />{race.discipline ?? "Course hippique"}<i />{race.bet_types?.join(" · ") || "Programme"}</span></span><span className={`status-pill status-${race.status}`}>{race.status === "settled" ? (race.result_state === "official" ? <><CircleCheck size={13} /> ARRIVÉE OFFICIELLE</> : "RÉSULTAT À CONFIRMER") : race.status === "locked" ? <><span className="status-blink" /> DÉPART CLÔTURÉ</> : "PARTANTS À VENIR"}</span><span className="race-expand"><ChevronDown size={17} /></span></summary>
              <div className="race-details"><div className="details-heading"><span><Users size={15} /> PARTANTS & ENTOURAGE</span><small>{race.result_state === "official" ? `ARRIVÉE · ${race.official_arrival?.join(" – ") ?? ""}` : `${participantsByRace.get(race.id)?.length ?? 0} PARTANTS RÉFÉRENCÉS`}</small></div>{participantsByRace.get(race.id)?.length ? <div className="runner-grid">{participantsByRace.get(race.id)?.map((runner) => <article className={`runner-card${runner.non_runner ? " runner-scratched" : ""}`} key={runner.id}><span className="runner-number">{String(runner.horse_number).padStart(2, "0")}</span><div className="runner-body"><div className="runner-title"><b>{runner.horses?.name ?? "Cheval à préciser"}</b>{runner.finish_position && <span className="runner-finish">ARR. {runner.finish_position}</span>}{runner.non_runner && <span className="runner-finish">NON PARTANT</span>}</div><div className="runner-facts">{runner.horses?.sex ?? ""}{runner.horses?.birth_year ? ` · ${new Date().getFullYear() - runner.horses.birth_year} ans` : ""}{runner.weight_kg ? ` · ${runner.weight_kg} kg` : ""}{runner.odds ? ` · cote ${runner.odds}` : ""}</div><div className="runner-team"><span><small>JOCKEY · {compactStats(runner.jockey?.career_stats) || "STATS À VENIR"}</small>{runner.jockey?.full_name ?? "—"}</span><span><small>ENTRAÎNEUR · {compactStats(runner.trainer?.career_stats) || "STATS À VENIR"}</small>{runner.trainer?.full_name ?? "—"}</span></div>{runner.horses?.recent_form && <div className="runner-form"><span>FORME</span>{runner.horses.recent_form}</div>}</div><div className="runner-stats">{Object.entries(runner.horses?.career_stats ?? {}).slice(0, 2).map(([label, value]) => <span key={label}><small>{label.replaceAll("_", " ")}</small><b>{typeof value === "string" || typeof value === "number" ? value : "—"}</b></span>)}</div></article>)}</div> : <div className="participant-placeholder"><span className="horse-silhouette">♞</span><div><b>Fiches chevaux et statistiques</b><p>Les fiches apparaîtront ici quand elles seront saisies avec le programme officiel.</p></div><ChevronRight size={16} /></div>}<div className="source-strip"><ShieldCheck size={14} /> Source du programme : {race.source_key ?? "non renseignée"} <span>·</span> {race.result_state === "official" ? `Arrivée confirmée${race.result_source ? ` via ${race.result_source}` : ""}` : "Arrivée non définitive"}</div>
                {tipsByRace.get(race.id) ? <section className="tip-reveal"><div className="tip-reveal-head"><span><Sparkles size={15} /> PRONOSTIC DE L’ÉDITEUR</span><small>Confiance {tipsByRace.get(race.id)?.confidence ?? "—"}/5</small></div><div className="tip-numbers">{tipsByRace.get(race.id)?.tip_selections.sort((a,b)=>a.position-b.position).map((selection) => <b key={selection.position}>{String(selection.horse_number).padStart(2,"0")}</b>)}</div><p>{tipsByRace.get(race.id)?.analysis}</p></section> : <section className="tip-locked"><div><b>Pronostic réservé aux abonnés</b><small>Pass du jour dès 500 FCFA · Mensuel 5 000 · Trimestriel 12 000</small></div><Link href="/offres">Voir les accès <ChevronRight size={14} /></Link></section>}
              </div>
            </details>)}
          </div>
          <div id="arrivees" className="arrival-foot"><span><Trophy size={16} /></span><div><b>Des résultats clairs, au bon moment.</b><small>Les classements provisoires restent signalés comme tels. Une arrivée passe en officielle après validation du flux source.</small></div><span className="arrival-count">{official} <small>OFFICIELLES</small></span></div>
        </section>

        <section id="analyses" className="insight-band"><div className="insight-mark"><Sparkles size={19} /></div><div><span className="section-kicker">UNE LECTURE PLUS COMPLÈTE</span><h2>Chaque partant a son histoire.</h2><p>Forme récente, résultats de carrière, jockey, entraîneur et statistiques contextualisées sur la fiche course.</p></div><div className="insight-sources"><span><Zap size={14} /> Mise à jour planifiée</span><small>PMU · France Galop · LeTROT</small><small className="not-connected">Flux autorisés à connecter</small></div></section>
        <footer className="site-footer"><span>© {new Date().getFullYear()} PMU Pronostics PRO</span><span>Les pronostics sont une information et ne garantissent aucun gain.</span><span className="age-mark">18+</span></footer>
      </div>
    </div>
  </main>;
}
