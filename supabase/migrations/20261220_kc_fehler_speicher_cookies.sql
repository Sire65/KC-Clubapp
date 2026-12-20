-- KC-CLUB-SPEICHER-URSACHE (20.12.2026, Fund im Fehlerprotokoll: Chrome · Android 10 meldete gleichzeitig KC-F-013 „Speicher gesperrt“,
-- KC-F-017 „Failed to register a ServiceWorker … The user denied permission to use Service Worker“ und KC-F-015 „Ohne persönlichen Link“).
-- Die Chrome-Meldung „denied permission to use Service Worker“ kommt, wenn Cookies/Website-Daten für die Seite blockiert sind – im Inkognito-Fenster
-- von Chrome laufen Speicher und Service Worker dagegen. Die Ursache „privater Modus“ allein führte darum in die falsche Richtung.
-- Nur Texte der drei Zeilen, und nur solange sie noch im Originalzustand von 20261116_kc_club_fehler_katalog.sql sind – von Hansi geänderte
-- Texte bleiben unangetastet. Keine neue Tabelle, keine Funktion, Rechte unverändert (RLS bleibt an).
-- Rückweg: die alten Texte aus 20261116_kc_club_fehler_katalog.sql mit update zurückschreiben.
update public.kc_club_fehler_katalog set
  name = 'Speicher gesperrt (Cookies blockiert oder privater Modus)',
  ursache = 'Der Browser lässt die App nichts speichern – meist sind Cookies/Website-Daten für sire65.github.io blockiert, seltener läuft er im privaten Modus. Die App vergisst dann den Zugang.',
  loesung = 'Mitglied: im Browser Cookies für sire65.github.io erlauben (Chrome: ⋮ → Einstellungen → Website-Einstellungen → Cookies) bzw. die App normal (nicht privat) öffnen, danach den persönlichen Link neu öffnen.',
  mitglied_text = 'Dein Browser lässt die App nichts speichern (Cookies blockiert oder privater Modus). Bitte Cookies für sire65.github.io erlauben bzw. die App normal öffnen.',
  geaendert_am = now()
where schluessel = 'speicher' and fehler_id = 'KC-F-013'
  and ursache = 'Der Browser läuft im privaten Modus – die App vergisst den Zugang.'
  and loesung = 'Mitglied: App normal (nicht privat) öffnen.';

update public.kc_club_fehler_katalog set
  ursache = 'Steht „denied permission to use Service Worker“ dabei, sind Cookies/Website-Daten für die Seite blockiert (meist zusammen mit KC-F-013). Sonst: privater Modus oder sehr alter Browser.',
  loesung = 'Cookies/Website-Daten für sire65.github.io erlauben (Chrome: ⋮ → Einstellungen → Website-Einstellungen → Cookies); sonst Browser aktualisieren bzw. normal öffnen.',
  geaendert_am = now()
where schluessel = 'sw' and fehler_id = 'KC-F-017'
  and ursache = 'Privater Modus oder sehr alter Browser.'
  and loesung = 'Browser aktualisieren bzw. normal öffnen.';

update public.kc_club_fehler_katalog set
  loesung = 'Link neu schicken. Steht beim selben Gerät auch KC-F-013 (Speicher gesperrt), zuerst Cookies erlauben lassen – sonst ist der Link beim nächsten Öffnen wieder vergessen.',
  geaendert_am = now()
where schluessel = 'ohne_link' and fehler_id = 'KC-F-015'
  and loesung = 'Link neu schicken.';
