-- Rückweg zu 20270105_kc_club_archiv_fassungen.sql: zuerst App und Club-Server von vor Etappe 4 einspielen, dann diese Datei.
-- Danach stehen alle Fassungen wieder einzeln im Ordner; kein Dokument geht verloren, nur die Zuordnung.
drop trigger if exists kc_club_archiv_fassung_weiter on public.kc_club_archiv_dokumente;
drop function if exists public.kc_club_archiv_fassung_weiter();
drop index if exists public.kc_club_archiv_dokumente_ersetzt;
alter table public.kc_club_archiv_dokumente drop column if exists ersetzt_durch;
