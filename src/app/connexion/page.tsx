import Link from "next/link";
import { ArrowLeft, CalendarDays, ShieldCheck } from "lucide-react";
import { GoogleSignIn } from "@/components/google-sign-in";

export const metadata = { title: "Connexion | PMU Pronostics PRO" };

export default function SignInPage() {
  return <main className="signin-page">
    <Link href="/" className="admin-back"><ArrowLeft size={16} /> Retour au programme</Link>
    <section className="signin-card">
      <span className="brand-mark signin-mark"><CalendarDays size={20} /></span>
      <span className="admin-kicker">TON ESPACE PRONOSTICS</span>
      <h1>Connecte-toi pour continuer.</h1>
      <p>Utilise ton compte Google pour accéder à ton compte PMU Pronostics PRO.</p>
      <GoogleSignIn />
      <div className="signin-divider"><span>Tu publies les pronostics ?</span></div>
      <Link className="signin-editor-link" href="/admin"><ShieldCheck size={15} /> Ouvrir l’espace éditeur</Link>
    </section>
  </main>;
}
