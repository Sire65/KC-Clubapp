-- KC-CLUB-TA-AENDERN-ALLES (29.11.2026, Wunsch Hansi „Nicht neu erstellen, sondern alles ändern. Zeit, Datum, Anlass, Ort, Text usw.“ – „Ja bauen“):
-- Terminanfragen lassen sich komplett ändern. Bei einer neuen Zeit bleiben die Zusagen stehen (Antwort Hansi F1) – die Angefragten sehen
-- „Zeit geändert – passt es noch?“ und bestätigen mit „👍 Passt weiter“ (geantwortet_am nach verlegt_am = bestätigt).
-- verlegt_am = wann die Zeit zuletzt geändert wurde; vorher = letzte alte Zeit und letzter alter Ort ({beginn, ende, ort, am, zeit, ort_neu, von}).
-- Nur Spalten ergänzen (bestehende Tabelle, Rechte bleiben wie sie sind). Es wird nichts nachgetragen.
-- Vor dem Server-Upload einspielen; fehlen die Spalten, speichert der Server die Änderung ohne sie (dann ohne „passt es noch?“-Hinweis).
-- Rückweg: alter table public.kc_club_terminanfragen drop column verlegt_am, drop column vorher;
alter table public.kc_club_terminanfragen add column if not exists verlegt_am timestamptz;
alter table public.kc_club_terminanfragen add column if not exists vorher jsonb;
comment on column public.kc_club_terminanfragen.verlegt_am is 'Zeit zuletzt geändert (Zusagen davor gelten als „passt es noch?“) – KC-CLUB-TA-AENDERN-ALLES';
comment on column public.kc_club_terminanfragen.vorher is 'letzte alte Zeit/alter Ort vor einer Änderung – KC-CLUB-TA-AENDERN-ALLES';
