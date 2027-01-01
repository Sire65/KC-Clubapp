-- Rückweg zu supabase/migrations/20270102_kc_club_ordner_einfach_privat.sql (KC-CLUB-ORDNER-EINFACH Etappe 1).
-- Stellt Ordner, Register und Freigaben aus kc_club_archiv_umzug wieder her. Was nach dem Umzug neu dazukam, bleibt, wo es ist.
-- Reihenfolge: erst diese Datei, dann den alten Club-Server hochladen. Wird nie von selbst ausgeführt.
begin;
drop index if exists public.kc_club_archiv_ordner_besitzer;
update public.kc_club_archiv_ordner o set jahr = (u.vorher ->> 'jahr')::int, geaendert_am = now(),
       register = (select array_agg(distinct r) from (select jsonb_array_elements_text(u.vorher -> 'register') r union select unnest(o.register)) x),
       geloescht_am = (u.vorher ->> 'geloescht_am')::timestamptz, geloescht_von = u.vorher ->> 'geloescht_von'
  from public.kc_club_archiv_umzug u where u.etappe = 'privat-1' and u.art = 'ordner' and u.objekt_id = o.id;
update public.kc_club_archiv_dokumente d set ordner_id = (u.vorher ->> 'ordner_id')::uuid, register = u.vorher ->> 'register', geaendert_am = now(),
       geloescht_am = (u.vorher ->> 'geloescht_am')::timestamptz, geloescht_von = u.vorher ->> 'geloescht_von'
  from public.kc_club_archiv_umzug u where u.etappe = 'privat-1' and u.art = 'dokument' and u.objekt_id = d.id;
delete from public.kc_club_archiv_freigaben f using public.kc_club_archiv_umzug u where u.etappe = 'privat-1' and u.art = 'freigabe_neu' and u.objekt_id = f.id;
update public.kc_club_archiv_freigaben f set ordner_id = (u.vorher ->> 'ordner_id')::uuid, register = u.vorher ->> 'register', beendet_am = null
  from public.kc_club_archiv_umzug u where u.etappe = 'privat-1' and u.art = 'freigabe' and u.objekt_id = f.id;
create unique index if not exists kc_club_archiv_ordner_besitzer_jahr on public.kc_club_archiv_ordner (besitzer, jahr) where besitzer is not null;
delete from public.kc_club_archiv_umzug where etappe = 'privat-1';
commit;
