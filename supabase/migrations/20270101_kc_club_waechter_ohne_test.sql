-- KC-CLUB-WAECHTER-OHNE-TEST (Fund Hansi 1.1.2027: „🟡 Falsche-Link-Wächter: 6 falsche Links in 24 Std.“ – alle sechs waren Einträge mit
-- grund = 'test', also die automatische Prüfung der App im Test-Browser, die der Server selbst schon als Test erkennt).
-- Ursache: kc_club_waechter_lage() zählte unter sicherheit.fremd ALLE Zeilen aus kc_club_fremdzugriff, auch die mit grund = 'test'.
-- Der Sofort-Alarm im Server (FZ.alarmAnzahl) schließt 'test' schon immer aus – die Wächter-Zählung jetzt auch.
-- Die Test-Einträge bleiben unter Admin → 🔒 Sicherheit → Fremdzugriffe sichtbar; sie lösen nur keine Wächter-Meldung mehr aus.
-- Gezielte Änderung an der bestehenden Funktion (eine Stelle), damit der übrige Inhalt unverändert bleibt.
do $$
declare alt text := pg_get_functiondef('public.kc_club_waechter_lage()'::regprocedure);
  suche constant text := 'from public.kc_club_fremdzugriff f where f.zeit > now() - interval ''7 days'')';
  neu text;
begin
  if position('f.grund is distinct from ''test''' in alt) > 0 then return; end if; -- schon angewendet
  if (length(alt) - length(replace(alt, suche, ''))) / length(suche) <> 1 then raise exception 'kc_club_waechter_lage: Stelle nicht genau einmal gefunden'; end if;
  neu := replace(alt, suche, 'from public.kc_club_fremdzugriff f where f.zeit > now() - interval ''7 days'' and f.grund is distinct from ''test'')');
  execute neu;
end $$;
