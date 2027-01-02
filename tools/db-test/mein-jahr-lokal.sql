-- KC-CLUB-MEIN-JAHR: lokaler Test auf leerer Datenbank, nur erfundene Personen, keine Echtdaten. Rollen service_role, anon, authenticated müssen da sein.
--   createdb mj && psql -v ON_ERROR_STOP=1 -d mj -f tools/db-test/mein-jahr-lokal.sql      → am Ende „ERGEBNIS: GRÜN“
\set QUIET 1
set client_min_messages = warning;
create table public.kc_core_people(person_id text primary key);
create table public.kc_communication_threads(id uuid primary key);
create table public.kc_communication_messages(id uuid primary key default gen_random_uuid(), thread_id uuid, sender_person_id text, created_at timestamptz);
create table public.kc_communication_thread_participants(thread_id uuid, person_id text, joined_at timestamptz);
create table public.kc_communication_attachments(id uuid primary key, mime_type text);
create table public.kc_communication_message_attachments(message_id uuid, attachment_id uuid);
create table public.kc_club_gruppen(thread_id uuid);
create table public.kc_club_treffen(id uuid primary key default gen_random_uuid(), erstellt_von text, erstellt_am timestamptz default now(), beginn timestamptz, status text default 'geplant', art text);
create table public.kc_club_teilnahme(treffen_id uuid, person_id text, antwort text);
create table public.kc_club_vorschlaege(id uuid primary key default gen_random_uuid(), art text, erstellt_am timestamptz, ziel_ids text[]);
create table public.kc_club_stimmen(vorschlag_id uuid, person_id text);
create table public.kc_club_terminumfrage_antworten(option_id uuid, person_id text, geaendert_am timestamptz);
create table public.kc_club_terminumfrage_optionen(id uuid, umfrage_id uuid);
create table public.kc_club_pinnwand(person_id text, erstellt_am timestamptz);
create table public.kc_club_anruf(von text, an text, angenommen_am timestamptz, beendet_am timestamptz, erstellt_am timestamptz);
create table public.kc_club_protokoll(person_id text, aktion text, zeit timestamptz);
create table public.kc_dp_push_deliveries(person_id text, opened_at timestamptz, created_at timestamptz);
create table public.kc_club_zugang(person_id text, app_version text, zuletzt_gesehen timestamptz, aktiv boolean);
create table public.kc_club_garten(person_id text primary key, pflanzen jsonb not null default '[]');
create table public.kc_db_mirror_table_rules(table_name text primary key, area text, sensitivity text, realtime_allowed boolean, mirror_enabled boolean, backup_enabled boolean, note text);
create table public.kc_neon_resume_tables(table_name text primary key);
\ir ../../supabase/migrations/20261108_kc_club_nutzung_person.sql
\ir ../../supabase/migrations/20261231_kc_club_mein_jahr.sql
\ir ../../supabase/migrations/20261231_kc_club_mein_jahr.sql
insert into public.kc_core_people values ('ALT');
insert into public.kc_club_jahresrueckblick(person_id, jahr, daten) values ('ALT', 2031, '{"geschrieben":7}');
insert into public.kc_club_garten values ('ALT', '[{"gesaet":"2031-05-01T10:00:00Z"}]');
\ir ../../supabase/migrations/20270102_kc_club_mein_jahr_garten.sql
update public.kc_club_garten set pflanzen = '[]' where person_id = 'ALT';
\ir ../../supabase/migrations/20270102_kc_club_mein_jahr_garten.sql
do $$ begin assert (select daten from public.kc_club_jahresrueckblick where person_id = 'ALT') = '{"geschrieben":7,"garten":[1,1]}'::jsonb, 'festes Blatt: nur Feld garten ergänzt, beim zweiten Mal unverändert'; end $$;
delete from public.kc_club_jahresrueckblick; delete from public.kc_club_garten;
insert into kc_core_people values ('A'), ('B'), ('C'), ('GAST');
insert into kc_communication_threads values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
insert into kc_communication_thread_participants values ('00000000-0000-0000-0000-000000000001', 'A', '2026-09-28'), ('00000000-0000-0000-0000-000000000001', 'B', '2026-09-28'),
  ('00000000-0000-0000-0000-000000000001', 'C', '2026-11-15'), ('00000000-0000-0000-0000-000000000002', 'B', '2026-09-28'), ('00000000-0000-0000-0000-000000000002', 'C', '2026-09-28');
insert into kc_communication_messages(thread_id, sender_person_id, created_at) values
  ('00000000-0000-0000-0000-000000000001', 'A', '2026-10-05 12:00+02'), ('00000000-0000-0000-0000-000000000001', 'A', '2026-12-31 23:59+01'),
  ('00000000-0000-0000-0000-000000000001', 'A', '2027-01-01 00:01+01'),   -- neues Jahr: zählt nicht
  ('00000000-0000-0000-0000-000000000001', 'A', '2026-09-01 12:00+02'),   -- vor dem Start der App: zählt nicht
  ('00000000-0000-0000-0000-000000000001', 'B', '2026-11-20 12:00+01'), ('00000000-0000-0000-0000-000000000002', 'B', '2026-11-21 12:00+01'),
  ('00000000-0000-0000-0000-000000000001', 'GAST', '2026-11-22 12:00+01'); -- kein Mitglied: zählt nicht
