-- KC-CLUB-FASSUNGEN (KC-CLUB-ORDNER-EINFACH Etappe 4, 01.01.2027): ältere Fassung zeigt auf die, die sie ersetzt hat.
-- Reihenfolge: ERST diese Datei, dann Club-Server und App. Nur eine neue, leere Spalte und ein Auslöser – stört den alten Server nicht, verschiebt und löscht nichts.
-- Bewusst kein Fremdschlüssel auf die eigene Tabelle: Spiegel und Sicherung schreiben die Zeilen in beliebiger Reihenfolge zurück. Zeigt ein Verweis
-- ins Leere, behandelt der Server das Dokument als aktuell (fassungen.js).
alter table public.kc_club_archiv_dokumente add column if not exists ersetzt_durch uuid;
create index if not exists kc_club_archiv_dokumente_ersetzt on public.kc_club_archiv_dokumente (ersetzt_durch) where ersetzt_durch is not null;
-- Wird eine Fassung endgültig gelöscht (Papierkorb, Wartung), rücken die Verweise auf ihre Nachfolgerin weiter – sonst tauchten ältere wieder als aktuell auf.
create or replace function public.kc_club_archiv_fassung_weiter() returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  update public.kc_club_archiv_dokumente set ersetzt_durch = old.ersetzt_durch where ersetzt_durch = old.id;
  return null;
end $$;
revoke all on function public.kc_club_archiv_fassung_weiter() from public, anon, authenticated;
drop trigger if exists kc_club_archiv_fassung_weiter on public.kc_club_archiv_dokumente;
create trigger kc_club_archiv_fassung_weiter after delete on public.kc_club_archiv_dokumente for each row execute function public.kc_club_archiv_fassung_weiter();
