-- KC-CLUB-WEIHNACHTSGRUSS (Wunsch Hansi 22.12.2026: „Weihnachtskarte bzw. Gruß versenden. Jedes Mitglied kann Weihnachtskarte oder nur Wünsche versenden.
-- Auswahl von Kartenvorlagen, Spruch auswählen, Empfänger auswählen – alle, nur bestimmte, nur Gruppen – und das in die Laufschrift aufnehmen“;
-- Antworten: „jeder darf an alle senden, Laufschrift einzelne Grüße auch, aber nur für den einzelnen Empfänger, Zeitraum 15.12. bis 01.01., ein Gruß an alle
-- pro Tag ist OK, Sprüche OK“).
-- Eine Zeile je Empfänger (Push, „Meine Weihnachtspost“, Laufschrift nur beim Empfänger). Nur der Club-Server (service_role); RLS an, keine Rechte für
-- anon/authenticated (KC-SUPABASE-GRANTS, KICC-Vertrag Regel 20). Gespiegelt und gesichert. Nur additiv, wiederholbar.
-- Rückweg: drop table public.kc_club_weihnachtsgruss; delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_weihnachtsgruss';
--          delete from public.kc_neon_resume_tables where table_name = 'kc_club_weihnachtsgruss';
create table if not exists public.kc_club_weihnachtsgruss (
  id uuid primary key default gen_random_uuid(),
  saison int not null,                 -- Jahr des Dezembers (ein Gruß vom 01.01. zählt zur Saison davor)
  sendung uuid not null,               -- gemeinsame Kennung aller Zeilen eines Versands
  von text not null references public.kc_core_people(person_id),
  an text not null references public.kc_core_people(person_id),
  an_alle boolean not null default false,
  vorlage text not null check (vorlage ~ '^[a-z0-9]{2,20}$'),
  titel text not null check (char_length(titel) between 1 and 80),
  text text not null check (char_length(text) between 1 and 400),
  erstellt timestamptz not null default now(),
  gesehen_am timestamptz,
  danke_am timestamptz,
  check (von <> an)
);
create index if not exists kc_club_weihnachtsgruss_an on public.kc_club_weihnachtsgruss (an, saison, erstellt desc);
create index if not exists kc_club_weihnachtsgruss_von on public.kc_club_weihnachtsgruss (von, saison, erstellt desc);
alter table public.kc_club_weihnachtsgruss enable row level security;
revoke all on public.kc_club_weihnachtsgruss from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_weihnachtsgruss to service_role;
comment on table public.kc_club_weihnachtsgruss is 'KC-CLUB-WEIHNACHTSGRUSS: Weihnachtskarten/-grüße von Mitglied an Mitglied (je Empfänger eine Zeile)';
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_weihnachtsgruss', 'Club-App', 'normal', false, true, true, 'KC-CLUB-WEIHNACHTSGRUSS: Weihnachtskarten und -grüße (22.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_weihnachtsgruss') on conflict (table_name) do nothing;
