-- KC Club-App – Version 3.77.0
-- KC-CLUB-ZUGANG-GERAET (Wunsch Hansi 30.11.2026: „ich komme nicht an Dieters Handy, will die App aber auf sein Tablet bringen –
--   der Admin soll unter Umständen ein weiteres Gerät freischalten können“): Ein Mitglied darf künftig MEHRERE Geräte-Zugänge haben.
--   Der Admin schaltet ein weiteres Gerät frei (6-stelliger Code zum Eintippen am neuen Gerät ODER Zusatz-Link an die eigene Adresse),
--   OHNE dass der bisherige Link des Mitglieds und seine anderen Geräte ausgehen – sie bleiben angemeldet.
-- Wie bisher liegt NUR der SHA-256-Fingerabdruck des Schlüssels in der Datenbank, nie der Schlüssel selbst (KC-CLUB-ZUGANG).
-- Jeder Geräte-Zugang ist ein eigener Token (eigene Zeile). Zurückgezogen wird er mit dem Haupt-Zugang:
--   zugang_abschalten (Admin), andere_geraete_abmelden (Mitglied, „nur dieses Gerät behalten“) und link_erzeugen (ganz neuer Link)
--   löschen die Geräte-Zugänge der Person mit. Die Anmeldung ist additiv (erst Haupt-Zugang, dann Geräte-Zugang) – der heiße
--   Anmelde-Pfad (RPC kc_club_anmeldung) bleibt unverändert, damit bestehende Nutzer nicht betroffen sind.
-- Nur der Club-Server (service_role) liest und schreibt. Kein Zugriff für anon/authenticated (KC-SUPABASE-GRANTS).
-- Rückweg: drop table public.kc_club_zugang_geraete;
create table if not exists public.kc_club_zugang_geraete (
  token_hash text primary key,
  person_id text not null references kc_core_people(person_id) on delete cascade,
  aktiv boolean not null default true,
  erstellt_am timestamptz not null default now(),
  erstellt_von text,
  zuletzt_gesehen timestamptz,
  app_version text
);
create index if not exists kc_club_zugang_geraete_person on public.kc_club_zugang_geraete (person_id);
create index if not exists kc_club_zugang_geraete_aktiv on public.kc_club_zugang_geraete (token_hash) where aktiv;
alter table public.kc_club_zugang_geraete enable row level security;
revoke all on public.kc_club_zugang_geraete from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_zugang_geraete to service_role;
