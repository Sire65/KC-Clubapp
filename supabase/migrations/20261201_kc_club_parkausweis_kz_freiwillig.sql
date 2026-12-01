-- KC-CLUB-PARKAUSWEIS-KZ-FREIWILLIG (Hansi 01.12.2026): „Nimm im Beantragen von Parkausweis das Pflichtfeld Kennzeichen raus. Schreibe dazu freiwillig,
-- muss jeder selber auf seinen Parkausweis schreiben.“
-- Bisher verlangte kc_club_fahrtprofil_park_wunsch_check bei einem Wunsch ein Kennzeichen. Neu: Wunsch braucht nur Auf-/Abbau oder einen Zeitraum.
-- Format-Prüfung eines eingetragenen Kennzeichens bleibt (Spalten-Check aus 20261126_kc_club_parkausweis.sql). Keine neue Tabelle, keine Rechte-Änderung.
-- Rückweg (nur wenn alle Wünsche ein Kennzeichen haben): alter table public.kc_club_fahrtprofil drop constraint kc_club_fahrtprofil_park_wunsch_check;
--   alter table public.kc_club_fahrtprofil add constraint kc_club_fahrtprofil_park_wunsch_check check (park_event is null or (kennzeichen is not null and (park_aufbau or park_von is not null)));
alter table public.kc_club_fahrtprofil drop constraint if exists kc_club_fahrtprofil_park_wunsch_check;
alter table public.kc_club_fahrtprofil add constraint kc_club_fahrtprofil_park_wunsch_check check (park_event is null or park_aufbau or park_von is not null);
