-- KC-CLUB-MEIN-JAHR (Wunsch Hansi 31.12.2026: „Eine personalisierte Statistik … so war dein Jahr 2026 mit der Köcheclub-App“ + „als Vergleich will ich die Blätter der
-- anderen sehen als Statistik“). Konzept: KICC docs/club-app-mein-jahr/KONZEPT.md.
-- 1. Tabelle kc_club_jahresrueckblick: eine Zeile je Mitglied und Jahr, einmal nach dem Jahreswechsel festgeschrieben (später gelöschte Nachrichten ändern das Blatt nicht).
-- 2. kc_club_jahr_berechnen: nur ANZAHLEN und Sekunden, nie Inhalte. Nutzt kc_club_nutzung_bericht; neu gezählt: bekommene Nachrichten, Monate, Bereiche, liebste Zeit, Tage.
--    2026 zählt ab 28.09. (Start der Club-App). Alle Summen „von x“ beziehen sich auf die übergebenen Mitglieder.
-- 3. kc_club_jahr_festschreiben: schreibt ein Jahr genau einmal (gibt es schon Zeilen, passiert nichts).
-- Nur der Club-Server (service_role); RLS an. Gespiegelt und gesichert. Nur additiv, wiederholbar.
-- Rückweg: drop function public.kc_club_jahr_festschreiben(integer, text[]); drop function public.kc_club_jahr_berechnen(integer, text[]); drop table public.kc_club_jahresrueckblick;
--          delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_jahresrueckblick'; delete from public.kc_neon_resume_tables where table_name = 'kc_club_jahresrueckblick';
create table if not exists public.kc_club_jahresrueckblick (
  person_id text not null references public.kc_core_people(person_id),
  jahr integer not null check (jahr between 2026 and 2100),
  daten jsonb not null check (jsonb_typeof(daten) = 'object'),
  erstellt_am timestamptz not null default now(),
  primary key (person_id, jahr)
);
alter table public.kc_club_jahresrueckblick enable row level security;
revoke all on public.kc_club_jahresrueckblick from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_jahresrueckblick to service_role;
comment on table public.kc_club_jahresrueckblick is 'KC-CLUB-MEIN-JAHR: festgeschriebener Jahresrückblick je Mitglied (nur Zahlen). Nur kc-club (service_role).';
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_jahresrueckblick', 'Club-App', 'normal', false, true, true, 'KC-CLUB-MEIN-JAHR: Jahresrückblick je Mitglied (nur Zahlen)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_jahresrueckblick') on conflict (table_name) do nothing;

create or replace function public.kc_club_jahr_berechnen(p_jahr integer, p_personen text[])
returns jsonb language sql stable security invoker set search_path = public as $$
with z as (select greatest(make_date(p_jahr, 1, 1), date '2026-09-28') von, make_date(p_jahr, 12, 31) bis),
g as (select (von::timestamp at time zone 'Europe/Berlin') a, ((bis + 1)::timestamp at time zone 'Europe/Berlin') b from z),
pers as (select distinct unnest(p_personen) pid),
ber as (select public.kc_club_nutzung_bericht(z.von, z.bis, p_personen, false) j from z),
msg as materialized (select m.id, m.thread_id, m.sender_person_id pid, m.created_at, (m.created_at at time zone 'Europe/Berlin')::date tag
  from public.kc_communication_messages m, g where m.sender_person_id = any(p_personen) and m.created_at >= g.a and m.created_at < g.b),
bekommen as (select tp.person_id pid, count(distinct msg.id) n from public.kc_communication_thread_participants tp
  join msg on msg.thread_id = tp.thread_id and msg.pid <> tp.person_id and msg.created_at >= coalesce(tp.joined_at, '-infinity'::timestamptz)
  where tp.person_id = any(p_personen) group by tp.person_id),
