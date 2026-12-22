-- KC-CLUB-WEIHNACHTSGRUSS-ABSENDER (Wunsch Hansi 22.12.2026: „Mach auch, dass man den Absender frei gestalten kann, z. B. Hansi und Birgit“):
-- frei gewählte Unterschrift auf der Karte. Wer wirklich gesendet hat, bleibt in „von“ (Liste, Mitteilung) – die Unterschrift ist nur Text auf der Karte.
-- Rückweg: alter table public.kc_club_weihnachtsgruss drop column if exists absender;
alter table public.kc_club_weihnachtsgruss add column if not exists absender text check (absender is null or char_length(absender) <= 40);
-- Tabellenrechte unverändert (keine neue Tabelle); RLS bleibt an
alter table public.kc_club_weihnachtsgruss enable row level security;
