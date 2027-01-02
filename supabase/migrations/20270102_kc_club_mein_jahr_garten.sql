-- KC-CLUB-MEIN-JAHR-GARTEN (Wunsch Hansi 02.01.2027: „Du hast X Blumen von 11 gepflanzt im virtuellen Clubgarten. Wenn keine, du hast 0 von 11 gepflanzt“).
-- 1. kc_club_jahr_garten: je Mitglied [selbst gesät, alle zusammen] im Jahr, nach dem Saatdatum in deutscher Zeit (alle Pflanzen: Blumen, Kräuter, Sträucher, Bäume). Nur Anzahlen.
-- 2. kc_club_jahr_berechnen liefert zusätzlich „garten“ (sonst unverändert gegenüber 20261231_kc_club_mein_jahr.sql).
-- 3. Schon festgeschriebene Blätter bekommen NUR das fehlende Feld „garten“ dazu; alle anderen Zahlen bleiben, wie sie sind. Wiederholbar (vorhandenes Feld wird nie überschrieben).
-- Nur der Club-Server (service_role).
-- Rückweg: kc_club_jahr_berechnen aus 20261231_kc_club_mein_jahr.sql neu einspielen; drop function public.kc_club_jahr_garten(integer, text[]);
--          update public.kc_club_jahresrueckblick set daten = daten - 'garten';
create or replace function public.kc_club_jahr_garten(p_jahr integer, p_personen text[])
returns jsonb language sql stable security invoker set search_path = public as $$
with pers as (select distinct unnest(p_personen) pid),
saat as (select g.person_id pid, count(*) n from public.kc_club_garten g, jsonb_array_elements(g.pflanzen) x
  where g.person_id = any(p_personen) and extract(year from ((x ->> 'gesaet')::timestamptz at time zone 'Europe/Berlin')) = p_jahr group by 1)
select coalesce(jsonb_object_agg(p.pid, jsonb_build_array(coalesce(s.n, 0), (select coalesce(sum(n), 0) from saat))), '{}'::jsonb) from pers p left join saat s on s.pid = p.pid
$$;
revoke all on function public.kc_club_jahr_garten(integer, text[]) from public, anon, authenticated;
grant execute on function public.kc_club_jahr_garten(integer, text[]) to service_role;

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
garten as (select public.kc_club_jahr_garten(p_jahr, p_personen) j),
club as (select jsonb_build_object('mitglieder', (select count(*) from pers), 'sekunden', (select coalesce(sum(sichtbar_s), 0) from np), 'nachrichten', (select count(*) from msg)) j)
select coalesce(jsonb_object_agg(p.pid, jsonb_build_object(
  'sekunden', coalesce((ber.j -> p.pid #>> '{zeit,sichtbar}')::bigint, 0),
  'geschrieben', coalesce((select count(*) from msg where msg.pid = p.pid), 0), 'bekommen', coalesce(bekommen.n, 0),
  'monate', coalesce(monate.j, '{}'::jsonb), 'bereiche', coalesce(bereiche.j, '{}'::jsonb), 'liebste', liebste.j, 'tage', coalesce(tage.n, 0),
  'fotos', coalesce((ber.j -> p.pid #>> '{nachrichten,fotos}')::int, 0),
  'termine', jsonb_build_array(coalesce((ber.j -> p.pid #>> '{termine,gesamt}')::int - (ber.j -> p.pid #>> '{termine,offen}')::int, 0), coalesce((ber.j -> p.pid #>> '{termine,gesamt}')::int, 0)),
  'abstimmungen', jsonb_build_array(coalesce((ber.j -> p.pid #>> '{abstimmungen,abgestimmt}')::int, 0), coalesce((ber.j -> p.pid #>> '{abstimmungen,moeglich}')::int, 0)),
  'anrufe', jsonb_build_array(coalesce((ber.j -> p.pid #>> '{anrufe,gemacht}')::int + (ber.j -> p.pid #>> '{anrufe,angenommen}')::int, 0), coalesce((ber.j -> p.pid #>> '{anrufe,minuten}')::int, 0)),
  'garten', garten.j -> p.pid,
  'club', club.j)), '{}'::jsonb)
from pers p cross join ber cross join club cross join garten
left join bekommen on bekommen.pid = p.pid left join monate on monate.pid = p.pid left join bereiche on bereiche.pid = p.pid
left join liebste on liebste.pid = p.pid left join tage on tage.pid = p.pid
$$;
revoke all on function public.kc_club_jahr_berechnen(integer, text[]) from public, anon, authenticated;
grant execute on function public.kc_club_jahr_berechnen(integer, text[]) to service_role;

update public.kc_club_jahresrueckblick r set daten = r.daten || jsonb_build_object('garten', g.j -> r.person_id)
from (select jahr, public.kc_club_jahr_garten(jahr, array_agg(person_id)) j from public.kc_club_jahresrueckblick group by jahr) g
where g.jahr = r.jahr and not r.daten ? 'garten';