monate as (select pid, jsonb_object_agg(m, n) j from (select pid, extract(month from tag)::int m, count(*) n from msg group by 1, 2) x group by pid),
np as materialized (select n.* from public.kc_club_nutzung_person n, z where n.person_id = any(p_personen) and n.tag between z.von and z.bis),
bereiche as (select pid, jsonb_object_agg(k, s) j from (select np.person_id pid, e.k, sum((e.v #>> '{}')::int) s from np, jsonb_each(np.bereiche) e(k, v) group by 1, 2) x group by pid),
liebste as (select distinct on (pid) pid, jsonb_build_array(w, k) j from (select np.person_id pid, extract(isodow from np.tag)::int w, e.k::int k, sum((e.v #>> '{}')::int) s
  from np, jsonb_each(np.stunden) e(k, v) where not np.monat group by 1, 2, 3) x order by pid, s desc, w, k),
-- „diagnose_start“ bleibt nur 60 Tage im Protokoll, „app_start“ 180 Tage – beide zusammen mit Nutzung und eigenen Nachrichten ergeben die Tage in der App
tage as (select pid, count(distinct tag) n from (select pid, tag from msg union all select person_id, tag from np where sichtbar_s > 0 and not monat
  union all select pr.person_id, (pr.zeit at time zone 'Europe/Berlin')::date from public.kc_club_protokoll pr, g
    where pr.person_id = any(p_personen) and pr.aktion in ('app_start', 'diagnose_start') and pr.zeit >= g.a and pr.zeit < g.b) x group by pid),
club as (select jsonb_build_object('mitglieder', (select count(*) from pers), 'sekunden', (select coalesce(sum(sichtbar_s), 0) from np), 'nachrichten', (select count(*) from msg)) j)
select coalesce(jsonb_object_agg(p.pid, jsonb_build_object(
  'sekunden', coalesce((ber.j -> p.pid #>> '{zeit,sichtbar}')::bigint, 0),
  'geschrieben', coalesce((select count(*) from msg where msg.pid = p.pid), 0), 'bekommen', coalesce(bekommen.n, 0),
  'monate', coalesce(monate.j, '{}'::jsonb), 'bereiche', coalesce(bereiche.j, '{}'::jsonb), 'liebste', liebste.j, 'tage', coalesce(tage.n, 0),
  'fotos', coalesce((ber.j -> p.pid #>> '{nachrichten,fotos}')::int, 0),
  'termine', jsonb_build_array(coalesce((ber.j -> p.pid #>> '{termine,gesamt}')::int - (ber.j -> p.pid #>> '{termine,offen}')::int, 0), coalesce((ber.j -> p.pid #>> '{termine,gesamt}')::int, 0)),
  'abstimmungen', jsonb_build_array(coalesce((ber.j -> p.pid #>> '{abstimmungen,abgestimmt}')::int, 0), coalesce((ber.j -> p.pid #>> '{abstimmungen,moeglich}')::int, 0)),
  'anrufe', jsonb_build_array(coalesce((ber.j -> p.pid #>> '{anrufe,gemacht}')::int + (ber.j -> p.pid #>> '{anrufe,angenommen}')::int, 0), coalesce((ber.j -> p.pid #>> '{anrufe,minuten}')::int, 0)),
  'club', club.j)), '{}'::jsonb)
from pers p cross join ber cross join club
left join bekommen on bekommen.pid = p.pid left join monate on monate.pid = p.pid left join bereiche on bereiche.pid = p.pid
left join liebste on liebste.pid = p.pid left join tage on tage.pid = p.pid
$$;
revoke all on function public.kc_club_jahr_berechnen(integer, text[]) from public, anon, authenticated;
grant execute on function public.kc_club_jahr_berechnen(integer, text[]) to service_role;

create or replace function public.kc_club_jahr_festschreiben(p_jahr integer, p_personen text[])
returns integer language plpgsql security invoker set search_path = public as $$
declare n integer;
begin
  if (now() at time zone 'Europe/Berlin')::date <= make_date(p_jahr, 12, 31) then raise exception 'Das Jahr % ist noch nicht vorbei', p_jahr; end if;
  perform pg_advisory_xact_lock(hashtext('kc_club_jahr_festschreiben'));
  if exists (select 1 from public.kc_club_jahresrueckblick where jahr = p_jahr) then return 0; end if;
  insert into public.kc_club_jahresrueckblick (person_id, jahr, daten)
    select k, p_jahr, v from jsonb_each(public.kc_club_jahr_berechnen(p_jahr, p_personen)) e(k, v);
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.kc_club_jahr_festschreiben(integer, text[]) from public, anon, authenticated;
grant execute on function public.kc_club_jahr_festschreiben(integer, text[]) to service_role;