insert into kc_club_nutzung_person(person_id, tag, sichtbar_s, bereiche, stunden) values ('A', '2026-11-10', 3600, '{"termine":3,"chat":5}', '{"19":6,"8":2}'), ('A', '2026-12-31', 1800, '{"termine":1}', '{"8":1}'),
  ('B', '2026-11-10', 7200, '{"spiele":2}', '{"20":2}'), ('A', '2027-01-01', 999, '{"spiele":9}', '{}'), ('GAST', '2026-11-10', 5000, '{}', '{}');
insert into kc_club_protokoll values ('A', 'app_start', '2026-10-06 09:00+02'), ('A', 'diagnose_start', '2026-11-10 09:00+01');
insert into kc_club_treffen(beginn) values ('2026-10-30 18:00+01'), ('2026-11-27 18:00+01'), ('2026-03-01 18:00+01');
insert into kc_club_teilnahme select id, 'A', 'ja' from kc_club_treffen where beginn > '2026-11-01';
insert into kc_club_anruf values ('A', 'B', '2026-11-01 10:00+01', '2026-11-01 10:12+01', '2026-11-01 09:59+01');
insert into kc_club_garten values ('A', '[{"gesaet":"2026-11-10T10:00:00Z"},{"gesaet":"2026-12-31T22:59:00Z"},{"gesaet":"2026-12-31T23:01:00Z"}]'), ('B', '[{"gesaet":"2026-12-01T10:00:00Z"}]'), ('GAST', '[{"gesaet":"2026-12-01T10:00:00Z"}]');
do $$
declare r jsonb := public.kc_club_jahr_berechnen(2026, array['A','B','C']); a jsonb := r -> 'A'; b jsonb := r -> 'B'; c jsonb := r -> 'C'; n integer; abgelehnt boolean := false;
begin
  assert (select count(*) from jsonb_object_keys(r)) = 3, 'genau die übergebenen Mitglieder';
  assert a -> 'club' = '{"mitglieder":3,"sekunden":12600,"nachrichten":4}'::jsonb, 'Club-Summen: ' || (a -> 'club')::text;
  assert (a ->> 'geschrieben')::int = 2 and (a ->> 'bekommen')::int = 1, 'A schreibt/bekommt: ' || a::text;
  assert (b ->> 'geschrieben')::int = 2 and (b ->> 'bekommen')::int = 2, 'B: ' || b::text;
  assert (c ->> 'geschrieben')::int = 0 and (c ->> 'bekommen')::int = 3, 'C erst ab Beitritt (15.11.) und zweiter Chat: ' || c::text;
  assert a -> 'monate' = '{"10":1,"12":1}'::jsonb, 'Monate in deutscher Zeit';
  assert (a ->> 'sekunden')::int = 5400 and a -> 'bereiche' = '{"chat":5,"termine":4}'::jsonb and a -> 'liebste' = '[2,19]'::jsonb, 'Zeit/Bereiche/liebste Zeit: ' || a::text;
  assert (a ->> 'tage')::int = 4, 'Tage: 5.10., 6.10., 10.11., 31.12.: ' || (a ->> 'tage');
  assert a -> 'termine' = '[1,2]'::jsonb and a -> 'anrufe' = '[1,12]'::jsonb and b -> 'anrufe' = '[1,12]'::jsonb, 'Termine/Anrufe';
  assert a -> 'garten' = '[2,3]'::jsonb and b -> 'garten' = '[1,3]'::jsonb and c -> 'garten' = '[0,3]'::jsonb, 'Garten: 2026 in deutscher Zeit, ohne Gast, 0 von 3: ' || (a -> 'garten')::text;
  assert c -> 'liebste' = 'null'::jsonb and (c ->> 'tage')::int = 0, 'ohne Nutzung leer statt Fehler';
  begin perform public.kc_club_jahr_festschreiben(2099, array['A']); exception when others then abgelehnt := true; end;
  assert abgelehnt, 'laufendes Jahr lässt sich nicht festschreiben';
  assert not has_table_privilege('authenticated', 'public.kc_club_jahresrueckblick', 'select') and not has_function_privilege('anon', 'public.kc_club_jahr_berechnen(integer, text[])', 'execute'), 'Rechte';
  assert has_table_privilege('service_role', 'public.kc_club_jahresrueckblick', 'insert') and (select relrowsecurity from pg_class where oid = 'public.kc_club_jahresrueckblick'::regclass), 'service_role und RLS';
end $$;
-- Festschreiben: „heute“ wird für den Test auf den 2.1.2027 gestellt (eigene now()-Funktion vor pg_catalog)
create schema uhr; create function uhr.now() returns timestamptz language sql stable as $$ select timestamptz '2027-01-02 04:00+01' $$;
alter function public.kc_club_jahr_festschreiben(integer, text[]) set search_path = uhr, public, pg_catalog;
do $$
declare vorher jsonb;
begin
  assert public.kc_club_jahr_festschreiben(2026, array['A','B','C']) = 3, 'drei Blätter';
  select daten into vorher from kc_club_jahresrueckblick where person_id = 'A';
  delete from kc_communication_messages where sender_person_id = 'A';
  assert public.kc_club_jahr_festschreiben(2026, array['A','B','C']) = 0, 'nur einmal';
  assert (select daten from kc_club_jahresrueckblick where person_id = 'A') = vorher and (vorher ->> 'geschrieben')::int = 2, 'Blatt bleibt nach dem Löschen gleich';
end $$;
\echo ERGEBNIS: GRÜN
