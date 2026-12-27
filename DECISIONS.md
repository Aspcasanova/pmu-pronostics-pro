# Décisions — Phase 1

- **Fuseau horaire** : les heures de course et le jour affiché suivent Africa/Dakar (UTC), sans dépendre du fuseau du navigateur.
- **RLS dès le socle** : les courses publiées sont publiques ; les tables de pronostics sont protégées dès maintenant par `has_access`. L'UI de phase 1 ne présente pas encore de pronostics ni de logique paywall.
- **Couverture de tier** : un pass subscriber couvre free et subscriber ; VIP couvre les trois tiers.
- **Audit** : `audit_log` est append-only côté application et lisible par l'admin. Les rôles client n'ont aucune permission d'écriture sur cette table.
- **Fixtures** : les trois utilisateurs SQL sont réservés au Supabase local. Les identifiants ne permettent pas une connexion par mot de passe ; phase 2 mettra en place le flux OTP.
- **Réunions** : le modèle ne comprend pas de table meetings dans le schéma fourni. Les données de démonstration portent donc le nom de réunion sur chaque course.
- **Offres** : les pronostics sont rédigés manuellement par l’administrateur après dépôt du programme officiel. Tarifs : 500 FCFA pour 24 h, 5 000 FCFA pour 30 jours et 12 000 FCFA pour 90 jours. L’activation de paiement reste à connecter à un compte marchand.
- **Supabase distant** : le projet `Turf Prive` a été créé dans l'organisation `FUTURE`, région `eu-west-3`, au tarif annoncé de 0 USD/mois. Les migrations `initial_schema` et `private_access_functions` sont appliquées. La base distante reste sans utilisateurs ni courses de démonstration.
- **Fonctions sensibles** : `has_access` et `is_admin` résident dans le schéma `private`, non exposé par PostgREST ; seuls les rôles nécessaires aux politiques RLS ont `USAGE` et `EXECUTE`.
