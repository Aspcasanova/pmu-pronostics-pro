# Turf Privé

Plateforme de pronostics hippiques PMU Pronostics PRO. L’éditeur charge le programme officiel du jour, saisit les courses et publie ses pronostics. Les pronostics sont protégés par l’accès abonné.

## Prérequis

- Node.js 20.9 ou plus récent
- npm
- Docker Desktop et Supabase CLI pour la base locale

## Démarrage

1. Installer les dépendances : `npm install`.
2. Lancer Next.js : `npm run dev`, puis ouvrir [http://localhost:3000](http://localhost:3000).

Le fichier `.env.local` est déjà configuré pour le projet Supabase distant **Turf Prive** en région Paris. Le schéma et ses migrations y sont appliqués. La base distante reste vide de données métier de démonstration ; les fixtures sont destinées au développement local.

Pour travailler en local, démarrer Supabase avec `npx supabase start`, remplacer les valeurs de `.env.local` par l'URL et la clé anon locales, puis lancer `npx supabase db reset`.

Les tarifs configurés sont le pass journalier à 500 FCFA, le mensuel à 5 000 FCFA et le trimestriel à 12 000 FCFA. L’espace éditeur est disponible sur `/admin`; le tableau de bord public liste les courses et n’affiche les pronostics qu’aux abonnés autorisés.

Après la première connexion Google avec ton compte, attribue-lui le rôle admin en exécutant le SQL indiqué dans `docs/manual-publishing-and-pricing.md`. Le paiement en ligne n’est pas encore branché : la page des offres affiche les tarifs, mais ne prélève aucun paiement et ne crée pas d’abonnement.

## Vérifications

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Sécurité du socle

Les courses publiées, verrouillées et réglées sont lisibles publiquement. Les pronostics et leurs sélections sont soumis à une fonction RLS d'accès abonnement. Les abonnements et paiements ne sont lisibles que par leur propriétaire ou un administrateur. Les mutations métier sont réservées au rôle admin ; les secrets de service ne sont pas utilisés par le navigateur.

## PWA

En production, le service worker est enregistré automatiquement. Il conserve les documents publics déjà visités pour une consultation hors ligne minimale ; les requêtes API et appels non-GET ne sont pas mis en cache.
