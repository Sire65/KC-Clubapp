-- KC-CLUB-ORDNER-EINFACH Etappe 2, Teil A (01.01.2027, Freigabe Hansi): Jahr als Feld am Club-Dokument.
-- Reihenfolge: ERST diese Datei, dann Club-Server und App, zuletzt 20270104_kc_club_ordner_zusammen.sql. Nur eine neue, leere Spalte – stört den alten Server nicht.
-- leer = das Jahr aus dem Datum (sonst der Tag der Ablage). Gesetzt, wenn beides auseinanderliegt: Vertrag vom Dezember für den Markt im nächsten Jahr.
alter table public.kc_club_archiv_dokumente add column if not exists jahr smallint;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'kc_club_archiv_dokumente_jahr') then
    alter table public.kc_club_archiv_dokumente add constraint kc_club_archiv_dokumente_jahr check (jahr between 1950 and 2100);
  end if;
end $$;
