-- KC-CLUB-VERANSTALTUNG-ZUSAGE (Wunsch Hansi 22.12.2026: „Nachbesprechung ist ein Stadtmarketing-Termin für alle Marktbeschicker. Clubtreffen ist ein
-- interner Termin nur für Clubmitglieder“ – Vorschlag: Veranstaltung mit Schalter „Zu- und Absage erfragen“ → „Ja, so bauen und einspielen“).
-- Veranstaltungen fragen sonst nicht nach Zu-/Absage; mit zusage_erfragen = true gibt es ✅/❓/❌ wie bei Sitzungen (Tabelle kc_club_teilnahme unverändert).
-- Sitzungen (art = 'treffen') fragen immer – dort bleibt die Spalte false. Neon-Spiegel ergänzt die Spalte selbst (KC-SPIEGEL-AUTO).
-- Rückweg: alter table public.kc_club_treffen drop column if exists zusage_erfragen;
alter table public.kc_club_treffen add column if not exists zusage_erfragen boolean not null default false;
-- Tabellenrechte unverändert (keine neue Tabelle); RLS bleibt an
alter table public.kc_club_treffen enable row level security;
