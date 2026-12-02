-- 3.96.0 KC-CLUB-IST-NOTIZ (Wunsch Hansi 02.12.2026: „beim Bewerten des Tages ein Notizfeld, freiwillig leicht grau gekennzeichnet, damit man selber
-- noch eine kurze Notiz dazu eintragen kann“): freiwillige Notiz des Mitglieds zur Bewertung seines Dienstes (Zufriedenheit/Besetzung), höchstens 300 Zeichen.
-- Nur eine neue Spalte an einer bestehenden Tabelle (Rechte/RLS unverändert, Spiegel übernimmt die Spalte). Wiederholbar.
-- Rückweg: alter table public.kc_dp_dienst_rueckmeldung drop column if exists feedback_notiz;
alter table public.kc_dp_dienst_rueckmeldung add column if not exists feedback_notiz text check (char_length(coalesce(feedback_notiz, '')) <= 300);
comment on column public.kc_dp_dienst_rueckmeldung.feedback_notiz is 'KC-CLUB-IST-NOTIZ: freiwillige eigene Notiz zur Dienst-Bewertung (max. 300 Zeichen)';
