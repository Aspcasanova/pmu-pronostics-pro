# Turf Privé

Socle de la plateforme de pronostics hippiques PMU Sénégal. Phase 1 : Next.js 15, Supabase, PWA, schéma/RLS, données locales de démonstration et accueil alimenté depuis les courses publiées du jour.

## Prérequis

- Node.js 20.9 ou plus récent
- npm
- Docker Desktop et Supabase CLI pour la base locale

## Démarrage

1. Installer les dépendances : `npm install`.
2. Lancer Next.js : `npm run dev`, puis ouvrir [http://localhost:3000](http://localhost:3000).

Le fichier `.env.local` est déjà configuré pour le projet Supabase distant **Turf Prive** en région Paris. Le schéma et ses migrations y sont appliqués. La base distante reste vide de données métier de démonstration ; les fixtures sont destinées au développement local.

Pour travailler en local, démarrer Supabase avec `npx supabase start`, remplacer les valeurs de `.env.local` par l'URL et la clé anon locales, puis lancer `npx supabase db reset`.

La seed fournit 3 réunions, 8 courses, 3 formules payantes, un compte admin et deux abonnés. Les courses du jour sont celles de la réunion de Dakar. Les identifiants de démo ne comportent pas de mot de passe exploitable ; l'authentification sera configurée dans la phase 2. Ne chargez pas ces comptes de démonstration sur une base de production.

## Vérifications

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Sécurité du socle

Les courses publiées, verrouillées et réglées sont lisibles publiquement. Les pronostics et leurs sélections sont soumis à une fonction RLS d'accès abonnement. Les abonnements et paiements ne sont lisibles que par leur propriétaire ou un administrateur. Les mutations métier sont réservées au rôle admin ; les secrets de service ne sont pas utilisés par le navigateur.

## PWA

En production, le service worker est enregistré automatiquement. Il conserve les documents publics déjà visités pour une consultation hors ligne minimale ; les requêtes API et appels non-GET ne sont pas mis en cache.
