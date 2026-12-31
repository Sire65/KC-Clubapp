-- KC-CLUB-DIREKT: Prüfung von kc_club_rt_direkt in einer LEEREN Wegwerf-Datenbank (nie am echten Server) – Beispieldaten
\set ON_ERROR_STOP on
create role anon; create role authenticated; create role service_role;
create table public.kc_club_rt_zaehler (monat text primary key, anzahl bigint not null default 0, geaendert_am timestamptz);
create table public.kc_club_zugang (person_id text primary key, aktiv boolean, zuletzt_gesehen timestamptz);
create table public.kc_club_person_sperre (person_id text, aktiv boolean);
create table public.kc_communication_thread_participants (thread_id uuid, person_id text);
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
\echo rt-direkt: alle Prüfungen bestanden
