-- KC-CLUB-RT-ZAEHLER-VORSICHTIG: Prüfung in einer LEEREN Wegwerf-Datenbank (nie am echten Server) – Beispieldaten
\set ON_ERROR_STOP on
create role anon; create role authenticated; create role service_role;
create schema realtime; create table realtime.log (topic text);
create function realtime.send(p jsonb, e text, t text, priv boolean) returns void language sql as $$ insert into realtime.log values (t) $$;
create table public.kc_club_rt_zaehler (monat text primary key, anzahl bigint not null default 0, gewarnt jsonb not null default '{}'::jsonb, geaendert_am timestamptz not null default now());
create function public.kc_club_rt_kanal(p text) returns text language sql as $$ select 'k-' || p $$;
create function public.kc_club_rt_alle(p text default null) returns text[] language sql as $$ select '{}'::text[] $$;
create table public.kc_club_zugang (person_id text primary key, aktiv boolean, zuletzt_gesehen timestamptz);
create table public.kc_club_person_sperre (person_id text, aktiv boolean);
create table public.kc_communication_thread_participants (thread_id uuid, person_id text);
create table public.kc_communication_threads (id uuid, subject text);
create table public.kc_club_gruppen (thread_id uuid, symbol text, name text);
\i supabase/migrations/20261119_kc_club_rt_gespraech.sql
\i supabase/migrations/20261231_kc_club_rt_direkt.sql
insert into public.kc_club_zugang values ('A', true, now()), ('B', true, now());
insert into public.kc_club_rt_zaehler (monat, anzahl) values ('2026-10', 57925), (to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM'), 100);
\i supabase/migrations/20261231_kc_club_rt_zaehler_vorsichtig.sql
\i supabase/migrations/20261231_kc_club_rt_zaehler_vorsichtig.sql
do $$ declare m text := to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM'); z bigint; g int; begin
  assert (select anzahl from public.kc_club_rt_zaehler where monat = '2026-10') = 115850 and (select anzahl from public.kc_club_rt_zaehler where monat = m) = 200, 'einmal umgerechnet, zweites Einspielen ändert nichts';
  perform public.kc_club_rt_klingeln(array['A', 'B', 'C'], 'chat');
  assert (select anzahl from public.kc_club_rt_zaehler where monat = m) = 206, 'drei Signale zählen sechs';
  perform public.kc_club_rt_direkt(array['A', 'B'], null, null, 75, 1400000);
  assert (select anzahl from public.kc_club_rt_zaehler where monat = m) = 210, 'direkt: zwei zählen vier';
  update public.kc_club_rt_zaehler set gewarnt = '{"50": "x"}' where monat = m;
  assert (select anzahl from public.kc_club_rt_zaehler where monat = m) = 210, 'Merker ändert den Stand nicht';
  update public.kc_club_rt_zaehler set anzahl = 0 where monat = m; assert (select anzahl from public.kc_club_rt_zaehler where monat = m) = 0, 'Zurücksetzen geht';
  update public.kc_club_rt_zaehler set anzahl = 700000 where monat = m; -- 700.000 gesendet = 1,4 Mio. gezählt
  select count(*) into g from realtime.log; perform public.kc_club_rt_klingeln(array['A'], 'tippt');
  assert (select count(*) from realtime.log) = g, '70 %: „tippt“ gebremst';
  assert (public.kc_club_rt_direkt(array['A'], null, null, 75, 1400000)->>'gebremst')::boolean and public.kc_club_rt_direkt(array['A'], null, null, 75, 1900000)->'kanaele' <> '{}'::jsonb, 'normal gebremst, Express nicht';
  update public.kc_club_rt_zaehler set anzahl = 0 where monat = m; update public.kc_club_rt_zaehler set anzahl = 950000 where monat = m;
  select count(*) into g from realtime.log; perform public.kc_club_rt_klingeln(array['A'], 'chat'); assert (select count(*) from realtime.log) = g, '95 %: „chat“ gebremst';
  perform public.kc_club_rt_klingeln(array['A'], 'alarm'); assert (select count(*) from realtime.log) = g + 1, 'Alarm immer';
  delete from public.kc_club_rt_zaehler where monat = m; perform public.kc_club_rt_klingeln(array['A'], 'chat'); perform public.kc_club_rt_klingeln(array['A'], 'chat');
  assert (select anzahl from public.kc_club_rt_zaehler where monat = m) = 3, 'neuer Monat: erstes Signal einfach, danach doppelt';
end $$;
\echo rt-zaehler: alle Prüfungen bestanden
