# Publication manuelle et tarifs

## Parcours éditeur

1. Connecte ton compte Google au site.
2. Après que l’utilisateur a été créé, attribue-lui le rôle `admin` une seule fois dans le SQL Editor Supabase :

```sql
update public.users
set role = 'admin'
where id = 'UUID_DE_TON_COMPTE_AUTH';
```

L’UUID se trouve dans Authentication → Users. Le rôle n’est pas dérivé du nom ou des métadonnées Google.

3. Ouvre `/admin`, charge le PDF ou l’image du programme officiel, choisis la date, la réunion et l’hippodrome, puis enregistre.
4. Pour chaque course, saisis l’heure de Dakar, le numéro, les paris, l’analyse et les numéros conseillés. Le pronostic et la course sont publiés ensemble.

Les documents sont conservés dans le bucket privé `official-programs`. Les règles Storage autorisent leur lecture aux administrateurs et aux utilisateurs ayant un abonnement actif. Les pronostics restent soumis à la RLS existante.

## Tarifs configurés

| Offre | Prix | Durée |
| --- | ---: | ---: |
| Pass du jour | 500 FCFA | 24 heures après activation |
| Mensuel | 5 000 FCFA | 30 jours |
| Trimestriel | 12 000 FCFA | 90 jours |

Les prix sont dans `public.plans` et la page `/offres` les présente. Aucun bouton ne prétend encaisser un paiement : il faut encore brancher un compte marchand et valider les paiements côté serveur avant de créer un abonnement actif.
