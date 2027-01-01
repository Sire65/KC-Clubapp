-- KC-CLUB-EINTRITT-BESTAETIGT (4.237.0, Hansi 1.1.2027): bestätigte Eintritte. Nur diese zählen für Jubiläen und „Mitglied seit“;
-- die übrigen Daten im KC Manager sind teilweise Platzhalter. Wert: "JJJJ-MM-TT", oder "JJJJ", solange der Tag offen ist.
-- Seit 1991 (Tag 01.05. wie im KC Manager): M0001, M0002, M0004, M0006, M0008, M0009, 002. Seit 2026: M0014 (KC Manager 01.02., Kern 01.04. – Tag offen).
-- Wiederholbar: später ergänzte Eintritte bleiben stehen.
insert into public.kc_club_konfig (schluessel, wert, geaendert_von, geaendert_am)
values ('eintritt_bestaetigt', '{"KC-P-002":"1991-05-01","KC-P-M0001":"1991-05-01","KC-P-M0002":"1991-05-01","KC-P-M0004":"1991-05-01","KC-P-M0006":"1991-05-01","KC-P-M0008":"1991-05-01","KC-P-M0009":"1991-05-01","KC-P-M0014":"2026"}'::jsonb, 'migration', now())
on conflict (schluessel) do update set wert = excluded.wert || public.kc_club_konfig.wert, geaendert_von = excluded.geaendert_von, geaendert_am = excluded.geaendert_am;
