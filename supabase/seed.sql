-- Fixtures réservées à Supabase local. Identifiants de démonstration sans mot de passe exploitable.
insert into auth.users (id,aud,role,email,encrypted_password,email_confirmed_at,phone,phone_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('10000000-0000-4000-8000-000000000001','authenticated','authenticated','admin@turf.local','',now(),'+221700000001',now(),'{"provider":"phone","providers":["phone"]}'::jsonb,'{"display_name":"Admin Turf"}'::jsonb,now(),now()),
 ('10000000-0000-4000-8000-000000000002','authenticated','authenticated','abonnee1@turf.local','',now(),'+221700000002',now(),'{"provider":"phone","providers":["phone"]}'::jsonb,'{"display_name":"Abonné Démo"}'::jsonb,now(),now()),
 ('10000000-0000-4000-8000-000000000003','authenticated','authenticated','abonnee2@turf.local','',now(),'+221700000003',now(),'{"provider":"phone","providers":["phone"]}'::jsonb,'{"display_name":"Abonnée Démo"}'::jsonb,now(),now())
on conflict (id) do nothing;

insert into public.users (id,phone,email,display_name,role)
values
 ('10000000-0000-4000-8000-000000000001','+221700000001','admin@turf.local','Admin Turf','admin'),
 ('10000000-0000-4000-8000-000000000002','+221700000002','abonnee1@turf.local','Abonné Démo','user'),
 ('10000000-0000-4000-8000-000000000003','+221700000003','abonnee2@turf.local','Abonnée Démo','user')
on conflict (id) do update set phone=excluded.phone,email=excluded.email,display_name=excluded.display_name,role=excluded.role;

insert into public.plans (id,code,label,price_xof,duration_days,tier) values
 ('20000000-0000-4000-8000-000000000001','mensuel','Abonné · 30 jours',5000,30,'subscriber'),
 ('20000000-0000-4000-8000-000000000002','trimestriel','Abonné · 90 jours',12000,90,'subscriber'),
 ('20000000-0000-4000-8000-000000000003','vip-mensuel','VIP · 30 jours',15000,30,'vip')
on conflict (code) do update set label=excluded.label,price_xof=excluded.price_xof,duration_days=excluded.duration_days,tier=excluded.tier;

insert into public.races (id,meeting_name,hippodrome,race_number,race_time,discipline,bet_types,status,published_at)
values
 ('30000000-0000-4000-8000-000000000001','Réunion de Dakar','Hippodrome de Dakar',1,(current_date + time '14:00') at time zone 'Africa/Dakar','Trot','{Quinté,Tiercé,Couplé}','published',now()),
 ('30000000-0000-4000-8000-000000000002','Réunion de Dakar','Hippodrome de Dakar',2,(current_date + time '14:35') at time zone 'Africa/Dakar','Trot','{Tiercé,Couplé}','published',now()),
 ('30000000-0000-4000-8000-000000000003','Réunion de Dakar','Hippodrome de Dakar',3,(current_date + time '15:10') at time zone 'Africa/Dakar','Trot','{Quinté,Tiercé}','published',now()),
 ('30000000-0000-4000-8000-000000000004','Réunion de Thiès','Hippodrome de Thiès',1,((current_date - 1) + time '14:00') at time zone 'Africa/Dakar','Trot','{Quinté,Tiercé}','settled',now()),
 ('30000000-0000-4000-8000-000000000005','Réunion de Thiès','Hippodrome de Thiès',2,((current_date - 1) + time '14:40') at time zone 'Africa/Dakar','Trot','{Tiercé,Couplé}','settled',now()),
 ('30000000-0000-4000-8000-000000000006','Réunion de Thiès','Hippodrome de Thiès',3,((current_date - 1) + time '15:20') at time zone 'Africa/Dakar','Trot','{Quinté}','settled',now()),
 ('30000000-0000-4000-8000-000000000007','Réunion de Saint-Louis','Hippodrome de Saint-Louis',1,((current_date + 1) + time '14:15') at time zone 'Africa/Dakar','Trot','{Quinté,Tiercé}','published',now()),
 ('30000000-0000-4000-8000-000000000008','Réunion de Saint-Louis','Hippodrome de Saint-Louis',2,((current_date + 1) + time '15:00') at time zone 'Africa/Dakar','Trot','{Tiercé,Couplé}','published',now())
on conflict (id) do update set meeting_name=excluded.meeting_name,hippodrome=excluded.hippodrome,race_number=excluded.race_number,race_time=excluded.race_time,discipline=excluded.discipline,bet_types=excluded.bet_types,status=excluded.status,published_at=excluded.published_at;

insert into public.subscriptions (id,user_id,plan_id,status,started_at,expires_at)
values
 ('40000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000001','active',now()-interval '5 days',now()+interval '25 days'),
 ('40000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003','20000000-0000-4000-8000-000000000003','active',now()-interval '3 days',now()+interval '27 days')
on conflict (id) do update set status=excluded.status,started_at=excluded.started_at,expires_at=excluded.expires_at;
