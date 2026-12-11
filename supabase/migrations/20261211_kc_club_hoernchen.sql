-- KC-CLUB-HOERNCHEN „🐿️ Streifenhörnchen“ (Konzept docs/KONZEPT_STREIFENHOERNCHEN.md, Entscheidungen Hansi 11.12.2026):
-- Für je 30 „Tage dabei“, für besondere Taten (dieselben wie im Garten) und als Geschenk der Clubleitung gibt es 3 Walnüsse; damit füttert man ein Streifenhörnchen.
-- Sparsam (KC-DB-SPARSAM): KEINE neue Tabelle – die Tage zählt schon „Mein Garten“ (kc_club_garten, eine Zeile je Person, ein Aufruf garten_tag je Tag und Gerät).
-- Hier nur drei Zähler an derselben Zeile; Nüsse im Vorrat = 3 × (Tage/30 + Taten + Geschenke − nuss_basis) − nuss_gefuettert (rechnet der Club-Server).
-- Wer schon lange dabei ist, bekommt zum Start EINMAL 3 Nüsse (nuss_basis), nicht alle verpassten auf einmal.
-- RLS, Rechte, Spiegel und Sicherung der Tabelle bleiben unverändert (nur additive Spalten). Wiederholbar.
-- Rückweg: alter table public.kc_club_garten drop column if exists nuss_basis, drop column if exists nuss_geschenkt, drop column if exists nuss_gefuettert;
alter table public.kc_club_garten add column if not exists nuss_basis integer not null default 0 check (nuss_basis >= 0);
alter table public.kc_club_garten add column if not exists nuss_geschenkt integer not null default 0 check (nuss_geschenkt >= 0);
alter table public.kc_club_garten add column if not exists nuss_gefuettert integer not null default 0 check (nuss_gefuettert >= 0);
-- Bestand: genau eine Runde (3 Nüsse) für alle, die heute schon etwas verdient haben – nur Zeilen, die noch nie gefüttert und nichts geschenkt bekommen haben
update public.kc_club_garten
   set nuss_basis = greatest(0, floor(tage / 30)::int + coalesce(array_length(taten, 1), 0) - 1)
 where nuss_basis = 0 and nuss_gefuettert = 0 and nuss_geschenkt = 0;
