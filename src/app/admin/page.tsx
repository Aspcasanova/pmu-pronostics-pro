import Link from "next/link";
import { CalendarDays, ChevronLeft, ShieldCheck } from "lucide-react";
import { GoogleSignIn } from "@/components/google-sign-in";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProgramEditor } from "./program-editor";

export const dynamic = "force-dynamic";

function dakarDate() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Dakar", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <main className="admin-page"><p>Supabase n’est pas configuré.</p><Link href="/">Retour à l’accueil</Link></main>;
  const auth = supabase.auth as unknown as { getUser: () => Promise<{ data: { user: { id: string } | null } }> };
  const { data: { user } } = await auth.getUser();
  if (!user) return <main className="admin-page admin-gate"><Link href="/" className="admin-back"><ChevronLeft size={16} /> Accueil</Link><span className="admin-kicker">ESPACE ÉDITEUR</span><h1>Publie les courses du jour.</h1><p>Connecte-toi avec le compte Google qui possède le rôle administrateur.</p><GoogleSignIn next="/admin" /></main>;
  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle() as unknown as { data: { role: string } | null };
  if (profile?.role !== "admin") return <main className="admin-page admin-gate"><Link href="/" className="admin-back"><ChevronLeft size={16} /> Accueil</Link><span className="admin-kicker">DROITS ADMIN REQUIS</span><h1>Ton compte est connecté.</h1><p>Pour activer l’éditeur, attribue le rôle administrateur à ton compte dans Supabase. Le guide est joint au projet.</p><code>update public.users set role = &apos;admin&apos; where id = &apos;ID_DE_TON_COMPTE&apos;;</code></main>;

  const date = dakarDate();
  const { data: program } = await supabase.from("race_programs").select("id,meeting_name,hippodrome,document_path").eq("race_date", date).maybeSingle() as unknown as { data: { id: string; meeting_name: string; hippodrome: string | null; document_path: string | null } | null };
  const { data: races } = program
    ? await supabase.from("races").select("id,race_number,race_time,status").eq("program_id", program.id).order("race_number")
    : { data: [] as { id: string; race_number: number; race_time: string; status: string }[] };

  return <main className="admin-page">
    <header className="admin-top"><Link className="brand" href="/"><span className="brand-mark"><CalendarDays size={18} /></span><span className="brand-words">PMU <b>PRONOSTICS</b><small>ÉDITION DU JOUR</small></span></Link><Link href="/" className="admin-back"><ChevronLeft size={16} /> Voir le site</Link></header>
    <div className="admin-intro"><span className="admin-kicker"><ShieldCheck size={14} /> ÉDITEUR ADMINISTRATEUR · DAKAR</span><h1>Prépare les pronostics du jour.</h1><p>Charge ton programme officiel, saisis les courses et publie tes choix pour les abonnés.</p></div>
    <ProgramEditor date={date} meeting={program?.meeting_name ?? ""} hippodrome={program?.hippodrome ?? ""} documentPath={program?.document_path ?? ""} races={races ?? []} />
    <p className="admin-footnote">La publication protège les sélections derrière l’accès abonné. Vérifie le document source et les numéros avant de publier.</p>
  </main>;
}
