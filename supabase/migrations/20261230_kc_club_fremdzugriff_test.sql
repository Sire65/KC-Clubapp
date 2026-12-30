-- KC-CLUB-FREMDZUGRIFF-TEST (Wunsch Hansi 30.12.2026 „in die Liste eintragen als Test-Anmeldeversuche“):
-- Anmeldeversuche des Test-Browsers der automatischen Prüfungen (fester Test-Schlüssel, kein echter Zugang) bekommen die eigene Art „test“.
-- Bisherige Einträge mit der Kurzkennung des Test-Schlüssels werden entsprechend umbenannt (nichts wird gelöscht).
alter table public.kc_club_fremdzugriff drop constraint if exists kc_club_fremdzugriff_grund_check;
alter table public.kc_club_fremdzugriff add constraint kc_club_fremdzugriff_grund_check check (grund = any (array['unbekannt','alt','gesperrt','kaputt','test']));
update public.kc_club_fremdzugriff set grund = 'test', person_vermutung = null,
  vermutung = 'Automatische Prüfung der App (Test-Browser) – kein Mitglied, kein Fremder'
  where schluessel = '3eb1bd439947' and grund = 'unbekannt';
