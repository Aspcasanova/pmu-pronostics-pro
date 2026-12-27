import Link from "next/link";
import { ArrowLeft, Check, Clock3, ShieldCheck, Sparkles } from "lucide-react";
import { GoogleSignIn } from "@/components/google-sign-in";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const offers = [
  { code: "journalier", name: "Pass du jour", price: 500, duration: "24 heures", description: "Les pronostics de la journée choisie.", featured: true },
  { code: "mensuel", name: "Mensuel", price: 5000, duration: "30 jours", description: "Un mois complet de pronostics quotidiens.", featured: false },
  { code: "trimestriel", name: "Trimestriel", price: 12000, duration: "90 jours", description: "Trois mois d’accès aux pronostics.", featured: false },
];

export default async function OffersPage() {
  const supabase = await createSupabaseServerClient();
  const { data: plans } = (supabase ? await supabase.from("plans").select("code,price_xof,duration_days") : { data: null }) as unknown as { data: { code: string; price_xof: number; duration_days: number }[] | null };
  const verifiedOffers = offers.map((offer) => ({ ...offer, active: plans?.some((plan) => plan.code === offer.code && plan.price_xof === offer.price) ?? false }));
  return <main className="offers-page">
    <Link href="/" className="admin-back"><ArrowLeft size={16} /> Retour aux courses</Link>
    <header className="offers-heading"><span className="admin-kicker"><Sparkles size={14} /> LES PRONOSTICS PMU PRONOSTICS PRO</span><h1>Choisis ton accès.</h1><p>Pronostics préparés à partir du programme officiel publié pour chaque journée.</p></header>
    <div className="offer-grid">{verifiedOffers.map((offer) => <article className={`offer-card${offer.featured ? " offer-featured" : ""}`} key={offer.code}>
      {offer.featured && <span className="offer-tag">À LA JOURNÉE</span>}
      <span className="offer-name">{offer.name}</span><div className="offer-price">{offer.price.toLocaleString("fr-FR")} <small>FCFA</small></div><span className="offer-duration"><Clock3 size={14} /> {offer.duration}</span><p>{offer.description}</p><div className="offer-benefit"><Check size={15} /> Pronostics publiés par l’éditeur</div><div className="offer-benefit"><Check size={15} /> Accès protégé à ton compte</div>
      <div className="offer-action">{offer.active ? <span className="offer-ready">Tarif configuré</span> : <span className="offer-ready offer-unavailable">Offre en préparation</span>}</div>
    </article>)}</div>
    <section className="offer-note"><ShieldCheck size={18} /><p>Le paiement mobile doit être relié au compte marchand avant l’achat en ligne. Les prix sont affichés en FCFA; aucun paiement n’est prélevé sur cette page.</p></section>
    <div className="offer-login"><span>Pour consulter tes pronostics, connecte ton compte.</span><GoogleSignIn /></div>
  </main>;
}
