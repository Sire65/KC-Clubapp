-- KC-CLUB-DIREKT: Prüfung von kc_club_rt_direkt in einer LEEREN Wegwerf-Datenbank (nie am echten Server) – Beispieldaten
\set ON_ERROR_STOP on
create role anon; create role authenticated; create role service_role;
create table public.kc_club_rt_zaehler (monat text primary key, anzahl bigint not null default 0, geaendert_am timestamptz);
create table public.kc_club_zugang (person_id text primary key, aktiv boolean, zuletzt_gesehen timestamptz);
create table public.kc_club_person_sperre (person_id text, aktiv boolean);
create table public.kc_communication_thread_participants (thread_id uuid, person_id text);
create table public.kc_communication_messages (id uuid primary key);
create table public.kc_db_mirror_table_rules (table_name text primary key, area text, sensitivity text, realtime_allowed boolean, mirror_enabled boolean, backup_enabled boolean, note text);
create table public.kc_communication_threads (id uuid, subject text);
create table public.kc_club_gruppen (thread_id uuid, symbol text, name text);
create function public.kc_club_rt_kanal(p text) returns text language sql as $$ select 'k-' || p $$;
\i supabase/migrations/20261231_kc_club_rt_direkt.sql
insert into public.kc_club_zugang values ('A', true, now()), ('B', true, now()), ('C', true, now() - interval '10 min'), ('D', false, now()), ('E', true, now()), ('F', true, now());
insert into public.kc_club_person_sperre values ('E', true), ('B', false);
insert into public.kc_communication_thread_participants select '00000000-0000-0000-0000-000000000001', x from unnest(array['A','B','C','D','E']) x;
insert into public.kc_club_gruppen values ('00000000-0000-0000-0000-000000000001', '🍳', 'Küche');
do $$ declare r jsonb; begin
  r := public.kc_club_rt_direkt(null, '00000000-0000-0000-0000-000000000001', 'A', 75, 100);
  assert r->'kanaele' = '{"B": "k-B"}'::jsonb, 'nur B: nicht Absender, Abwesende, Beendete, Gesperrte, Fremde: ' || r;
  assert r->>'chat' = '🍳 Küche' and (r->>'gruppe')::boolean, 'Gruppenname';
  assert (select anzahl from public.kc_club_rt_zaehler) = 1, 'mitgezählt';
  r := public.kc_club_rt_direkt(array['F'], null, null, 75, 100);
  assert r->'kanaele' = '{"F": "k-F"}'::jsonb, 'einzelne Person';
  r := public.kc_club_rt_direkt(array['F'], null, null, 75, 2);
  assert (r->>'gebremst')::boolean and r->'kanaele' = '{}'::jsonb and (select anzahl from public.kc_club_rt_zaehler) = 2, 'Sparbremse';
  assert not has_function_privilege('anon', 'public.kc_club_rt_direkt(text[],uuid,text,integer,bigint)', 'execute')
    and not has_function_privilege('authenticated', 'public.kc_club_rt_direkt(text[],uuid,text,integer,bigint)', 'execute')
    and has_function_privilege('service_role', 'public.kc_club_rt_direkt(text[],uuid,text,integer,bigint)', 'execute'), 'Rechte';
end $$;
-- 4.216.0 KC-CLUB-DIREKT-MESSUNG
\i supabase/migrations/20261231_kc_club_direkt_messung.sql
insert into public.kc_communication_messages select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid from generate_series(1, 40) i;
do $$ declare r jsonb; m uuid := '00000000-0000-0000-0000-000000000101'; m2 uuid := '00000000-0000-0000-0000-000000000102'; t uuid := '00000000-0000-0000-0000-000000000001'; z timestamptz := now(); i int; begin
  perform public.kc_club_direkt_merken(m, t, 'A', z, 'normal', 'direkt', null, array['B', 'F'], 75);
  assert (select array_agg(person_id) from public.kc_club_direkt_messung) = array['B'], 'nur Teilnehmer';
  perform public.kc_club_direkt_merken(m2, t, 'A', z, 'normal', 'alt', 'inhalt', null, 75);
  assert (select array_agg(person_id) from public.kc_club_direkt_messung where message_id = m2) = array['B'], 'nur wer in der App ist';
  assert public.kc_club_direkt_melden('C', jsonb_build_array(jsonb_build_object('id', m, 'weg', 'direkt', 'vor', 0)), z) = 0, 'fremde Zeile nicht änderbar';
  assert public.kc_club_direkt_melden('B', jsonb_build_array(jsonb_build_object('id', m, 'weg', 'direkt', 'vor', 600), jsonb_build_object('id', m2, 'weg', null, 'vor', 0)), z + interval '1 second') = 2, 'zwei gemeldet';
  assert (select ms from public.kc_club_direkt_messung where message_id = m) = 400, 'Server rechnet zurück: 1000 - 600';
  assert (select ms is null and gemeldet_am is not null from public.kc_club_direkt_messung where message_id = m2), 'angekommen ohne Zeit';
  assert public.kc_club_direkt_melden('B', jsonb_build_array(jsonb_build_object('id', m, 'weg', 'direkt', 'vor', 0)), z + interval '9 second') = 0, 'nur einmal';
  r := public.kc_club_direkt_auswertung(1);
  assert r->'arten'->'normal' = '{"direkt": 1, "gemeldet": 1, "alt": 1}'::jsonb and r->'gruende' = '{"inhalt": 1}'::jsonb, 'Summen: ' || r;
  assert (r->'zeiten'->0->>'mitte') is null and (r->'zeiten'->0->>'n')::int = 1, 'unter 20: keine Zeit';
  for i in 3..40 loop insert into public.kc_club_direkt_messung values (('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid, 'B', z, 'normal', 'direkt', null, z, 'direkt', case when i % 2 = 0 then 500 else 1500 end); end loop;
  r := public.kc_club_direkt_auswertung(7);
  assert exists (select 1 from jsonb_array_elements(r->'zeiten') x where x->>'art' is null and (x->>'n')::int = 39 and x->>'mitte' = '500' and x->>'unter1' = '51'), 'Mitte und Anteil: ' || (r->'zeiten');
  assert r::text !~ '0000|"B"', 'keine Personen oder Nachrichten in der Auswertung' ;
  delete from public.kc_communication_messages where id = m; assert not exists (select 1 from public.kc_club_direkt_messung where message_id = m), 'mit der Nachricht gelöscht';
  assert (select relrowsecurity from pg_class where oid = 'public.kc_club_direkt_messung'::regclass) and not has_table_privilege('authenticated', 'public.kc_club_direkt_messung', 'select')
    and not has_function_privilege('anon', 'public.kc_club_direkt_auswertung(integer)', 'execute') and has_function_privilege('service_role', 'public.kc_club_direkt_melden(text,jsonb,timestamptz)', 'execute'), 'Rechte';
end $$;
\i supabase/migrations/20261231_kc_club_direkt_messung.sql
\echo rt-direkt: alle Prüfungen bestanden
