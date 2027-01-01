-- Rückweg zu supabase/migrations/20270104_kc_club_ordner_zusammen.sql (KC-CLUB-ORDNER-EINFACH Etappe 2).
-- Stellt Ordner, Register, Jahr und Stichworte aus kc_club_archiv_umzug wieder her. Was nach dem Umzug neu dazukam, bleibt, wo es ist.
-- Reihenfolge: erst diese Datei, dann den alten Club-Server hochladen. Die Spalte jahr bleibt (stört nicht). Wird nie von selbst ausgeführt.
begin;
drop index if exists public.kc_club_archiv_ordner_kennung_eins;
update public.kc_club_archiv_ordner o set kennung = u.vorher ->> 'kennung', titel = u.vorher ->> 'titel', farbe = (u.vorher ->> 'farbe')::smallint, geaendert_am = now(),
       register = array(select jsonb_array_elements_text(u.vorher -> 'register')), geloescht_am = (u.vorher ->> 'geloescht_am')::timestamptz, geloescht_von = u.vorher ->> 'geloescht_von'
  from public.kc_club_archiv_umzug u where u.etappe = 'club-2' and u.art = 'ordner' and u.objekt_id = o.id;
update public.kc_club_archiv_dokumente d set ordner_id = (u.vorher ->> 'ordner_id')::uuid, register = u.vorher ->> 'register', jahr = (u.vorher ->> 'jahr')::smallint, geaendert_am = now(),
       stichworte = case when jsonb_typeof(u.vorher -> 'stichworte') = 'array' then array(select jsonb_array_elements_text(u.vorher -> 'stichworte')) end
  from public.kc_club_archiv_umzug u where u.etappe = 'club-2' and u.art = 'dokument' and u.objekt_id = d.id;
-- neue Register, in denen inzwischen etwas liegt, bleiben am Ordner
update public.kc_club_archiv_ordner o set register = o.register || x.fehlt from (
  select d.ordner_id, array_agg(distinct d.register) as fehlt from public.kc_club_archiv_dokumente d join public.kc_club_archiv_ordner y on y.id = d.ordner_id
   where y.besitzer is null and d.register is not null and not (d.register = any(y.register)) group by d.ordner_id) x where x.ordner_id = o.id;
create unique index if not exists kc_club_archiv_ordner_kennung on public.kc_club_archiv_ordner (kennung, jahr) where kennung is not null and geloescht_am is null;
delete from public.kc_club_archiv_umzug where etappe = 'club-2';
commit;
