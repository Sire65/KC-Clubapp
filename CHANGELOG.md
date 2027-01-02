## 4.245.0 – 2027-01-02 – 📄 Mein Club-Jahr: Hinweis auf den Ausdruck (KC-CLUB-MEIN-JAHR) · App

Wunsch Hansi 02.01.2027: Satz „Der Admin sieht die Zahlen aller Mitglieder im Vergleich“ unter dem eigenen Blatt entfällt (in der Hilfe steht es weiterhin).
Neu über dem Druck-Knopf: „Sieh dir den Ausdruck auf dem Bildschirm an. Dort siehst du auch Grafiken.“

## 4.244.0 – 2027-01-02 – 🌱 Mein Club-Jahr: Blumen im virtuellen Clubgarten (KC-CLUB-MEIN-JAHR-GARTEN) · App + Datenbank

Wunsch Hansi 02.01.2027: „Du hast X Blumen von 11 gepflanzt im virtuellen Clubgarten. Wenn keine, du hast 0 von 11 gepflanzt“.
- Blatt und Handy-Ansicht: „x von 11 Blumen hast du im virtuellen Clubgarten gepflanzt“, auch bei 0. Im Vergleich (Admin) neue Spalte „Blumen“.
- Gezählt wird nach dem Saatdatum im Jahr; 11 = alle Mitglieder zusammen, alle Pflanzenarten (auch Kräuter, Sträucher, Bäume).
- Die am 2.1. festgeschriebenen Blätter bekommen nur dieses Feld dazu, alle anderen Zahlen bleiben.
- Migration 20270102_kc_club_mein_jahr_garten.sql. Server unverändert.

## 4.243.0 – 2027-01-01 – 🔍 Dokument-Suche beim Tippen, falsch Einsortiertes erkennen (KC-CLUB-DOKUMENT-SUCHE, KC-CLUB-RICHTIG-EINSORTIERT) · nur App

Wunsch Hansi 1.1.2027: „Check nochmals die gesamten Inhalte, ob sie richtig und logisch einsortiert sind. Und es muss eine Live-Suche geben, um schnell ein Dokument zu finden“.
- **Suche** im Archiv, in jedem Ordner und neu im Büro („🔍 Dokument suchen …“): ein Kern, Treffer ab 2 Buchstaben, Dokumente zuerst, bester Titel und neueste oben.
  Neu durchsucht: Beschreibung, Datum, Monat, „abgelegt von“. Tippfehler werden verziehen. Ein gewähltes Jahr oder Register versteckt nichts mehr.
- **🧹 Aufräumen → „Liegt vielleicht falsch“:** prüft Vorhandenes mit den Ablage-Regeln, mit „➡️ Dorthin“ und „✔ Passt so“. Nichts wird von selbst verschoben.
- **🖨️ Druckstudio** (KC-CLUB-DRUCKSTUDIO, Freigabe Hansi „Ja, Druckstudio so bauen“): alles zum Drucken und Gestalten an einer Stelle, vier Gruppen. Ersetzt
  „Schreiben & Drucken“; der Drucker auf dem Schreibtisch öffnet dasselbe Blatt. Jeder bisherige Weg und jedes Recht ist geblieben.
- Ablage-Regeln ergänzt: Reisebestätigung, Zählformular, Plakat, Notfallnummern, Ausweise, Anleitungen zur Club-App.
- Tests: tests/dokument-suche.test.mjs (neu), tests/inhaltsverzeichnis.browser.mjs erweitert.

## 4.242.0 – 2027-01-01 – 🕘 Neue Fassung statt Dublette, gleiche Dateien erkennen, Aufräumen (KC-CLUB-FASSUNGEN, KC-CLUB-ORDNER-EINFACH Etappe 4) · App, Server, Datenbank

- **Neue Fassung:** gibt es im Ordner schon ein Dokument mit gleichem Namen, fragt die App „Ersetzt das die alte Fassung?“. Im Ordner steht nur die
  aktuelle, darunter „Frühere Fassungen (n)“. Auch über ⋮ → „Neue Fassung ablegen“, „Ist eine frühere Fassung von …“, „Als eigenes Dokument führen“.
- **Gleiche Datei:** „Diese Datei liegt schon im Archiv“ mit Ort und „➡️ Dorthin“. Geprüft wird nur, was man selbst sehen darf.
- **🧹 Aufräumen** im Ordner (wer ihn pflegt): ältere als 3 Fassungen bei Plänen, Preislisten und Anleitungen, gleiche Namen, gleiche Dateien.
  Nichts ist vorab angehakt, nichts wird von selbst gelöscht. Verträge, Protokolle und Rechnungen behalten alle Fassungen.
- Gesamtplan, Notfallpass und Reise-Checkliste „(Stand …)“ werden von selbst zur neuen Fassung.
- Reihenfolge: 20270105_kc_club_archiv_fassungen.sql (nur neue Spalte und Auslöser) → Server und App. Rückweg in supabase/rueckweg/.
- Tests: tests/ordner-fassungen.test.mjs (neu), tests/inhaltsverzeichnis.browser.mjs erweitert, tools/db-test/ordner-fassungen-lokal.sql.

## 4.241.0 – 2027-01-01 – 🗄️ Büro und Archiv aufgeräumt: Ordner und Werkzeuge getrennt (KC-CLUB-ORDNER-EINFACH, Etappe 3) · nur App

- **Aktenschrank:** dieselben 7 Club-Ordner wie im Archiv (gleiche Namen, Farben, Zeichen) und das Inhaltsverzeichnis. Vorher 18 gemischte Rücken.
- **Werkzeuge** darunter: Sitzung · Kontakte · Termine · Freud & Leid · Schreiben & Drucken · Erstattung · Freigaben. Jeder bisherige Weg ist noch da, die
  Rechte sind gleich geblieben. „Sprüche“ und „Dienstplan zum Drucken“ (nur Admin) stehen jetzt dort statt im Archiv.
- **Archiv:** drei Blöcke Mein Ordner · Für alle · Nur Clubleitung statt Jahresreihen; die Art-Knöpfe entfallen. Clubleben ist ein Ordner mit Jahresfilter,
  das im Regal gewählte Jahr gilt im geöffneten Ordner weiter.
- **Neuer Club-Ordner:** die App zeigt zuerst die vorhandenen („Passt es hier hinein?“).
- Sprachbefehle, Hilfe, Erklär-Videos angepasst. Keine Änderung an Server und Datenbank.
- Tests: tests/ordner-buero.test.mjs (neu), tests/inhaltsverzeichnis.browser.mjs erweitert.

## 4.240.0 – 2027-01-01 – 🗄️ Sieben Club-Ordner statt elf, Jahr am Dokument (KC-CLUB-ORDNER-EINFACH, Etappe 2) · App, Server, Datenbank

Freigabe Hansi 1.1.2027 („Ja, Etappe 2 einspielen“).
- **Je Thema ein Club-Ordner für alle Jahre:** Weihnachtsmarkt · Feste & Fahrten · Sitzungen · Verträge & Finanzen · Mitglieder · Anleitungen & Vorlagen ·
  Chronik & Presse; „Protokolle“ entsteht beim Jahresabschluss. Zusammengelegt wird nur, was dieselben Leute sehen. „Rezepte“ ist aufgelöst.
- **Jahr:** oben im Ordner wählbar, beim Ablegen und Ändern ein Jahr-Feld (neue Spalte `jahr`; leer = aus dem Datum). Leere Register sind weggeklappt.
- „Finanzen“ und „Aufwandsentschädigungen“ im Weihnachtsmarkt richten sich nach dem gewählten Jahr, sonst nach dem letzten Markt.
- Eine Registry im Server (`FESTE_ORDNER`) für App, Server und Migration; Vorschläge beim Ablegen zeigen in die neuen Ordner.
- Reihenfolge: 20270103_kc_club_archiv_jahr.sql → Server und App → 20270104_kc_club_ordner_zusammen.sql (verschiebt nur, Sicherung in
  kc_club_archiv_umzug, Nachprüfung; Rückweg in supabase/rueckweg/).
- Tests: tests/ordner-zusammen.test.mjs (neu), tests/inhaltsverzeichnis.browser.mjs erweitert, tools/db-test/ordner-zusammen-lokal.sql.

## 4.239.0 – 2027-01-01 – 🗓️ Mein Status zeitgesteuert: Wochenplan, Zeiträume, Ausnahme-Tage (KC-CLUB-STATUS-PLAN) · App + Server

Wunsch Hansi 1.1.2027: „Mein Status zeitgesteuert. Z. B. ab 17 Uhr verfügbar, von 8 bis 17 Uhr beschäftigt … tageweise, z. B. Montag als Samstag
oder Wochenende, oder von–bis Urlaub oder krank oder Abwesenheit“ – „Ja, so bauen und einspielen, andere sollen jeweils den Status sehen“.
- **Neu im Fenster „Mein Status“:** Knopf „🗓️ Zeitplan (von selbst umstellen) …“. Dort: 🔁 Jede Woche (Tage + von–bis oder ganzer Tag, Status,
  Hinweis; Schnellknöpfe Mo–Fr / Wochenende / Jeden Tag) · 📆 Zeiträume (von–bis Datum: Urlaub, krank, nicht erreichbar, beschäftigt) ·
  ✳️ Ausnahme-Tage („Montag, 04.01. wie ein Samstag“) · Feiertage (NRW) wie Sonntag · Grundstatus · Schalter „Zeitplan benutzen“.
- **Reihenfolge:** von Hand umgestellt (gilt bis zur nächsten Änderung im Plan; Urlaub/krank/nicht erreichbar mit „Bis“-Datum bis zu diesem Tag)
  → Zeitraum → Ausnahme-Tag / Feiertag → Wochenplan → Grundstatus. „Nicht stören“ wirkt wie bisher zusätzlich.
- **Server (eine Stelle):** statusMap rechnet den Plan beim Nachschauen ein (neue reine Regeln in supabase/functions/kc-club/statusplan.js) –
  kein Zeitschalter, nichts wird dabei gespeichert. Dadurch sehen alle den gültigen Status (Mitgliederliste, Chat, Autoantwort „nach Status“),
  auch wenn die eigene App zu ist; bei Wochenzeilen mit „bis 17:00“. Ruhezeit und Plan kommen in einer Abfrage.
- Der Plan ist eine eigene Einstellung („status_plan“, jede/r nur den eigenen, geprüft beim Speichern). Ab Werk hat niemand einen Plan – für
  niemanden ändert sich etwas von selbst. Die eigene App holt den Status zum nächsten Wechsel neu.
- Tests: tests/status-plan.test.mjs (neu) + Browser-Prüfung des Fensters.

## 4.238.0 – 2027-01-01 – 🗂️ Ein privater Ordner für alle Jahre (KC-CLUB-ORDNER-EINFACH, Etappe 1) + neues Inhaltsverzeichnis mit Vorschau (KC-CLUB-INHALTSVERZEICHNIS-NEU) · App, Server, Datenbank

Freigabe Hansi 1.1.2027 (Konzept mit vier Antworten; „Lass den Ordner mit dem Inhaltsverzeichnis, aber mach ihn neu, damit man alles findet, evtl. mit Vorschau“; „Ja einspielen“).
- **Mein Ordner:** je Mitglied ein Ordner für alle Jahre statt jedes Jahr ein neuer, oben die Jahres-Auswahl. Sechs Register: Urkunden & Schulungen ·
  Rechnungen · Dienste · Meldungen · Fotos · Sonstiges. Dienstplan, Wunschplan und Stundenkonto landen alle in „Dienste“. Selbst angelegte Register bleiben.
- **Inhaltsverzeichnis:** eine Suche über alles, was man sehen darf (auch Clubleben und Fotoalben), Filter Jahr und Art, Ansichten Ordner · Neueste · A–Z,
  Vorschau unter dem angetippten Eintrag (lädt nur diese eine Datei).
- Reihenfolge: erst Server und App, danach Migration 20270102_kc_club_ordner_einfach_privat.sql (verschiebt nur, löscht nichts, Sicherung in
  kc_club_archiv_umzug, Nachprüfung; Rückweg in supabase/rueckweg/).
- Tests: tests/ordner-einfach.test.mjs, tests/inhaltsverzeichnis.browser.mjs (neu), tools/db-test/ordner-einfach-lokal.sql.

## 4.237.0 – 2027-01-01 – 🏅 Jubiläen nur noch mit bestätigtem Eintritt (KC-CLUB-EINTRITT-BESTAETIGT) · App und Server

Fund Hansi 1.1.2027: „Die Jubiläen stimmen nicht, da die Eintritte nicht feststehen und teilweise Platzhalter sind.“
- **Ursache:** Der Server nahm jedes Eintrittsdatum aus dem KC Manager als echt, auch Platzhalter zum 1. Januar.
- **Jubiläen** (Büro, Startseite, Geburtstage & Jubiläen, Freud & Leid) gibt es nur noch bei bestätigtem Eintritt (`kc_club_konfig`, Schlüssel
  `eintritt_bestaetigt`). Bestätigt: sieben Mitglieder seit 1991, ein Mitglied seit 2026 (Tag noch offen, darum vorerst ohne Jubiläum).
- **Mitgliederliste:** „Mitglied seit“ zeigt bei allen anderen „offen“ statt des Platzhalters.
- Migration `20270101_kc_club_eintritt_bestaetigt.sql` (nur eine Einstellung, keine neue Tabelle). Der KC Manager bleibt unverändert.
- Test: tests/eintritt-bestaetigt.test.mjs (neu), tests/app-vertrag.test.mjs angepasst.

## 4.236.0 – 2027-01-01 – 🐣 Osterkarten, Osterpost und Osterwand (KC-CLUB-OSTERKARTEN) · App und Server

Wunsch Hansi 1.1.2027 (sechs Bilder geschickt): „Osterkarten einbauen in Club App unter Karten mit Osterwand wie bei Weihnachten und Neujahr“.
- **💌 Grußkarten → 2. Anlass → 🐣 Ostern** ist freigeschaltet: sechs Karten, fünf Überschriften, 18 Sprüche in Einzahl und Mehrzahl, eigenes Foto
  (ohne Rahmen), sofort, später oder nach außen. Offen jedes Jahr von 14 Tagen vor Ostersonntag bis Ostermontag (2027: 14.03. bis 29.03.); davor steht
  der Anlass grau mit Datum.
- **🐣 Osterwand:** Karten an alle Mitglieder hängen dort, solange Ostern offen ist. Danach wird sie abgehängt, gelöscht wird nichts. Kachel, Laufschrift,
  „📬 Meine Osterpost“ und die Mitteilung „🐣 Ostergruß von …“ richten sich nach dem Anlass.
- **Server:** zweite Grußzeit; Oster- und Weihnachtskarten desselben Jahres werden über die Kartenkennung getrennt (keine neue Spalte, keine Migration).
  Oster-Fotokarten bleiben bis zwei Wochen nach Ostermontag – das nächtliche Aufräumen ab 15.01. hätte sie sonst sofort gelöscht.
- Hilfe: Thema „Osterkarte verschicken und Osterwand“, Frage und Suchwörter.
- Test: tests/osterkarten.test.mjs (neu), tests/weihnachtsgruss.test.mjs angepasst + Browser-Prüfung.

## 4.235.0 – 2027-01-01 – 🏠 Zuhause-Begrüßung: „Willkommen zu Hause – du hast 3 neue Nachrichten“ (KC-CLUB-HEIMKEHR) · nur App

Wunsch Hansi 1.1.2027: „Geofencing. Wenn ich nach Hause komme … eine Art Ansage“ – „Ja so bauen und einspielen, gesprochen, für alle, 1 bis 8“.
- Baut auf dem vorhandenen Baustein „📍 Hinweise am Ort“ / „🏠 Hier ist mein Zuhause“ auf (KC-CLUB-ORT, KC-CLUB-ANGEKOMMEN) – kein zweiter
  Standort-Baustein. Kommt man zu Hause an und die App ist offen, erscheint statt der kurzen Meldung ein Fenster „🏠 Willkommen zu Hause“:
  neue Nachrichten · Offenes bei Terminen, Abstimmungen, Aufgaben · Dienst heute/morgen · neue Pinnwand-Zettel · Geburtstage · Garten
  (Durst, Samentütchen). Jede Zeile führt beim Antippen dorthin. Die Begrüßung wird gesprochen; sperrt der Browser die Stimme, hilft „🔊 Vorlesen“.
- Einstellbar je Gerät (⚙️ → 🔒 Privatsphäre, unter „📍 Hinweise am Ort“): an/aus (ab Werk aus), sprechen, Umkreis 100/150/200/500 m, was angesagt
  wird (6 Häkchen), „Status auf verfügbar stellen“ (nur von „abwesend“), „🤫 Ruhe unterwegs“ (eindeutig nicht zu Hause → keine gesprochenen
  Ansagen; Anklopfen klingelt weiter), „▶️ Jetzt ausprobieren“. Höchstens alle 2 Stunden; wer gerade etwas eingibt, wird nicht unterbrochen.
- Weg 2: „🔗 Link für die Handy-Automatik“ (…/#zu=zuhause) – eine Automatik des Handys („wenn ich ankomme“) kann die Begrüßung von selbst starten,
  weil eine Web-App im Hintergrund keinen Standort bekommt.
- Datenschutz: Das Zuhause bleibt nur auf dem Gerät, kein neuer Server-Befehl, Zahlen aus dem, was die App ohnehin geladen hat.
- Sichtbar ist es für alle, für die „📍 Hinweise am Ort“ freigegeben ist (Admin → Freigaben; Stand heute: nur Admin).
- Test: tests/heimkehr.test.mjs (neu) + Browser-Prüfung.

## 4.234.0 – 2027-01-01 – 🔑 Falsche-Link-Wächter zählt Test-Einträge nicht mehr mit (KC-CLUB-WAECHTER-OHNE-TEST) · nur Datenbank

Fund Hansi 1.1.2027: Mitteilung „🟡 Wächter: 1 meldet sich – Falsche-Link-Wächter: 6 falsche Links in 24 Std.“
- **Ursache:** Alle sechs Einträge waren die automatische Prüfung der App im Test-Browser (grund = 'test'), die der Server selbst schon als Test
  erkennt und ablehnt. Die Wächter-Zählung (kc_club_waechter_lage → sicherheit.fremd) zählte diese Zeilen trotzdem mit.
- **Behoben (an der Quelle):** die Zählung schließt grund = 'test' aus – wie der Sofort-Alarm im Server es schon immer tut. Die Test-Einträge
  bleiben unter Admin → 🔒 Sicherheit → Fremdzugriffe sichtbar. Echte falsche Links und Programme melden sich unverändert.
- Geprüft in der Datenbank: vorher n24 = 6, nachher n24 = 0; die 5 echten Einträge der letzten 7 Tage zählen weiter.
- Migration: supabase/migrations/20270101_kc_club_waechter_ohne_test.sql (angewendet am 1.1.2027).

## 4.233.0 – 2027-01-01 – 🔽 Chat-Übersicht: Filter Gelesen / Nicht gelesen / Neu für mich (KC-CLUB-CHAT-FILTER) + ein Klapp-Knopf (KC-CLUB-CHAT-KLAPPKNOPF) · nur App

Wunsch Hansi 1.1.2027: „Noch filtern nach gelesene und ungelesene Nachrichten“ – Konzept B: ein Knopf, alle 4 Stufen, springt zurück.
- Rechts neben „🕒 Zeit · 👥 Art · 🔤 Name“ steht der Knopf **🔽 Alle**. Jedes Antippen schaltet weiter:
  Alle → ✔✔ Gelesen → 📭 Nicht gelesen → 🔴 Neu für mich → Alle. Hinter dem Filter steht die Anzahl der Chats.
- Gelesen / Nicht gelesen richtet sich nach der eigenen letzten Nachricht (dieselbe Angabe wie die Haken in der Zeile). „Angekommen“ und
  „gesendet“ zählen als nicht gelesen; eine Gruppe gilt erst als gelesen, wenn alle gelesen haben.
- Ist ein Filter an, steht darunter „Filter …: 3 von 21 Chats“ mit „✕ Alle zeigen“. Der Filter wirkt zusammen mit Zeit/Art/Name, auch im Archiv,
  bei den Favoriten und in der Kartei (dort in einer eigenen kleinen Leiste).
- Der Filter wird nicht gespeichert: nach einem Neustart der App steht er wieder auf „Alle“. Kein zusätzlicher Server-Aufruf.
- **Ein Klapp-Knopf statt zwei (KC-CLUB-CHAT-KLAPPKNOPF, Wunsch Hansi „nur ein Button, ein Toggle, mit Pfeil – ganz rechts“):** statt der zwei
  schrägen Pfeile steht ganz rechts ein Knopf. Ist etwas offen, heißt er „▲ Zu“ und klappt alle Abschnitte zu; ist alles zu, heißt er „▼ Auf“.
- Test: tests/chat-filter.test.mjs (neu) + Browser-Prüfung.

## 4.232.0 – 2027-01-01 – ❄️ Neujahr: nach dem gesehenen Feuerwerk zurück auf Winter, Jahreszahl blendet sich ein (KC-CLUB-NEUJAHR-WINTER) · nur App

Wunsch Hansi 1.1.2027: „Schalte das Feuerwerk aus, wenn die Mitglieder es gesehen haben. Blende heute immer mal wieder die 2027 ein. Ansonsten
wieder normal auf Winterbetrieb umschalten.“
- Am 1.1. bleibt der Kopf nur so lange Silvester (mit Feuerwerk), bis das große Feuerwerk auf dem Gerät wirklich gesehen wurde (60 Sekunden
  Nachholen). Danach schaltet er von selbst auf den Winterkopf – wie am 2.1.
- Über dem Winterkopf erscheint am 1.1. alle 90 Sekunden für 9 Sekunden die funkelnde Jahreszahl mit „FROHES NEUES JAHR“ (ohne Raketen).
- Keine Disco mehr am 1.1. (an Silvester weiter ab 16 Uhr; Clubabende unverändert).
- Unverändert: Neujahrskarte, Glücksschwein, Samentütchen, Silvesterwand. Wer selbst eine feste Szene gewählt hat, behält sie.
- Test: tests/silvester-schoener.test.mjs und tests/disco.test.mjs angepasst.

## 4.231.0 – 2027-01-01 – 🏡 Club-Garten: die Frage „freigeben?“ wird nachgeholt (KC-CLUB-GARTEN-CLUBFRAGE-NACHHOLEN) · nur App

Fund Hansi 1.1.2027: „Im Club-Garten gibt es keinen Garten von Karla.“
- **Ursache:** Karla hat ihr Neujahrstütchen gesät (Glücksklee), die App aber geschlossen, bevor nach dem Säe-Film die Frage „Gibst du deine Pflanzen
  für den Club-Garten frei?“ kam. Die Frage kam nur direkt nach dem Säen – danach nie wieder. Ohne Antwort bleibt die Pflanze privat.
- **Behoben:** Wer Pflanzen hat und noch nie gefragt wurde, wird beim nächsten Öffnen von „Mein Garten“ gefragt. Freigegeben wird weiterhin nur mit
  dem Ja des Mitglieds – nichts wird ungefragt in den Club-Garten gestellt.
- Test: tests/garten.test.mjs erweitert.

## 4.230.0 – 2027-01-01 – 🎆 Großes Feuerwerk wird nachgeholt, wenn es um 0 Uhr verdeckt war (KC-CLUB-FEUERWERK-GESEHEN) · nur App

Meldung Hansi 1.1.2027: „Ich hab das große Feuerwerk nicht gesehen.“
- **Ursache:** um 0 Uhr liegt die Neujahrskarte über der Startseite; das große Feuerwerk lief dahinter im Kopf – und wurde trotzdem als „gesehen“
  gemerkt, also nicht nachgeholt.
- **Behoben:** es gilt erst als gesehen, wenn es 10 Sekunden lang wirklich frei zu sehen war (Startseite offen, nichts darüber). Solange das am
  1.1. nicht der Fall war, startet es nach, sobald der Kopf frei ist – jetzt 60 statt 30 Sekunden. Neuer Merker, damit auch Geräte mit dem alten,
  falschen Merker es heute noch bekommen.
- Vorschau (⚙️ → Silvester- und Neujahrsgruß → ▶ Vorschau) ebenfalls 60 Sekunden.
- Test: tests/silvester-schoener.test.mjs angepasst.

## 4.229.0 – 2026-12-31 – 🎇 Feuerwerk: Gold- und Silberregen, drehende Sonne (KC-CLUB-GOLDREGEN, KC-CLUB-SONNENRAD) · nur App

Wunsch Hansi 31.12.2026 (mit Foto): „Bau das Feuerwerk noch mit Gold- und Silberregen.“
- Gold- und Silberregen wie eine Palme bzw. Trauerweide: rund 60 feine Sterne je Rakete ziehen lange dünne Schweife, fallen im Bogen herab und
  glitzern am Ende. Selbst gezeichnet, keine fremden Bilder.
- Häufigkeit: etwa jede vierte Rakete, beim großen Feuerwerk um 0 Uhr jede dritte. Kometen und Knistersterne bleiben.
- **Drehende Sonne** (KC-CLUB-SONNENRAD, Hansi mit Foto: „Bau die drehende Sonne auch ein, ins normale“): ein Sonnenrad auf einem Ständer – vier
  Düsen drehen sich und versprühen weiß-goldene oder silberne Funken als Spirale. Im normalen Feuerwerk alle 14–24 Sekunden für 6 Sekunden an
  wechselnder Stelle, beim großen Feuerwerk alle 5–9 Sekunden (bis zu zwei gleichzeitig).
- **Jahreszahl im großen Feuerwerk** (KC-CLUB-FEUERWERK-JAHR, Hansi mit Beispielbild): die neue Jahreszahl als hellblaue Lichtlinie mit funkelnden
  Sternchen, darunter „FROHES NEUES JAHR“ – selbst gezeichnet (das fremde Bild wird nicht verwendet). Erscheint kurz nach dem Start für 10 Sekunden
  und dann alle 24 Sekunden wieder.
- Test: tests/silvester-schoener.test.mjs erweitert.

## 4.228.0 – 2026-12-31 – 👆 Kassen live: Bedienung am Tablet als Ampel (KC-CLUB-KASSEN-BEDIENUNG) · App + Server 4.121.0

Hansi 31.12.2026: Bedienung am Tablet in der Club-App „nur kurz als Ampel“, Grenzen „Ja, so bauen“. Admin → 🧾 Kassen live: je Kasse eine Zeile
„Kasse 1 · Bedienung“ für die letzten 15 Minuten, der schlechteste Wert zählt (Warengruppe wechseln, Bon speichern, Hänger).
- Grün unter 1 Sekunde, gelb ab 1 Sekunde, rot ab 3 Sekunden oder ab 5 Hängern. Ohne Messung grau, nie grün.
- Nur lesen aus `kc_kassen_statistik_fenster`, keine Migration. Eine kleine Abfrage beim Öffnen, danach höchstens jede Minute.
- Nach dem nächsten Markttag die Grenzen prüfen (bisher nur 14 gemessene Bons).
- Test: tests/kassen-live.test.mjs.

## 4.227.0 – 2026-12-31 – 🎆 Um 0 Uhr das große Feuerwerk (10 Minuten), Funkensonnen, Leuchtspuren (KC-CLUB-FEUERWERK-MITTERNACHT) · nur App

Wunsch Hansi 31.12.2026: „Um 0 Uhr mehr Feuerwerk, unten rechts und links stehende Funkensonnen. Bei einigen Raketen mehr Leuchtspuren. Mach
Konzept.“ → „Ja so bauen und einspielen. Das große Feuerwerk 10 Minuten.“
- **Großes Feuerwerk:** am 1.1. von 0:00 bis 0:10 Uhr deutscher Zeit – etwa 3 Raketen je Sekunde, größere Sterne, zum Auftakt eine Salve aus fünf.
  In dieser Zeit wechselt der Kopf nicht zur Disco.
- **Nachholen:** wer um 0 Uhr nicht in der App war, sieht es am 1.1. beim ersten Öffnen einmal für 30 Sekunden (je Gerät gemerkt).
- **Funkensonnen:** zwei stehende Fontänen unten links und rechts, nur während des großen Feuerwerks.
- **Leuchtspuren (immer):** etwa jede dritte Rakete ist Goldregen (lange goldene Schweife), Komet (wenige dicke Sterne mit Schweif) oder
  Knisterstern (zerplatzt am Ende noch einmal).
- **Bremse:** auf langsamen Geräten wird automatisch nur die halbe Menge Funken gezeichnet. Kein Ton.
- **Stroboskop nachgebessert** (Hansi: „kommt noch nicht gut zur Geltung“): 3 statt 2 Sekunden, jetzt **im Nebel** (Sekunde 41–44, Hansi: „sollte kommen, wenn der Nebel da ist“), jeder Blitz kurz und hell mit Abklingen,
  dazwischen fast schwarz; die Tänzer bewegen sich nur noch von Blitz zu Blitz (Einzelbilder); Spots und Lichtpunkte in der Zeit aus. Weiter
  höchstens 3 Blitze je Sekunde.
- **Nebelmaschine** (Hansi: „der Nebel muss rechts vom Discjockey aus einer Nebelmaschine kommen“): Kasten mit Düse und Lämpchen rechts neben dem
  DJ-Pult; der Nebel strömt von dort nach rechts über die Tanzfläche (vorher kam er vom rechten Rand).
- Vorschau des großen Feuerwerks: ⚙️ → Silvester- und Neujahrsgruß → ▶ Vorschau → „🎇 Großes Feuerwerk um 0 Uhr“.
- Test: tests/silvester-schoener.test.mjs erweitert (Zeiten, Nachholen nur einmal, keine Disco, Funkensonnen, Leuchtspuren, Bremse).

## 4.226.0 – 2026-12-31 – 🩹 Club-Küche Nr. 1: Titelseite im Druck wieder passend (KC-CLUB-MAGAZIN-TITEL-LOGO)

Hansi 31.12.2026: „Ganze Front passt nicht mehr“ – die Regeln für Kochmütze und Bildzeile standen in magazin/premium.css (nur Bildschirm),
der Druck übernimmt nur Regeln außerhalb von @media. Jetzt in gestaltung.css: Mütze klein neben CLUB-KÜCHE, Bildzeile unter dem Bild.

## 4.225.0 – 2026-12-31 – ⚡ Disco: kurzes Stroboskop vor dem Nebel, mit eigenem Schalter (KC-CLUB-DISCO-STROBO) · nur App

Wunsch Hansi 31.12.2026: „Stroboskop-Effekt in die Disco – aber nur kurz, nicht zu oft und nicht zusammen mit Laser. Mach Konzept.“ → „Ja so
einspielen, vor Nebel, Schalter an, ja trotzdem laufen.“
- Einmal je Disco-Durchgang, 2 Sekunden (Sekunde 35–37): nach dem zweiten Laser (endet bei 34), vor dem Nebel (ab 38).
- Bewusst sanft: höchstens 3 Blitze je Sekunde (anerkannte Grenze für Bildschirme), kein Vollweiß (halbe Deckkraft), nur im Kopf bzw. auf der
  Bühne – nie über den ganzen Bildschirm.
- Schalter ⚙️ → ✨ Effekte → „⚡ Stroboskop in der Disco“ (je Gerät, ab Werk an). Läuft wie die ganze Disco-Szene auch bei „Bewegung reduzieren“.
- Test: tests/silvester-schoener.test.mjs erweitert (Zeiten, nie mit Laser, vor Nebel, Blitzzahl, Schalter).

## 4.224.0 – 2026-12-31 – 🧑‍🍳 Club-Küche Nr. 1: Kochmütze im Titel, Himmel ohne Sterne, Rückseite gerade (KC-CLUB-MAGAZIN-TITEL-LOGO)

Hansi 31.12.2026: Kochmütze aus dem Club-Logo mit „since 1991“ links neben CLUB-KÜCHE, so hoch wie die Überschrift. Titelbild (Druck) ohne Sterne und Halbmond.
Bildzeile steht unter dem Titelbild statt über dem Titelthema. Rückseite: Überschrift gerade, neu „à la Köcheclub“.

## 4.223.0 – 2026-12-31 – 🥬 Club-Küche Nr. 1: Rückseite mit Grünkohl-Grafik (KC-CLUB-MAGAZIN-RUECKSEITE)

Hansi 31.12.2026: „Gibt es noch ein besseres Grünkohlblatt?“ – Grafik von Hansi (ohne Wasserzeichen geprüft, Nutzung laut Hansi erlaubt) statt des Emojis
im hellen Kreis der Rückseite. Rahmen, Texte und Stempel unverändert.

## 4.222.0 – 2026-12-31 – 🎁 Mein Club-Jahr: persönlicher Jahresrückblick, für den Admin alle im Vergleich (KC-CLUB-MEIN-JAHR) · App + Server 4.120.0 + Datenbank

Wunsch Hansi 31.12.2026: „Eine personalisierte Statistik. Hallo Manfred, so war dein Jahr 2026 mit der Köcheclub-App … auf Kopfbogen mit Logo und CD“ und „als Vergleich
will ich die Blätter der anderen sehen als Statistik. Alle gesamten auf ein Blatt oder mehrere Blätter“. Konzept: KICC docs/club-app-mein-jahr/KONZEPT.md.
- **Meins → 🎁 Mein Club-Jahr:** Zeit in der App, geschriebene und bekommene Nachrichten, Menüpunkte („x von y“ mit Balken), Nachrichten je Monat, Lieblingsplätze, Termine,
  Abstimmungen, Fotos, Anrufe, liebste App-Zeit. Vorlesen, dazu eine Seite auf dem Club-Kopfbogen (PDF, Drucken, Ablegen). Werte mit 0 entfallen.
- **Startkarte** „Dein Club-Jahr ist fertig“: einmal je Gerät zwischen 2. und 31. Januar, erst nach dem Neujahrsgruß.
- **Technik → 🎁 Club-Jahr: alle im Vergleich** (nur Admin): Liste nach neun Werten sortierbar, Name antippen zeigt das Blatt. Druck: Übersicht, Einzelblätter oder beides.
- **Festgeschrieben** wird einmal am 2. Januar, 4 Uhr. Vorher sieht nur der Admin vorläufige Zahlen. Nur Anzahl und Dauer, nie Inhalte; das Mitglied liest, dass der Admin
  die Zahlen im Vergleich sieht. Fußnote für 2026: Zeit und Menüpunkte erst seit 8.11., Nachrichten seit Ende September.
- Nicht dabei: Aushilfen, Gäste, Testkonten, Probephase.
- Migration 20261231_kc_club_mein_jahr.sql. Tests: tests/mein-jahr.test.mjs, tests/mein-jahr.browser.mjs, tools/db-test/mein-jahr-lokal.sql.

## 4.221.0 – 2026-12-31 – 🔒 Aufwandsentschädigung: Festschreiben, Ausgezahlt, Doppelt-Sperre (KC-CLUB-AUFWAND-ABSCHLUSS) · App + Server 4.119.0 + Datenbank

Wunsch Hansi 31.12.2026: „bau Festschreiben, Ausgezahlt und Doppelt-Sperre“. Nur für den Admin; Mitglieder sehen nichts und bekommen keine Nachricht.
- **Festschreiben:** Abrechnung bekommt eine Nummer (AE-2026-001) und feste Zahlen – nur mit Betrag je Stunde und ohne offene Klärung.
- **Ausgezahlt:** Datum, bar oder Überweisung; die Anträge auf dem Blatt werden im selben Schritt auf „erstattet“ gesetzt.
- **Storno** mit Grund; nimmt genau diese Anträge zurück. Die Nummer bleibt vergeben.
- **Doppelt-Sperre in der Datenbank:** je Person und Weihnachtsmarkt eine gültige Abrechnung; Anträge darin lassen sich nicht einzeln erstatten, ablehnen oder
  im Betrag ändern, Vorschüsse der Person sind bis zum Storno gesperrt.
- Warnung, wenn festgeschriebene Blätter einen anderen Betrag je Stunde haben als jetzt eingestellt.
- Migration 20261231_kc_club_abrechnung.sql. Tests: tests/aufwand-abschluss.test.mjs, tools/db-test/100_abrechnung_test.sql.

## 4.220.0 – 2026-12-31 – 🪩🎆 Silvester schöner: Kugel tiefer und heller, Laser, echtes Feuerwerk auch in der Mitte, Disco erst ab 16 Uhr (KC-CLUB-SILVESTER-SCHOENER) · nur App

Wunsch Hansi 31.12.2026: „Die Disco an Silvester und das Feuerwerk sieht nicht gut aus. Die Spiegelkugel und Spot sollen tiefer und besser zu sehen
sein. Und erst ab 16.00 Uhr aktivieren. Das Feuerwerk muss besser sein und auch in der Mitte, nicht nur am Rand.“ + „evtl. noch einen kurzen Laser-Effekt“.
- **Spiegelkugel im Kopf:** hing winzig ganz oben unter dem Griff – jetzt tiefer (unter der Begrüßung), fast doppelt so groß, mit Lichthof und hellem
  Rand. Die Lichtpunkte sind größer und heller.
- **Spots:** vier bunte Lichtkegel schwenken aus der Kugel über die Tanzfläche – schon beim Tanzen, nicht erst im Nebel.
- **Laser:** zweimal je Lauf für 5 Sekunden grüne und rote Strahlen aus den oberen Ecken.
- **Feuerwerk:** statt neun kleiner ✨🎆 hinter den Karten jetzt echte Raketen auf einer eigenen Fläche über dem Kopf – sie steigen auf, platzen mit
  Lichtblitz zu bunten Sternen, die absinken und verglühen. Jede zweite Rakete startet in der Mitte. Tippen geht hindurch; läuft nur, solange die
  Startseite zu sehen ist.
- **Disco zu Silvester erst ab 16 Uhr** (31.12., deutsche Zeit); der 1.1. bleibt ganztags. Clubabende unverändert.
- Die Bühne „Nur Musik hören → Disco“ behält ihre Kugel-Lage, bekommt aber Lichthof, Spots und Laser mit.
- Test: tests/silvester-schoener.test.mjs.

## 4.219.0 – 2026-12-31 – 🏛️ Club-Küche Nr. 1: Titelbild im Heft auf die Häuser zugeschnitten (KC-CLUB-MAGAZIN-TITELFOTO-1)

Hansi 31.12.2026: „Lass mal den unteren Marktplatz weg und mach mal die Häuser … das neue colorierte … Lichtspiegelung weg … oben links die Tannen mit Kugel weg …
unter dem Bild ergänzen: St. Christophorus Kirche“
- **Titelbild im Heft** (leicht colorierte Zeichnung): auf Kirche, Rathaus und Häuser zugeschnitten, ohne gelbe Lichtspiegelung auf dem Platz, ohne Tannenzweig mit Kugeln oben links.
  In der App bleibt das farbige Foto.
- **Bildzeile:** „Altes Rathaus und St.-Christophorus-Kirche – KI-generiert“.

## 4.218.0 – 2026-12-31 – 🥬 Club-Küche Nr. 1: Rückseite überarbeitet, Titelbild bereinigt (KC-CLUB-MAGAZIN-RUECKSEITE · KC-CLUB-MAGAZIN-TITELFOTO-1)

Hansi 31.12.2026: „Der Rahmen der Rückseite muss mit der Front übereinstimmen in Farbe und Maßen. Das Grün … etwas heller machen, verbraucht zu viel Tinte …“
- **Rückseite:** goldener Doppelrahmen wie die Titelseite des A5-Hefts (#c9a44c, 14/19 px), Kohl-Kreis hell (weniger Tinte), „★ Seit 1995 ★“ ganz unten,
  „Leckere Zutaten wie schon bei der Oma“, ohne Mettendchen. Bild in Heftgröße (1120 × 1590).
- **Titelbild:** störender Zweig oben rechts entfernt (Zeichnung fürs Heft und farbige Fassung in der App).

## 4.217.0 – 2026-12-31 – ⚡ Kontingent der direkten Leitung vorsichtig gezählt (KC-CLUB-RT-ZAEHLER-VORSICHTIG) · App + Server + Datenbank

Anlass: Frage Hansi „Nimmt man der Leitung nicht Kapazität weg?“ – Supabase zählt Senden und jedes Empfangen einzeln, unser Zähler nur das Senden.
- **Zähler:** jedes Signal zählt jetzt doppelt. Das ist eine Obergrenze (hört niemand zu, zählt Supabase nur eins) – die Bremsen bei 70/95 % greifen eher zu früh als zu spät.
- **Eine Stelle:** Trigger an `kc_club_rt_zaehler`; gilt damit auch für KC Manager, Stand und Datenfluss. Grenzen und Funktionen unverändert. Bisherige Monate einmal umgerechnet.
- **Anzeige/Warnung:** „höchstens … von 2 Mio. Signalen“ mit Hinweis auf Supabase → Usage.
- **Nicht mitgezählt** bleiben Anwesenheit und die Datenfluss-Meldungen von Spiegelung/Programmfluss (Dezember rund 4.200) – durch die doppelte Zählung derzeit gedeckt.
- **Reihenfolge beim Einspielen:** zuerst `supabase/migrations/20261231_kc_club_rt_zaehler_vorsichtig.sql`. Tests: tools/db-test/rt-zaehler.sql, tests/direkt.test.mjs.

## 4.216.0 – 2026-12-31 – 📊 Direkte Leitung: wie viele, wie schnell – auch in den Details der Nachricht (KC-CLUB-DIREKT-MESSUNG) · App + Server + Datenbank

Wunsch Hansi 31.12.2026: „Auswertung, wie viele über die direkte Leitung gehen und wie schnell … mit Vergleich zum alten Weg, und in der Info zu der Nachricht auch anzeigen.“
- **ℹ️ Details einer Nachricht:** je Empfänger „⚡ über direkte Leitung in 0,4 s“ bzw. „🔄 über den normalen Weg in 2,4 s“. Das sehen Absender und Admin; Empfänger
  sehen nur ihre eigene Zeit. Bei Inkognito und bei Empfängern, deren App zu war, steht nichts. Ohne Rückmeldung wird das gesagt.
- **📊 Auswertung (Admin):** ⚡ Direkte Leitung → Auswertung: heute/7/30 Tage, Anteil direkt, je Art, Gründe für den alten Weg, Vergleich der typischen Zeit. Nur Summen; Zeiten ab 20 Messungen.
- **Messung:** vom Speichern bis zur Anzeige, mit der Uhr des Servers; enthält den Rückweg der Meldung, ist also eher zu lang. Alter Weg nur, wenn der Chat beim Senden schon offen war.
- **Keine zusätzlichen Anfragen der App:** Messwerte fahren mit „Chat laden“, Online-Meldung und Express-Fenster mit.
- **Daten:** neue Tabelle `kc_club_direkt_messung` je Nachricht und Empfänger (kein Text, kein Absender), 31 Tage, nicht gespiegelt, nur service_role.
- **Reihenfolge beim Einspielen:** zuerst `supabase/migrations/20261231_kc_club_direkt_messung.sql`. Fehlt sie, wird nur nicht gemessen.
- Tests: tests/direkt.test.mjs, tests/direkt.browser.mjs, tools/db-test/rt-direkt.sql.

## 4.215.0 – 2026-12-31 – 🏎️ Express, normale und wichtige Nachrichten stehen sofort im Chat (KC-CLUB-DIREKT) · App + Server + Datenbank

Wunsch Hansi 31.12.2026: „Wie können wir Express weiter beschleunigen? Gäbe es eine direkte Leitung, dass die Nachricht schon direkt in den Chat der anderen
Person eingetragen wird?“ – „Ja bauen und auch für normale Nachrichten vorbereiten.“
- **Vorher:** Über die direkte Leitung kam nur „es gibt Neues“; die App wartete 0,5 s (Chat offen) bzw. 1,5 s und lud dann den Chat bzw. die ganze Startseite.
- **Jetzt:** Wer in der App ist, bekommt die gespeicherte Express-Sendung gleich mit – Chat offen: sie steht sofort da; sonst geht das Express-Fenster sofort auf.
- **Verschlüsselt:** AES-GCM mit eigenem Schlüssel je Person; er wechselt bei jeder Zugangsänderung (abgemeldete Geräte lesen nichts mit), liegt nie auf dem
  Gerät und nie im Notfall-Paket. Der Versand legt nichts in der Datenbank ab. Gesperrte und beendete Zugänge bekommen nichts.
- **Die Datenbank bleibt maßgeblich:** erst speichern, dann schicken; danach gleicht die App ab. Klappt es nicht, gilt der bisherige Weg. „Gelesen“ zählt wie bisher.
- **Ohne Text** (nur das Fenster, Inhalt wird geholt): Anlagen, Einmal-Foto, ⏳ Selbstlöschen, 🔒 verschlüsselt. Notfall, Abstimmung, Kontaktkarte: unverändert.
- **Absender wartet nicht mehr** auf Push und Mail; das Ergebnis je Empfänger kommt nach. Bleibt es 30 s aus, sagt die App das ehrlich.
- **Normale und ❗ wichtige Nachrichten:** derselbe Weg, **ab Werk an** (Hansi 31.12.2026: „jetzt einspielen auch für normale und wichtige“). Abschalten ohne Update: Admin → LED ⚡ Direkte Leitung → „Direkt in den Chat eintragen“.
- **Kosten:** kein neuer Dienst. Je Empfänger in der App ein Signal mehr im Monats-Kontingent; Sparbremse bei 95 % (Express) bzw. 70 % (normal).
- **Reihenfolge beim Einspielen:** zuerst `supabase/migrations/20261231_kc_club_rt_direkt.sql`, dann Server und App. Fehlt die Funktion, läuft alles wie bisher.
- Rückweg: beide Schalter aus.
- Tests: tests/direkt.test.mjs, tests/direkt.browser.mjs, tools/db-test/rt-direkt.sql.

## 4.214.0 – 2026-12-30 – ✨ Drei neue Kluge Helfer im Chat: 📎 Anhang vergessen · 📞 Nummern/🗺️ Adressen antippen · 🎂 Geburtstag (KC-CLUB-KLUGE-HELFER-2) · nur App

Wunsch Hansi 30.12.2026: „Alle bauen, aber checken, ob es sinnvoll ist, ob es das nicht schon gibt, und einfach zu bedienen.“ Sieben Vorschläge geprüft:
- **Gebaut – 📎 Anhang vergessen?** Text spricht von einem Anhang („im Anhang“, „anbei das Foto“ …), es hängt aber nichts dran → eine Rückfrage vor dem
  Senden („Ja, ohne Anhang senden“ / „Zurück – erst anhängen“). Nicht bei einem Link im Text, nicht in Zitaten. Schalter in ⚙️ → ✨ Kluge Helfer.
- **Gebaut – 📞 Nummern und 🗺️ Adressen antippen:** Telefonnummern in Nachrichten rufen beim Antippen an; Adressen (Straße + Hausnummer) zeigen den Weg
  (vorhandene Routen-Funktion). Strenge Regeln gegen Fehlalarme (kein Datum, keine Uhrzeit, keine IBAN, kein „Radweg 3“). Eigener Schalter.
- **Gebaut – 🎂 Geburtstag im Zweier-Chat:** in der vorhandenen Zeile „📌 Für dich“ (kein neues Banner) – „🎉 Gratulieren“ legt den Glückwunsch ins
  Schreibfeld, gesendet wird erst mit ➤. Nur freigegebene Geburtstage; weg, sobald man gratuliert hat oder „Nein danke“ tippt. Eigener Schalter (Wunsch Hansi: „in Einstellungen einstellbar wie die anderen Helfer“).
- **Nicht gebaut, weil schon da:** „Neu ab hier“ (Linie „⬇ Neue Nachrichten“ seit 1.12.0) · „spät abends senden?“ (jedes Mitglied hat seine Ruhezeit,
  „⏰ Später senden“ gibt es).
- **Nicht gebaut, weil es mehr stört als hilft:** „Das geht an alle“ (Anreden in Gruppen sind normal – die Frage käme ständig) · „Was habe ich
  verpasst?“ (leisten „📌 Für dich“ und die Linie bereits).
- Alles rechnet nur die App auf dem Handy; nichts geht an den Server oder fremde Dienste. Kein Lookbehind (ältere iPhones).
- Test: tests/kluge-helfer.test.mjs erweitert.

## 4.213.0 – 2026-12-30 – 🗑️ Fremde Anmeldeversuche: Löschknopf mit Sicherheitsabfrage (KC-CLUB-FREMDZUGRIFF-LOESCHEN) · App + Server

Wunsch Hansi 30.12.2026: „Baue mir hier einen Löschbutton ein. Mit Sicherheitsabfrage. Sonst werden es zu viele Meldungen.“
- Über der Liste zwei Knöpfe: „🗑️ Test-Einträge löschen (n)“ (nur die 🧪 Test-Anmeldeversuche) und „🗑️ Alle löschen (n)“.
- Vor dem Löschen kommt eine Sicherheitsabfrage; „Abbrechen“ ist vorbelegt.
- Nur der Admin. Der Server sichert die Einträge vorher ins Protokoll (fremdzugriff_geloescht) – scheitert die Sicherung, wird nichts gelöscht.
- Test: tests/fremdzugriff.test.mjs erweitert.

## 4.212.0 – 2026-12-30 – 👁️ Gelesen-Meldung für den Admin: „Klaus hat gerade deine Nachricht von 10:36 gelesen“ (KC-CLUB-GELESEN-MELDUNG) · App + Server + Datenbank

Wunsch Hansi 30.12.2026: „Wenn ein Mitglied meine Nachricht gelesen hat, will ich eine Meldung haben.“ Entscheidungen: nur der Admin bekommt Meldungen ·
Push nur bei Einzel-Nachrichten · Schalter in den Einstellungen + je Nachricht · kein Hinweis in der Hilfe (die blauen Haken zeigen es ohnehin).
- Öffnet ein Mitglied eine Unterhaltung, entsteht für jede bis dahin ungelesene Nachricht des Admins (höchstens 7 Tage alt) genau ein Eintrag –
  darum kommt jede Meldung nur einmal je Person und Nachricht.
- **App offen:** Hinweis oben „👁️ Klaus hat gerade deine Nachricht von 10:36 gelesen“ (über die direkte Leitung, sonst mit dem nächsten Abgleich).
  Antippen öffnet die Unterhaltung. Mehrere Nachrichten: „… deine 3 Nachrichten“; mehrere Leser: „Klaus, Anne und 4 weitere haben …“.
- **App zu:** Push aufs Handy – nur bei Einzel-Nachrichten; bei Gruppen und Rundschreiben nicht.
- Einstellungen → „👁️ Gelesen-Meldung (nur Admin)“ (Standard an). Je Nachricht im Menü: „🔕 Keine Gelesen-Meldung“ / „🔔 Bescheid, wenn gelesen“.
- Kein Inhalt wird gespeichert oder verschickt – nur wer wann geöffnet hat (wie die Lese-Haken). Einträge werden nach 30 Tagen gelöscht.
- Datenbank: kc_club_gelesen_meldung, kc_club_gelesen_wunsch (geschützt, nur Server).
- Test: tests/gelesen-meldung.test.mjs.

## 4.211.0 – 2026-12-30 – 🧪 Fremde Anmeldeversuche: Test-Browser steht als „Test-Anmeldeversuch“ in der Liste (KC-CLUB-FREMDZUGRIFF-TEST) · App + Server + Datenbank

Fund Hansi 30.12.2026: viele „❓ Schlüssel unbekannt“ von „Linux-PC · Chrome 159“ – „Kann es Thomas sein?“ Nein: die Kurzkennung gehört zum festen
Test-Schlüssel der automatischen Prüfungen (kein echter Zugang, jede Anfrage wurde abgelehnt). Hansi: „in die Liste eintragen als Test-Anmeldeversuche“.
- Solche Versuche stehen jetzt als „🧪 Test-Anmeldeversuch“ in der Liste, mit dem Hinweis „Automatische Prüfung der App (Test-Browser) – kein Mitglied, kein Fremder“.
- Sie lösen keinen Alarm aus und zählen nicht für die Alarm-Schwelle. Die Bremsen gegen Fluten gelten weiter.
- Die Überschrift nennt, wie viele der abgelehnten Versuche Tests waren.
- Datenbank: Art „test“ erlaubt; die 14 bisherigen Einträge des Test-Schlüssels wurden umbenannt (nichts gelöscht).
- Offen: Auf welchem Weg ein Testlauf den echten Server erreicht hat, ist nicht gefunden (die Prüfungen sperren die Server-Adressen eigentlich).
- Test: tests/fremdzugriff.test.mjs.

## 4.210.0 – 2026-12-30 – ▦ Kachel-Anzahl oben umschalten: 2 → 3 → 4 (KC-CLUB-KACHEL-ZAHL-OBEN) · nur App

Wunsch Hansi 30.12.2026: „Oben links neben dem Schalter zum Ein- und Ausklappen eine 2, 3, 4 – als Umschalter“ („der Griff ganz oben, nur auf der Startseite“).
- Neuer kleiner Knopf „▦ 2“ links neben dem Griff im Kopf der Startseite. Antippen schaltet weiter: 2 → 3 → 4 → 2 Kacheln nebeneinander.
- Die Zahl am Knopf zeigt den Stand. Es ist dieselbe Einstellung wie „Kachelgröße“ in den Einstellungen (kein zweiter Speicher), gilt je Gerät.
- Test: tests/kachel-zahl-oben.test.mjs.

## 4.209.0 – 2026-12-30 – 🥬 Club-Küche Nr. 1: Rückseite mit Grünkohl-Anzeige (KC-CLUB-MAGAZIN-RUECKSEITE)

Hansi 30.12.2026: „Was könnte hinten auf den Deckel? In professionellen Magazinen ist dort meistens Werbung.“ – Entwurf A gewählt:
„ohne farbigen Hintergrund, seit 1995 … Leckere Zutaten wie schon bei Großmutter … jedes Jahr auf dem Weihnachtsmarkt Werne“.
- **Anzeige in eigener Sache:** „★ Seit 1995 ★ CLUB-GRÜNKOHL – „Da weiß man, was man hat!“ – 1 Tonne frisch gekocht!“ (Bild `magazin/rueckseite/nr01-gruenkohl.webp`).
- **App:** letzte Seite nach dem Impressum (Register „Rückseite“, nicht im Inhaltsverzeichnis).
- **A5-Heft / Teilen:** die Anzeige ist die Rückseite (statt Logo mit Kochmütze); Ausgaben ohne Anzeige wie bisher.
- Tests: `tests/magazin-aufbau.test.mjs`, `tests/magazin-raetsel.test.mjs`.

## 4.208.0 – 2026-12-30 – 📄 Abrechnungsblatt Aufwandsentschädigung je Person, vorerst nur Admin (KC-CLUB-AUFWAND-BLATT) · App + Server 4.118.0 · DB-Migration

Hansi 30.12.2026: „bereite das Abrechnungsblatt vor, erstmal nur für Admin, und baue ein Eingabefeld für den Betrag ein, damit das änderbar ist“.
- Büro → 🎄 Weihnachtsmarkt → „<Jahr> › Aufwandsentschädigungen“: Feld **Betrag je Stunde** (gilt für alle, jederzeit änderbar, frühere Beträge bleiben gespeichert).
  Ohne Betrag steht überall „Betrag offen“, nie 0 €.
- **Abrechnung je Person:** Stunden, km, Auslagen, Vorschuss, schon Erstattetes, Auszahlungsbetrag und Hinweise. „📄 Blatt ansehen“: eine A4-Seite mit Kopfbogen,
  Anrede, drei Blöcken, Abzügen und Feld für Datum und Unterschrift. Jedes Blatt trägt noch **„ENTWURF“** (Festschreiben und Auszahlen folgen).
- **Stunden:** Sondereinsätze zählen wie Standstunden, Zeit aus Erstattungen zählt mit, jede Minute nur einmal. Unklares sperrt das Blatt, bis es geklärt ist.
- Offene Erstattungsanträge stehen mit auf dem Blatt; ein Hinweis warnt vor zusätzlicher Einzel-Auszahlung (noch keine Sperre).
- Server: `aufwand_laden`, `aufwand_satz_speichern`. Neue Tabelle `kc_club_aufwand_satz` (RLS, nur Club-Server, gespiegelt und gesichert).
- Test: tests/aufwand-blatt.test.mjs. Rückweg: App 4.207.0/Server 4.117.0 mit neuer Nummer; die Tabelle darf stehen bleiben.

## 4.207.0 – 2026-12-30 – 👣 Wege der Mitglieder: „Dokument gelesen“ nennt den Titel (KC-CLUB-SPUR-DOK-TITEL) · App + Server

Wunsch Hansi 30.12.2026: „Welches Dokument hat Willfried sich angesehen? Ich habe gar keins reingestellt“ – in den Wegen stand nur „Dokument gelesen“.
- Die App schickt beim Lesen nur die Kennung des Dokuments mit (nie den Titel).
- Dokumente der App (z. B. Kurzanleitung) und Archiv-Dokumente erscheinen mit Titel: „📄 Dokument gelesen „Wunschbogen““.
- Schutz: Den Titel gibt es nur bei Club-Ordnern und bei Dokumenten, die der Admin selbst geschickt hat. Eigene Dokumente eines Mitglieds
  erscheinen als „🔒 (eigenes Dokument aus dem Archiv)“, Chat-Anlagen bleiben ganz ohne Angabe.
- Gilt für neue Einträge; ältere bleiben „Dokument gelesen“. „Was nutzt jeder?“ zählt unverändert.
- Test: tests/spur-dok-titel.test.mjs.

## 4.206.0 – 2026-12-29 – 💶 Vorschuss je Person eintragen, vorerst nur Admin (KC-CLUB-VORSCHUSS) · App + Server 4.117.0 · DB-Migration

Hansi 29.12.2026: „Der Vorschuss muss zwischendurch eingegeben werden können. Pro Person unterschiedlich“ – „erstmal nur für Admin, aber keine weiteren
Eingaben von Beträgen. Der Stundensatz gebe ich noch bekannt.“
- Büro → 🎄 Weihnachtsmarkt → neues Register **„<Jahr> › Aufwandsentschädigungen“** (ab 2026, nur angezeigt wie „Finanzen“, nur für den Admin).
- **➕ Vorschuss eintragen:** Mitglied, Betrag (bis 5.000 €), Datum, bar/Überweisung, Notiz; Rückfrage vor dem Speichern. Beliebig viele je Person,
  Summe je Person und gesamt. Doppeltes Tippen legt nichts doppelt an.
- **Stornieren mit Grund** statt Löschen – der Eintrag bleibt durchgestrichen stehen und zählt nicht.
- Mitglieder sehen nichts und bekommen keine Nachricht. Die Abrechnung je Person folgt, sobald der Satz je Stunde feststeht (Konzept im KICC).
- Server: `vorschuss_laden`, `vorschuss_speichern`, `vorschuss_stornieren`. Neue Tabelle `kc_club_vorschuss` (RLS, nur Club-Server, gespiegelt und gesichert).
- Test: tests/vorschuss.test.mjs. Rückweg: App 4.205.0/Server 4.116.0 mit neuer Nummer; die Tabelle darf stehen bleiben.

## 4.205.0 – 2026-12-29 – 🧪 Probephase: Abstimmen nicht möglich – jetzt mit klarem Hinweis und Mitteilung an den Admin (KC-CLUB-PROBE-STIMME) · App + Server

Fund Hansi 29.12.2026: „Manfred war heute in der App, war mehrmals in Vorschläge, hat aber nicht abgestimmt! Erkennt man nicht, dass man klicken muss?“
Ursache: Manfred hatte es sechsmal versucht. Seine Probephase (seit 08.10., Frist 11.12.) war abgelaufen, aber nicht entschieden – in der Probephase
lehnt der Server Stimmen ab. Die Knöpfe sahen normal aus, erst nach dem Tippen kam eine Fehlermeldung. Hansi: „Manfred übernehmen und Verbesserungen bauen“.
- Manfred wurde auf Hansis Auftrag übernommen (Probephase beendet, im Protokoll vermerkt).
- **Für das Mitglied:** Wer in der Probephase ist, sieht in den Vorschlägen, im Abstimmungsfenster und hinter Türchen 24 schon vorher den Hinweis
  „🧪 Du bist noch in der Probephase. Abstimmen geht, sobald … dich übernommen hat.“
- **Für den Admin:** Tippt jemand in der Probephase trotzdem auf eine Antwort, bekommen die Admins eine Mitteilung „… möchte abstimmen, ist aber noch in
  der Probephase – übernehmen?“ (höchstens einmal am Tag je Person). Die Sperre selbst bleibt wie gewünscht.
- Test: tests/probe-stimme.test.mjs.

## 4.204.0 – 2026-12-29 – 🚗 Kontoauszug mit km-Abrechnung (KC-CLUB-KONTOAUSZUG-KM) · App + Server · keine DB-Migration

Hansi 29.12.2026: „Baue bei allen unter dem Kontoauszug ein: keine km-Erstattung eingereicht … bei denen, die km eingereicht haben, muss die km-Abrechnung dazu.“
- Unter jedem Kontoauszug (einfach und erweitert) steht „🚗 km-Erstattung“: je Ziel „6 × hin und zurück = 12 Fahrten, 12 × 19 km × 0,30 €“ mit Strecke, Tagen, km,
  Betrag und Stand (eingereicht/erstattet), darunter die Summe. Ohne Antrag: „Keine km-Erstattung eingereicht.“
- Im Antrag stehen die km hin und zurück – eine Fahrt ist die Hälfte. Beträge kommen unverändert aus dem Antrag; abgelehnte Anträge zählen nicht.
- Server: `kontoauszug` liefert zusätzlich `fahrten`. Können sie nicht gelesen werden, steht das da – nie fälschlich „keine“.
- Test: tests/kontoauszug.test.mjs. Rückweg: App/Server 4.203.0.

## 4.203.0 – 2026-12-29 – 🥂 Silvesterwand: Neujahrskarten an alle hängen an einer eigenen Wand (KC-CLUB-SILVESTERWAND) · App + Server

Hansi 29.12.2026: „Baue auch die Silvesterwand ein mit den Silvesterkarten. Die Weihnachtskarten kommen am 06.01.27 weg. Aber nur ausblenden, nicht
löschen, nächstes Jahr wieder verwenden.“
- Zwei Wände im selben Fenster: **🎄 Weihnachtswand** (Weihnachtskarten an alle) und **🥂 Silvesterwand** (Silvester-/Neujahrskarten an alle). Bisher
  hingen alle zusammen an der Weihnachtswand. Geöffnet wird die Wand, deren Anlass gerade zählt (bis 26.12. Weihnachten, danach Silvester); oben
  wechselt ein Knopf zur anderen Wand (mit Anzahl). Knöpfe und Laufschrift heißen entsprechend.
- **Nach dem 06.01.** sind beide Wände abgehängt (Hinweis im Fenster). In der Datenbank bleibt alles stehen – es wird nichts gelöscht.
- Server: `wg_wand` markiert Neujahrskarten (`neujahr`), liefert nach der Saison `vorbei` ohne Karten; bis zu 120 Karten für beide Wände.
- Unverändert: Kartenbilder von Foto-Karten werden wie bisher ab 15.01. entfernt (Regel aus 4.148.0) – die Karte bleibt als Text-Karte.
- Test: tests/weihnachtsgruss.test.mjs.

## 4.202.0 – 2026-12-29 – 🧾 Kontoauszug erweitert: Platz auf der Seite besser genutzt (KC-CLUB-KONTOAUSZUG-PLATZ) · nur App

Fund Hansi 29.12.2026: „Platz besser nutzen. Hätte noch auf Seite 1 gepasst“ (10 Tage standen auf 2 Blättern, das erste war halb leer).
- Ursache: Die Höhe jeder Zeile wurde zu groß geschätzt – ausgeblendete Hinweise und doppelte Buchungen zählten mit – und je Blatt war zu wenig Platz angesetzt.
- Jetzt zählt nur, was gedruckt wird, und die Maße stammen aus dem echten Druckbild. Erklärzeile und Fußzeile werden eingerechnet und stehen nie allein.
- Zahlen, Spalten und Bilder unverändert. Test: tests/kontoauszug.test.mjs. Rückweg: App 4.201.0.

## 4.201.0 – 2026-12-29 – 📬 Der Postkasten heißt wie der Anlass: Meine Neujahrspost, Osterpost, Pfingstpost … (KC-CLUB-GRUSSPOST-NAME) · nur App

Hansi 29.12.2026: „Nenne es dann immer, wie der Anlass ist, z. B. Meine Neujahrspost, Meine Osterpost, Meine Pfingstpost.“
- „📬 Meine Weihnachtspost“ heißt jetzt nach dem Anlass, der gerade zählt: bis 26.12. Weihnachtspost, danach bis 06.01. **Neujahrspost**; Osterpost und
  Pfingstpost kommen von selbst, sobald diese Anlässe freigeschaltet sind. Außerhalb der Grußzeiten: „Grußpost“.
- Gilt für Überschrift, Knöpfe, den leeren Postkasten und den Hinweis nach dem Einplanen. Der Name steht einmal je Anlass in WG_ANLAESSE (`post`).
- Test: tests/weihnachtsgruss.test.mjs.

## 4.200.0 – 2026-12-29 – 👁️ Eigene Grußkarten ansehen – geplant und gesendet (KC-CLUB-WEIHNACHTSGRUSS-ANSEHEN) · App + Server

Hansi 29.12.2026: „Ich habe eine Silvesterkarte vorbereitet. Die soll automatisch versendet werden. Ich kann sie aber nicht aufrufen und nochmals ansehen.“
- Unter „📬 Meine Weihnachtspost“ hat jede geplante und jede gesendete Karte den Knopf „👁️ Ansehen“: Die Karte erscheint groß, so wie die Empfänger
  sie bekommen (mit Unterschrift, bei Foto-Karten mit dem Kartenbild), darunter wann und an wen sie geht. Vergrößern wie gewohnt.
- Server: `wg_liste` liefert für die eigenen Karten zusätzlich Unterschrift und Kartenbild. Löschen der geplanten Karte bleibt wie bisher.
- Test: tests/weihnachtsgruss.test.mjs.

## 4.199.0 – 2026-12-29 – 📡 Radar: Entfernungen heißen jetzt „Luftlinie“ (KC-CLUB-RADAR-LUFTLINIE) · App 4.199.0, Server unverändert

Fund Hansi 29.12.2026: Im Orte-Radar stand beim Metzger „4 km“, Google Maps zeigt mit dem Auto 7,5 km.
- Das Radar misst die gerade Linie (Luftlinie), nicht die Straße. In der Liste steht jetzt „4,0 km Luftlinie im Süden“, darunter der Hinweis,
  dass „🗺️ Route“ die Strecke mit dem Auto zeigt. Gerechnet wird unverändert.
- Tests: `tests/radar.test.mjs`, `tests/ort.browser.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.198.0.

## 4.198.0 – 2026-12-29 – 📍 Orte genauer: Umkreis ab 30 m, weniger Zugabe (KC-CLUB-ORT-GENAU) · App 4.198.0 + Server 4.116.0 · keine DB-Migration

Fund Hansi 28.12.2026: Am Roggenmarkt (Nr. 32, 101 m Luftlinie vom Stand-Punkt Kirchhof 3) galt er als „am Stand“.
- Ursache: Umkreis 300 m, dazu bis zu 100 m Zugabe bei ungenauem GPS; kleiner als 100 m ließ sich der Umkreis nicht stellen.
- Umkreis jetzt ab **30 m** wählbar (30, 50, 75, 100 …). Bei Umkreisen unter 100 m ist die Zugabe für ungenaues GPS höchstens der **halbe Umkreis** (bei 50 m also bis 75 m); ab 100 m bleibt sie wie bisher (bis 100 m).
- „Eindeutig weg“ braucht bei kleinen Umkreisen weniger Abstand (Umkreis + Ungenauigkeit + höchstens der Umkreis, bisher immer + 100 m).
- Die Prüfung „vor Ort“ beim Stempeln folgt dem bei Umkreisen unter 100 m (höchstens halber Umkreis Zugabe); ab 100 m bleibt sie wie bisher.
- Der Markt-Stand wird nach dem Einspielen auf 50 m gestellt (Daten, nicht Code). Grenze: GPS ist zwischen Häusern oft nur 10–30 m genau –
  bei 50 m kann die App einen am Stand gelegentlich nicht erkennen.
- Tests: `tests/ort.test.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: vorherige App + vorheriger Server (ein Umkreis unter 100 m zählt dann wieder als 100 m).

## 4.197.0 – 2026-12-28 – 🔍 Kontoauszug erweitert: „Sondereinsatz“ statt Strich (KC-CLUB-KONTOAUSZUG-KLAR) · nur App

Hansi 28.12.2026: An Tagen nur mit Sondereinsatz steht unter „Eingeteilt“ jetzt „Sondereinsatz“ statt „–“. Stunden und Vergleich unverändert.
Test: `tests/kontoauszug.test.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.196.0.

## 4.196.0 – 2026-12-28 – 🔍 Kontoauszug erweitert: verständlich und ohne überlappende Wörter (KC-CLUB-KONTOAUSZUG-KLAR) · nur App

Hansi 28.12.2026: „Die erweiterten Kontoauszüge müssen besser und verständlicher sein. Und Wörter sollen sich nicht überschneiden.“
- Oben „Auf einen Blick“: Gearbeitet insgesamt = Dienste laut Dienstplan + zusätzliche Einsätze. Bisher stand „Soll → Ist +2 h“ und „15 von 12 Einsätzen“,
  weil Sondereinsätze mit dem Dienst verrechnet wurden; jetzt steht der Dienst für sich (z. B. 53 von 63 Std.).
- Spalten mit Alltagswörtern: Gewünscht, Eingeteilt, Gearbeitet, So erfasst, Stunden, Mehr / weniger. Die Vergleiche mit dem Wunsch gibt es weiter unter „Spalten“.
- Vergessenes „Kommen“ (DP2 liefert 00:00) erscheint als „nur Gehen um 23:00, Kommen fehlte“, nicht mehr als 23 Stunden. „Rohbuchungen“ und „Ø je Einsatz“ entfallen.
- Lange Titel brechen um, gleiche Wünsche/Titel stehen einmal, mehrere Zeiten am Tag der Reihe nach. Fehlende Buchung = „offen“ statt „weniger“.
- Bilder: Zahlen stehen in den Säulen, bis 16 Tage auf einer Seite, danach gleichmäßig verteilt (nie ein Tag allein).
- Die gezählten Stunden sind unverändert (Zahlen fertig aus DP2). Tests: `tests/kontoauszug.test.mjs`. Rückweg: App 4.195.0.

## 4.195.0 – 2026-12-28 – 📏 Fahrtkosten rechnen mit den km aus den Stammdaten (KC-CLUB-FAHRT-STAMM) · App 4.195.0 + Server 4.115.0 · keine DB-Migration

Hansi 28.12.2026: „Nimmt dieses Konzept jetzt die km, die in den Stammdaten hinterlegt sind?“ – bisher nein → „Ja so umstellen“.
- Bisher rechnete die Abrechnung (von Hand und automatisch) nur mit den km, die das Mitglied selbst ins Fahrtprofil geschrieben hat. Die echte Strecke,
  die die Clubleitung in der Mitgliedskarte einträgt (KC-CLUB-ANFAHRT-ECHT, km ein Weg), wurde dafür nicht benutzt.
- Neu: Steht in den Stammdaten eine Strecke, gilt für den Dienst am Stand **diese Zahl × 2**. Die eigene Angabe zählt dann nicht; das km-Feld ist gesperrt,
  und je Diensttag gehen höchstens diese km (weniger geht). Sondereinsätze mit anderem Ziel bleiben frei änderbar.
- Ohne Eintrag in den Stammdaten gilt wie bisher die eigene Angabe – an der Abrechnung steht dann „km zum Stand selbst angegeben“, sonst
  „km zum Stand laut Stammdaten (2 × … km)“. So sieht der Kassenwart es bei der Freigabe.
- „Eigenes Auto“ oder „keine Fahrtkosten“ entscheidet weiter jedes Mitglied selbst.
- Tests: `tests/fahrt-stamm.test.mjs` (neu). Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.194.0 + Server 4.114.0.

## 4.194.0 – 2026-12-28 – 🤖 Fahrtkosten automatisch einreichen, mit Widerspruch (KC-CLUB-FAHRT-AUTO) · App 4.194.0 + Server 4.114.0 · keine DB-Migration

Hansi 28.12.2026: „Auf automatisch einreichen mit Widerspruch umstellen und Hinweise, falls jemand noch zusätzlich abrechnen will.“
Antworten Hansi: Frist **14 Tage** · wer Auslagen gesammelt hat, wird **nur erinnert** · gilt **ab der nächsten Veranstaltung** (Weihnachtsmarkt 2026 bleibt, wie er war).
- Bisher (KICC-F-114): nichts ohne „Ja“ des Mitglieds. Neu: 14 Tage nach dem letzten Tag reicht der Server die Fahrtkosten selbst beim Kassenwart ein –
  genau den Vorschlag (geprüfte Tage, je Tag eine Fahrt, Mitfahrer 0 km, nichts doppelt), über denselben Weg wie von Hand (Mail, Eingangskorb, Bestätigung).
  An der Abrechnung steht „Automatisch eingereicht – bis TT.MM. kam kein Widerspruch“. Auszahlung: Überweisung.
- **Nicht automatisch:** Widerspruch · Fahrtprofil „keine Fahrtkosten“ · gesammelte Auslagen (Bons prüft das Mitglied selbst) · noch ungeprüfte Tage
  (sonst gingen sie verloren, je Veranstaltung gibt es nur eine Abrechnung) · Veranstaltungen, die vor dem 29.12.2026 zu Ende waren.
- **Ankündigung:** am Tag nach der Veranstaltung „Deine Fahrtkosten werden am TT.MM. automatisch eingereicht“ – mit Hinweis für alle, die mehr abrechnen
  wollen (andere km, weitere Fahrten, Auslagen): vorher selbst eintragen und einreichen. Nach dem Einreichen kommt „Deine Fahrtkosten sind eingereicht“.
- **In der App:** in „🚗 Fahrten & Abrechnung“ und „🧾 Stunden, km & Auslagen“ steht dieselbe Zeile mit Datum, Hinweis und „✋ Nicht automatisch einreichen“
  (zurücknehmen geht auch). Widerspruch je Veranstaltung in den Personen-Einstellungen („fahrt_auto“), neue Aktion `fahrt_auto_widerspruch`.
- Server: Kern von `erstattung_senden` ist jetzt die Funktion `erstattungEinreichen` (Inhalt unverändert). Wartung: höchstens 5 Mitglieder je Lauf,
  je Person ein Versuch am Tag, nur 9–20 Uhr, bis 60 Tage nach der Veranstaltung.
- Tests: `tests/fahrt-auto.test.mjs` (neu), angepasst `app-vertrag`, `erstattung-pflichtmail`, `erstattung-stunden`. Konzept: `docs/KONZEPT_FAHRT_AUTO.md`.
- Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.193.0 + Server 4.113.0 (gespeicherte Widersprüche stören nicht).
## 4.193.0 – 2026-12-28 – 🕒 Mittlere Kachel: Minus-Zeit lesbar – kurz („−25m“, „−2h“) und Laufschrift, wenn es nicht passt (KC-CLUB-HEUTE-DA-PASST) · nur App

Hansi 28.12.2026 (Bild): „Willfried kann man noch so gerade lesen, aber nicht die Minus. Mach Vorschlag“ → „Ja so bauen und einspielen“.
- Ursache: Ein einzelner Name stand still; „Willfried −25 Min.“ war breiter als die Kachel, die Zeit wurde abgeschnitten.
- Die Zeit ist kürzer: „−25m“ (Minuten), „−2h“ (Stunden).
- Passt ein einzelner Name mit Zeit trotzdem nicht in die Kachel, läuft er als Laufschrift (wie bei mehreren Namen); passt er, bleibt er stehen.
- Test: tests/online-namen.test.mjs.

## 4.192.0 – 2026-12-28 – 🕒 Mittlere Kachel: wer heute schon da war, mit Minus-Zeit (KC-CLUB-HEUTE-DA) · App + Server

Hansi 28.12.2026: „Im Kopf in der mittleren Kachel, wo die Mitglieder aufgelistet sind, die online sind, die Mitglieder anzeigen mit Minus-Werten,
z. B. −10 Min. Heißt seit 10 Min. offline, und wenn mehrere, als Laufband. Damit kann ich sehen, wer heute schon in der App war bzw. ist … evtl. die
Minus in anderer Farbe“ → Konzept → „Ja so bauen und einspielen“.
- **Nur für den Admin.** Hinter den Online-Namen laufen die Namen derer, die heute (seit Mitternacht) schon in der App waren: blasser, mit Minus-Zeit
  in Gelb – unter einer Stunde in Minuten („−10 Min.“), danach in Stunden („−2 Std.“). Wer zuletzt da war, steht vorn. Antippen öffnet den Chat.
- Die Zahl in der Kachel zählt weiter nur, wer gerade online ist. Mitglieder sehen die Kachel wie bisher (der Server schickt die Liste nur dem Admin).
- Server: Aktion `online` liefert dem Admin `heute` + `jetzt` (Quelle `zuletzt_gesehen`, ohne Testpersonen und Inkognito-Admins, 30 s gemerkt;
  Fehler → leere Liste). Die Zeit wird mit der Server-Uhr gerechnet und läuft ohne Neuzeichnen weiter. Alter Online-Stand → nichts.
- Test: tests/online-namen.test.mjs.

## 4.191.0 – 2026-12-28 – 🔐 Sicherheitsfilm und Sicherheits-PDF berichtigt (KC-CLUB-SICHERHEIT-V4) · nur App

Hansi 28.12.2026: „Prüfe die Filmdateien auf veraltete Stellen“ → Bericht → „Ja“ (Film und PDF neu erstellen).
- **Spiegel:** nicht mehr „alle 6 Stunden“, sondern mehrmals am Tag (seit 15.11.2026 dreimal, KC-SPIEGEL-SCHONEND). Zahl der Tabellen entfällt.
- **Online-Status:** Film und PDF sagten „ab Werk aus“. Richtig ist: Er ist an, bis man ihn ausschaltet. Telefon, Adresse und Geburtstag sind ab Werk aus.
- **Notfallpass:** bleibt auf dem Handy; an den Server geht er nur, wenn man selbst eine Kopie ins Archiv legt.
- **PDF zusätzlich:** kein „kostenloser Tarif“ mehr, Hinweis auf das Schloss 🔒 für Geheimes, Takt des Notbetriebs und Zahlen zu Fehlversuchen neutral.
- Das Wort „Admin“ kommt in beiden nicht mehr vor. Film `?v=4`, PDF `dokumente/Sicherheit_und_Datenschutz_V4.pdf` (V3 entfernt, im Git-Verlauf erhalten).
- Quellen: KC-Infrastructure-Control-Center `sicherheitsfilm/`, `docs/club-app-sicherheit/`. Keine Funktionsänderung. Rückweg: App 4.190.0.
- Test: tests/sicherheit-v4.test.mjs.

## 4.190.0 – 2026-12-28 – 📖 Lupe, Hilfe, Twinkey und Erklär-Videos auf dem Stand von 4.189.0 (KC-CLUB-HILFE-4890) · nur App

Hansi 28.12.2026: „An der Club App wurden viele Änderungen vorgenommen. Passe die Lupe, Hilfe, twinkey und Videos an. … Keine Admin Sachen nennen“.
- **Hilfe, neu:** Foto-Status (erstellen, ansehen), Zahl an der Termine-Kachel gelb/rot, Club-Termine in der kleinen Terminkachel, eigene Termine auf der
  Startseite, Zusagen bei Veranstaltungen, Grußkarte später oder nach außen, Weihnachtswand, Baum/Krippe/Festtafel/Glücksschwein; mit Freigabe:
  Hinweise am Ort, Radar; für die Clubleitung: geplante Abstimmung.
- **Hilfe, berichtigt:** Teilen → Köcheclub (Club-Chat oder Ablagekorb, nur Android), Foto im Chat öffnet groß, Mein Status, Weihnachtskarte, Adventsgruß,
  Neujahrsgruß, Marienkäfer und Klee („Tipp mich an!“), Club-Küche (Umschlag/Innenteil, Rätsel), zwei Browser, Zurück, Abstimmung.
- **Nur in ihrer Zeit** als Tipp: Einträge zu Weihnachtskarten und Neujahr (im Hilfe-Zentrum weiter immer nachlesbar).
- **Twinkey:** 21 neue Fragen, 4 berichtigt. **Lupe:** 28 neue Zeilen. **„?“ je Bereich** und „Hilfe → passendes Video“ ergänzt.
- **Videos:** Termin, Zu- und absagen, Fotoalbum, Mein Status, Effekte & Wetter, Chat für Fortgeschrittene (neuer Stand 28.12.2026).
- Nicht freigegebene Funktionen sieht nur, wer sie nutzen darf. Keine Funktionsänderung, keine Datenbank-Änderung. Rückweg: App 4.189.0.
- Test: tests/hilfe-4890.test.mjs.

## 4.189.0 – 2026-12-28 – 🐞🍀 Marienkäfer und Kleeblatt: Sprechblase „Tipp mich an!“ wie bei der Fee (KC-CLUB-GLUECK-BLASE) · nur App

Hansi 28.12.2026: „Kann man den Käfer antippen?“ – „Sollte da noch ein Schild ‚Tipp mich an‘ wie bei der Fee? Sonst weiß das keiner.“ (Im Verlauf hatte
bisher niemand Käfer oder Klee angetippt.)
- Über dem Marienkäfer steht „Tipp mich an!“, solange er in der Mitte stehen bleibt und lächelt; über dem Kleeblatt, solange es liegt.
- Nach dem Antippen (Glücksspruch) verschwindet die Blase. Rot beim Käfer, grün beim Klee.
- Test: tests/glueck.test.mjs.

## 4.188.0 – 2026-12-28 – 📲 Aus WhatsApp teilen: auch Fotos und Dateien direkt in einen Club-Chat (KC-CLUB-TEILEN-IN-CHAT) · nur App

Hansi 28.12.2026: „Einige Mitglieder wollen sich nicht von WhatsApp trennen … Ich möchte die Nachrichten aus WhatsApp direkt in die Club-App haben“ →
Lage erklärt (automatisches Mitlesen einer WhatsApp-Gruppe ist nicht erlaubt) → „Ja, Teilen aus WhatsApp so bauen, jedes Mitglied darf“.
- **Schon da (16.11.2026):** Text aus WhatsApp → „Teilen“ → „Köcheclub“ → „In einen Club-Chat“.
- **Neu:** Fotos und Dateien landeten bisher ohne Rückfrage im Ablagekorb des Admins. Jetzt fragt die App jedes Mitglied: „💬 In einen Club-Chat …“
  (Hauptknopf – Chat wählen, Foto und Text hängen am Entwurf, mit ➤ senden) oder „📥 In den Ablagekorb – der Admin entscheidet, wohin“ (wie bisher).
- Gäste und Aushilfen (ohne Ablagekorb) bekommen unverändert die einfache Auswahl. Schlüssel-Dateien bleiben wie bisher auf dem Handy.
- Geht auf Android-Handys mit installierter Club-App (das Teilen-Menü von iPhones bietet Web-Apps nicht an).
- Test: tests/wa-holen.test.mjs.

## 4.187.0 – 2026-12-27 – 📰 Anbieter: Wartungen mit echtem Termin (KC-CLUB-ANBIETER-TERMIN) · App 4.187.0, Server 4.113.0

Fund 27.12.2026 (Bild von Hansi), Auftrag Hansi: „ja, behebe den Datumsfehler in der Club-App“.
- Ursache: Supabase hat keine eigene Wartungsliste, der Zeitraum steht nur im Status-Feed. Die App zeigte darum den Tag der Ankündigung
  („21.12.“) statt des Termins (06.01., 14:00 – 16:00 Uhr).
- Der Server liest den Zeitraum aus dem Feed. Kommende und laufende Wartungen stehen unter „🛠️ Angekündigte Wartungen“, die Kachel meldet sie.
- Sie bleiben bis zum Ende stehen, auch wenn die Ankündigung älter als 14 Tage ist (bisher fielen sie zu früh aus der Liste).
- Ohne lesbaren Termin: „angekündigt am … · Termin auf der Seite“ – nie geraten.
- Test: `tests/anbieter-neues.test.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.186.0, Server 4.112.0.

## 4.186.0 – 2026-12-27 – 🐷 Neujahr: das Glücksschwein mit Feuerwerk, Name und Spruch – vor der Neujahrskarte (KC-CLUB-GLUECKSSCHWEIN) · nur App

Hansi 27.12.2026 (Bild geschickt): „Wer Neujahr die App öffnet, könnte dieses Glücksschwein bekommen mit oben Name und einem Spruch“ → Vorschlag →
„Ja so bauen und einspielen, Neujahrskarte danach behalten und den Spruch C“.
- **Am 1.1.** kommt beim ersten Start das Glücksschwein (Bild von Hansi, mit ChatGPT erstellt; Raketen, Sterne und Glitzer sind eigene Zeichnung):
  erst dunkel, vier Raketen platzen, mit jeder wird es heller, dann strahlt das Bild. Oben im Himmel: „Hallo <Vorname>! Unser Rezept für <Jahr>: ganz
  viel Glück, eine große Portion Gesundheit und immer nette Leute am Tisch. – Dein Köcheclub Werne“. Goldene Sterne rieseln, das Kleeblatt glitzert,
  „Freude, schöner Götterfunken“ spielt als Spieluhr. „Weiter“ nach 8 s, 20 s insgesamt, Musik-Knopf, Zurück-Taste wie bei Krippe und Festtafel.
- **Danach** die Neujahrskarte wie bisher (Spruch, Teilen, Samentütchen).
- **Nachholen:** wer am 1.1. nicht in der App war, bekommt beides bis 6.1. einmal. Am Tag des Glücksschweins kommt keine nachgeholte Krippe – die
  folgt frühestens am nächsten Tag. Abschaltbar wie der Neujahrsgruß (⚙️ → ✨ Effekte).
- Admin-Vorschau: „🎆 Vorschau Silvester und Neujahr“ → „🐷 Glücksschwein + Neujahr (1.1.)“. Verlauf: „🐷 Glücksschwein gezeigt (Neujahr)“.
- Test: tests/gluecksschwein.test.mjs.

## 4.185.0 – 2026-12-27 – 🟢 „Kommen buchen“ in der Ankunfts-Meldung, 🧭 Radar als Kompass · App 4.185.0, Server unverändert 4.112.0

Hansi 27.12.2026: „Knopf ‚Kommen jetzt buchen‘ in die Ankunfts-Meldung einbauen und das Radar auch als Kompass nutzen“.
- KC-CLUB-ANGEKOMMEN-KOMMEN: Kommt man am Markt-Stand oder beim Kochen an und hat dort Dienst (noch nicht angemeldet), trägt die Meldung den Knopf
  „🟢 Kommen 10:00 Uhr buchen“. Ein Tipp bucht – dieselbe Buchung wie im Dienst-Blatt (Vorschlag aus dem Plan, der Server prüft den Ort). Ohne Tipp wird nie gebucht.
  Liegt die Zeit mehr als 15 Min. neben dem Plan, öffnet der Knopf das Dienst-Blatt, weil dort ein Grund gewählt werden muss. Die Meldung bleibt 30 Sekunden.
- KC-CLUB-RADAR-KOMPASS: In der Orte-Ansicht „🧭 Kompass einschalten“ – das Bild dreht sich mit dem Handy, oben ist die Blickrichtung, das N wandert mit,
  dazu „Du schaust nach Nordosten (47°)“. Die Richtung kommt vom Lage-Sensor und bleibt auf dem Gerät. Liefert das Gerät keine Himmelsrichtung, schaltet sich der Kompass
  nach 4 Sekunden mit Hinweis wieder aus (iPhone fragt einmal nach der Erlaubnis).
- Tests: `tests/radar.test.mjs`, `tests/ort.test.mjs`, `tests/ort.browser.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.184.0.

## 4.184.0 – 2026-12-27 – 📡 Radar dreht sich wie ein echtes (KC-CLUB-RADAR) · App 4.184.0, Server unverändert 4.112.0

Fund Hansi 27.12.2026: „Das Radar macht keine Kreisbewegungen wie ein echtes“.
- Ursache: Der Strahl stand im Sparmodus und bei „Bewegung reduzieren“ am Gerät still (so in 4.182.0 gebaut). Hansis Handy meldet das (wie beim Eiszapfen, 2.322.0).
- Jetzt dreht sich der Strahl immer (4 Sekunden je Umlauf), und jeder Punkt leuchtet auf, wenn der Strahl über ihn streicht. Er läuft nur im geöffneten Radar-Fenster.
  Abschalten geht weiter über ⚙️ „Bewegungen“ in der App.
- Tests: `tests/radar.test.mjs`, `tests/ort.browser.mjs` (dreht sich auch mit Sparmodus und „Bewegung reduzieren“). Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.183.0.

## 4.183.0 – 2026-12-27 – 📍 „Du bist angekommen“ und 🏠 Zuhause (KC-CLUB-ANGEKOMMEN) · App 4.183.0, Server unverändert 4.112.0

Hansi 27.12.2026: „kannst du jeweils melden: Du bist zu Hause angekommen, du bist am Weihnachtsmarkt-Stand angekommen, du bist bei Anne angekommen usw.“
- Merkt die offene App, dass man an einem Ort der Tabelle angekommen ist, zeigt sie kurz „Du bist angekommen: …“ (Markt-Stand, Einkauf, Kochen),
  „Du bist beim Clubtreffen angekommen – <Ort des Termins>“ oder „Du bist zu Hause angekommen“. Einmal je Ankunft: erst wieder, wenn man eindeutig weg war
  oder 6 Std. nicht mehr dort gesehen wurde. Geht nur bei offener App und eingeschalteten „Hinweisen am Ort“.
- 🏠 Zuhause: ⚙️ → 🔒 Privatsphäre → „Hier ist mein Zuhause“ (zu Hause antippen). Der Punkt liegt nur auf diesem Gerät und geht nie an den Server; „Zuhause vergessen“ löscht ihn.
  Er erscheint auch im Orte-Radar.
- Der Treffpunkt eines Clubtreffens kommt weiter nur rund um den Abend aufs Handy – die Meldung „bei Anne angekommen“ gibt es also nur dann.
- Mit eingeschalteten Hinweisen holt die offene App den Standort jetzt auch für Mitglieder ohne Dienst, sobald Dienst-Orte eingetragen sind (für die Ankunfts-Meldung).
- Tests: `tests/ort.test.mjs`, `tests/ort.browser.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.182.0.

## 4.182.0 – 2026-12-27 – 📡 Radar: Wer ist da? Und wo sind die Orte? (KC-CLUB-RADAR) · App 4.182.0, Server unverändert 4.112.0

Hansi 27.12.2026: „Kannst du auch ein Radar einbauen, was die Orte anzeigt … oder Radar am Markt-Stand, wer da ist“ – „Ja bauen“.
- Neues Programmteil `teile/radar.js`, ein Radarbild mit bis zu drei Ansichten:
  🍽️ Clubabend (in Clubabend Live „📡 Radar: Wer ist da?“): innen, wer eingetragen ist; die Clubleitung sieht am Rand, wer zugesagt hat und noch fehlt.
  🎪 Markt-Stand (Dienst-Blatt „📡 Radar“, Admin und für die Tafel Freigeschaltete): innen, wer im Dienst ist; am Rand, wer noch kommt oder nicht gestempelt hat.
  Eingeordnet wird mit der Regel der Tafel „Wer ist am Stand?“ (keine zweite Regel).
  📍 Orte (⚙️ → 🔒 Privatsphäre und Orte-Tabelle): die Orte mit Richtung und Entfernung von mir, Norden oben, Antippen = Route.
- „Wer ist da“ braucht keinen Standort: gezeigt wird nur, was schon gebucht ist. Kein Live-Standort von Mitgliedern. Bei den Orten bleibt der eigene Standort auf dem Gerät.
- Unter dem Bild steht alles als Liste; ein Stand älter als 5 Min. ist als veraltet markiert. Bei „Bewegungen reduzieren“ steht der Radarstrahl still.
- Freigabe: läuft unter „📍 Hinweise am Ort“ (nur Admin, bis freigegeben). Tests: `tests/radar.test.mjs`, `tests/ort.browser.mjs`.
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.181.0.

## 4.181.0 – 2026-12-26 – 📍 Orte-Tabelle: Markt-Stand, Kochen, Einkauf, Clubtreffen (KC-CLUB-ORTE-TABELLE) · App 4.181.0, Server 4.112.0

Hansi 26.12.2026: „bei Einkaufen … könnten auch vorher bestimmte Orte festgelegt werden in einer Tabelle, dort auch die Koordinaten eintragen“.
- Admin-Zentrale → „📍 Orte“ (ersetzt „Dienst-Orte“): Name, Art, Koordinaten, Umkreis, aktiv. Die Art bestimmt das Angebot: Markt-Stand (Kommen/Gehen),
  Kochen (Kommen/Gehen, ohne Dienst „Stunden melden“), Einkauf (To-dos, Beleg), Clubtreffen („Ich bin da“). Am Markt-Stand sieht der Admin „Aufbau-Check öffnen“.
- Koordinaten: Name/Adresse suchen, „Ich bin gerade dort“, aus Google Maps einfügen oder Anschrift eines Mitglieds (nur Clubtreffen). Beim Suchen geht nur die
  Anschrift ohne Namen an den Kartendienst (Photon, OpenStreetMap, kostenlos). Ohne Koordinaten wirkt eine Zeile nirgends.
- Clubtreffen werden am Erkennungswort erkannt („Anne“ in „Hütte Anne“ und „Hütte bei Anne“). Ein am Abend selbst festgelegter Treffpunkt geht vor.
- Datenschutz: Private Treffpunkte gehen nur während des Abends an die Handys, die Tabelle sieht nur der Admin. „Vor Ort“ beim Stempeln: nur Markt-Stand und Kochen.
- Mit eingeschalteten Hinweisen fragt die offene App jetzt auch ohne Dienst alle 5 Min. nach dem Standort, sobald Einkaufs- oder Koch-Orte eingetragen sind.
- Keine Datenbank-Migration (weiter `kc_club_konfig` „dienst_orte“, alte Zeilen gelten als Markt-Stand). Tests: `tests/ort.test.mjs`, `tests/ort.browser.mjs`.
  Rückweg: App 4.180.0, Server 4.111.0 – vorher Einkauf- und Treffen-Zeilen aus „dienst_orte“ nehmen (der alte Server hält sie für Dienst-Orte).

## 4.180.0 – 2026-12-26 – 📍 Hinweise am Ort: Markt-Stand und Clubtreffen (KC-CLUB-ORT) · App 4.180.0, Server 4.111.0

Hansi 26.12.2026: „Kannst du geofencing in die Club App einbauen“, „Ja und wenn Clubtreffen z. B. bei Anne, dann anwesend anzeigen in Clubabend und im Protokoll“.
- Geht nur bei offener App (eine Web-App bekommt im Hintergrund keinen Standort). Jeder schaltet es selbst ein: ⚙️ → 🔒 Privatsphäre → „📍 Hinweise am Ort“ (je Gerät, aus).
- Markt-Stand (vorhandene Dienst-Orte): Die Dienstkarte fragt „Du bist am Stand – Kommen buchen?“ (schon ab 2 Std. vorher) und „Nicht mehr am Stand – Gehen buchen?“.
- Clubtreffen: Karte „Du bist beim Clubtreffen – Ich bin da“ und Knopf „📍 Ich bin da“ in 🍽️ Clubabend Live. Antippen trägt nur einen selbst ein, in Clubabend
  und Protokoll-Entwurf (dort nicht mehr entschuldigt). Der Server prüft den Ort, damit niemand von zu Hause tippt (Sorge Hansi, 2.569.0).
- Treffpunkt: Clubleitung oder Gastgeber tippen am Ort „📍 Hier ist der Treffpunkt“ – gemerkt für das nächste Treffen am selben Ort bzw. beim selben Gastgeber, „Vergessen“ geht.
- Datenschutz: Der Vergleich läuft auf dem Handy, dafür bekommt es während des Abends den Treffpunkt. Beim Antippen geht der Standort einmal an den Server, wird
  aber weder gespeichert noch protokolliert.
- Gleichzeitige Tipps am Clubabend überschreiben sich nicht mehr; ein offenes Protokoll-Formular löscht niemanden, der inzwischen „Ich bin da“ getippt hat.
- Freigabe-Schalter `ort_hinweis` startet mit „nur Admin“. Keine Datenbank-Migration (Treffpunkte in `kc_club_konfig` „treff_orte“).
- Tests: `tests/ort.test.mjs`, `tests/ort.browser.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.179.0, Server 4.110.0; danach Zeile „treff_orte“ löschen.

## 4.179.0 – 2026-12-26 – 🐞🍀 Marienkäfer und Kleeblatt auch bei „Bewegungen reduzieren“, Erscheinen steht im Verlauf (KC-CLUB-GLUECK-IMMER) · nur App

Hansi 26.12.2026: „Hat schon jemals jemand den Marienkäfer oder das Kleeblatt gesehen?“ → Befund → Vorschlag → „Ja“.
- Ursache: Bei der Handy-Einstellung „Bewegungen reduzieren“ (Hansi, Anne) waren beide doppelt abgeschaltet – im Programm und in der Gestaltung. Die Fee
  kommt dort schon immer. Jetzt kommen auch Käfer (jeder 50. Start) und Klee (jeder 25.). Abschalten geht weiter unter ⚙️ → ✨ Effekte.
- Verlauf: „🐞 Marienkäfer gezeigt“ und „🍀 Kleeblatt gezeigt“ (vorher nur das Antippen). Die Vorschau „ansehen“ zählt nicht.
- Test: tests/glueck.test.mjs.

## 4.178.0 – 2026-12-26 – 📌 Eigene Termine auch im Info-Laufband (KC-CLUB-PRIVAT-LAUFBAND) · App 4.178.0, Server unverändert 4.110.0

Hansi 26.12.2026: „Also kommt er nur für mich im Laufband“ – „Ja, einbauen und auch in der rechten Terminkachel im Kopf“.
- Eigene Termine mit Häkchen „📌 Auf der Startseite“ laufen jetzt auch im Info-Laufband – nur auf der eigenen Startseite, auch wenn der Termin geteilt ist.
  Höchstens drei, in der letzten Woche vorher gelb. In der rechten Terminkachel liefen sie schon mit (seit 2.242.0).
- Antippen in Kachel oder Laufband öffnet genau diesen Termin (vorher: nur die Terminliste).
- Fehler behoben: ein gelöschter Termin blieb bis zu sechs Stunden in der Terminkachel stehen; ändert jemand mit ✏️ die Zeit, stimmt sie dort nach dem Öffnen
  der Terminliste sofort.
- „🔴 Live-Abstimmung: nächster Termin“ hat wieder Abstand zur Karte darüber (Bildschirmfoto Hansi 26.12.2026).
- Test: `tests/privat-laufband.browser.mjs`. Keine Datenbank-, keine Server-Änderung. Rückweg: App 4.177.0.

## 4.177.0 – 2026-12-26 – 👥 Private Termine teilen: ansehen oder ändern (KC-CLUB-TERMIN-TEILEN) · App 4.177.0, Server 4.110.0

Hansi 26.12.2026: „Private Termine für alle oder einzelne oder Gruppen freigegeben in Club App. Schreibrecht“, „Geht es auch im Nachhinein?“, „Ja so bauen“
(Konzept: KICC `docs/club-app-termine-teilen/KONZEPT.md`, Schritt 1; Antworten F1–F4 wie vorgeschlagen).
- Beim eigenen Termin eine Frage: „Wer sieht den Termin?“ – 🔒 Nur ich (vorgewählt) · 👥 Alle · 💬 Gruppe · 🙋 Einzelne; je Ziel 👁️ ansehen oder ✏️ ändern, darunter
  ein Klartext-Satz. Geht beim Anlegen und nachträglich („👥 Teilen“ in der Liste); vor dem ersten Freigeben zeigt die App, was von Ort und Notiz die anderen sehen.
  Ende, Ort, Notiz, Wiederholen, Erinnerung, Startseite stehen unter „Mehr“ (offen, sobald etwas ausgefüllt ist).
- Beim Empfänger: eigene Karte „👥 Mit mir geteilt“, Kalender, „Demnächst“, Suche und Kalender-Abo in Türkis mit „von …“. Mit ✏️ Titel, Zeit, Ort, Notiz und
  Wiederholung ändern; löschen und freigeben kann nur, wer den Termin angelegt hat. Ändern zwei gleichzeitig, geht nichts verloren (409, Eingaben bleiben stehen).
- 📨 Bescheid geben: an bei Gruppe und Einzelnen, aus bei „Alle“; bei neuer Zeit oder neuem Ort, nicht bei Titel und Notiz. Höchstens 30 Aktionen am Tag.
- „Alle“ = ordentliche Mitglieder ohne Aushilfen und Gäste. Admin und Clubleitung sehen fremde private Termine nicht, außer sie sind mit ihnen geteilt.
- Clubleitung: statt des Häkchens „Privat“ die Wahl „📅 Offizieller Club-Termin“ oder „🔒 Mein Termin“.
- Fehler behoben: mehrtägige private Termine verschwanden nach dem ersten Tag aus der Liste und fehlten im Folgemonat.
- Freigabe-Schalter `termin_teilen` startet mit „nur Admin“: nur der Admin kann teilen, wer etwas geteilt bekommt, sieht es. Alte Apps bekommen nichts Geteiltes.
- Datenbank ZUERST: `supabase/migrations/20261226_kc_club_termin_teilen.sql` (Test `tools/db-test/123_termin_teilen_test.sql`, erwartet `123_erwartet.txt`), nur additiv.
- Noch nicht dabei (Schritt 2): eigene Erinnerung und 📌 für Empfänger, „Bei mir ausblenden“, Video. Private Termine stehen wie bisher nicht im Kalender-Druck.
- Tests: `tests/termin-teilen.test.mjs`, `tests/termin-teilen.browser.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.176.0, Server 4.109.0
  (Freigaben bleiben gespeichert, wirken dann aber nicht), danach Datenbank laut Kopf der Migration.

## 4.176.0 – 2026-12-26 – 💌 Grußkarten: erst „An wen?“, dann der Anlass (KC-CLUB-GRUSSKARTEN) · App und Server 4.109.0

Hansi 26.12.2026: „Zuerst wählen, an wen der Gruß gehen soll. Dann Anlass wählen wie Weihnachten, Neujahr, Ostern, Pfingsten, auch immer mit Blinken und step by
step … Andere ausgegraut. Den Anlass als erstes, der dem Datum nach als nächstes steht“ – Konzept, „Ja bauen“ (Teil 1).
- Kachel „🎄 Weihnachtsgrüße“ heißt „💌 Grußkarten“ und steht nur da, solange ein Anlass offen ist.
- Neue Reihenfolge: 1. An wen? (Alle · Gruppen · Einzelne · Jemand außerhalb) → 2. Anlass → 3. Karte → 4. Überschrift → 5. Gruß → 6. Unterschrift →
  7. Wann senden? (außerhalb: Weitergeben). Es blinkt nur der Schritt, der dran ist, alles danach ist grau. „Neujahr“ ist keine Kartenart mehr, sondern ein Anlass.
- Verzeichnis `WG_ANLAESSE` in `app.js`: Zeitraum und Festtag je Jahr berechnet, der nächste Festtag steht vorn. Ostern (zwei Wochen vorher bis Ostermontag) und
  Pfingsten (ebenso) sind schon zu sehen, aber grau, bis ihre Karten da sind (`bereit: false`, Teil 2).
- Zu Neujahr geht jetzt auch ein eigenes Foto (Rahmen Winterwald, Winterdorf, ohne Rahmen). Der Server speichert es als „fotoneujahr“, die App bekommt „foto“.
- Keine Datenbank-Änderung. Tests: `tests/weihnachtsgruss*.test.mjs`. Rückweg: App 4.175.0, Server 4.108.0 (Neujahrs-Foto-Karten erscheinen dann als Text-Karte).

## 4.175.0 – 2026-12-26 – 🍀 Neujahrsgruß bringt ein Samentütchen mit, neue Pflanze Glücksklee (KC-CLUB-NEUJAHRSTUETCHEN) · App und Server 4.108.0

Hansi 26.12.2026: „Baue noch ein, dass man an Neujahr zum Neujahrsgruß ein Samentütchen bekommt …“, Konzept im Chat freigegeben (jeder bekommt eins, Text mit Zahl der
Pflanzen), dazu „recherchieren, ob es ein Kraut gibt speziell als Glückskraut oder Neujahrskraut, was selten und was Besonderes ist“ → Glücksklee.
- 01. bis 06.01.: einmal je Person und Jahr ein virtuelles Samentütchen (Server, Tat „neujahr-JJJJ“ in `kc_club_garten.taten`; bringt keine Walnüsse). Steht im
  Neujahrsgruß der App mit „🌱 Jetzt aussäen“; sonst kleiner Hinweis vom Garten. Nicht geöffnet: bleibt liegen, Erinnerung wie bisher nach 3 Tagen.
- Neue Pflanze 🍀 Glücksklee (21 Tage), nur mit Neujahrstütchen, eigenes Beet im Club-Garten, Rezept „Neujahrs-Linsensuppe“. Zu Neujahr stehen Kräuter in der Auswahl oben.
- Vorschau: ⚙️ → ✨ Effekte → „Vorschau Silvester und Neujahr“ → Neujahr. Keine Datenbank-Änderung.
- Tests: `tests/neujahrstuetchen.test.mjs`. Rückweg: App 4.174.0, Server 4.107.0 (gesäter Glücksklee würde dann als Rose gezeigt).

## 4.174.0 – 2026-12-26 – 🥂 Neujahrsgrüße bis 06.01. und Mitteilung „Neujahrsgruß von …“ (KC-CLUB-NEUJAHRSGRUSS) · App und Server 4.107.0

Hansi 26.12.2026: „Ja, Umbau“ (Neujahrskarten bis 06.01., beim Empfänger „🥂 Neujahrsgruß von …“).
- Senden und Einplanen bis 06.01. (vorher 01.01.). Vom 02. bis 06.01. gibt es nur noch Neujahrskarten – App und Server prüfen dasselbe; eine Weihnachtskarte
  lässt sich nicht auf den 02.01. oder später einplanen.
- Mitteilung aufs Handy bei Neujahrskarten: „🥂 Neujahrsgruß von …“ (sofort und eingeplant), Danke: „für deinen Neujahrsgruß 🥂“. Laufschrift, Start-Fenster
  („Du hast Neujahrspost“), Sende-Fenster und Meldungen sprechen dann ebenso von Neujahr. Weihnachtskarten bleiben, wie sie sind.
- Keine Datenbank-Änderung. Tests: `tests/weihnachtsgruss.test.mjs`. Rückweg: App 4.173.0, Server 4.106.0.

## 4.173.0 – 2026-12-26 – ✅ Türchen 24: wer geantwortet hat, sieht seine Antwort statt „Jetzt antworten“ (KC-CLUB-ADVENT-SCHON-GEANTWORTET) · nur App

Fund Hansi 26.12.2026: „Was hat Willfried heute abgestimmt? Er hatte doch schon abgestimmt“ → Vorschlag → „Ja so bauen“.
- Ursache: Hinter Türchen 24 stand immer „🙋 Jetzt antworten“, auch wenn die Antwort schon da war. Gezählt wurde weiter nur eine Stimme (die letzte).
- Jetzt: „✅ Du hast geantwortet: Ja, gern – Deine Antwort ist angekommen.“ mit kleinem Knopf „Antwort ändern“. Auch gleich nach dem Abstimmen.
- Test: tests/advent-tuer24-abstimmung.test.mjs.

## 4.172.0 – 2026-12-26 – 🥂 Weihnachtskarten: neue Kategorie „Neujahr“ (KC-CLUB-WEIHNACHTSGRUSS-NEUJAHR) · nur App

Hansi 26.12.2026 (vier Bilder geschickt): „Mach neue Kategorie Neujahr.“
- Vierte Taste „🥂 Neujahr“ unter „2. Karte“ mit fünf Karten: „Sekt und Feuerwerk“, „Sekt im Schnee“, „Sekt und Hufeisen“, „Sekt auf Marmor“ (neu) und „Silvester“ (bisher unter
  „Fertige Karte“). Die Überschrift steht im freien Platz des Bildes, auf der Karte und im Bild zum Teilen.
- Dazu fünf eigene Überschriften („Prosit Neujahr!“ …) und 18 eigene Sprüche, jeder in Einzahl und Plural. Wer zwischen Weihnachten und Neujahr wechselt, wählt
  Überschrift und Spruch neu; selbst Geschriebenes bleibt. Die vier Tasten pulsieren einzeln nacheinander. Hilfethema dazu.
- Nicht verwendet: zwei Bildschirmfotos mit Karten aus Shops (fremde Bilder, eines mit ©-Wasserzeichen) – nur Muster. Kein Server; senden geht wie bisher bis 01.01.
- Tests: `tests/weihnachtsgruss.test.mjs`, `-plural`, `-foto`. Rückweg: App 4.171.0.

## 4.171.0 – 2026-12-26 – 🎄 Weihnachtskarten: neue Karte „Silberbaum auf Rot“ und Foto-Rahmen „Glaskugel“ (KC-CLUB-WEIHNACHTSGRUSS-SILBERBAUM, KC-CLUB-WEIHNACHTSGRUSS-KUGEL) · nur App

Hansi 26.12.2026 hat zwei weitere Bilder geschickt.
- „Silberbaum auf Rot“ steht unter „🖼️ Fertige Karte“, im Hochformat wie „Baum aus Bändern“ (4.170.0), Überschrift golden in der freien Fläche unten. Kein Server.
  Test: `tests/weihnachtsgruss.test.mjs`.
- „📷 Eigenes Foto“ hat einen fünften Rahmen „Glaskugel“: Das Foto sitzt in der Glaskugel, Schneemann, Geschenke und Schlitten stehen davor (neu:
  Rahmen mit durchsichtigem Loch, `vorn: true`). Ein freigestelltes PNG steht ohne Kasten in der Kugel. Hilfethema dazu. Test:
  `tests/weihnachtsgruss-foto.test.mjs`. Rückweg: App 4.170.0.

## 4.170.0 – 2026-12-26 – 🎀 Weihnachtskarten: neue Karte „Baum aus Bändern“ (KC-CLUB-WEIHNACHTSGRUSS-BAENDERBAUM) · nur App

Hansi 26.12.2026 hat ein weiteres Bild ohne Text geschickt (Hochformat).
- Steht unter „🖼️ Fertige Karte“. Die Karte ist im Hochformat (4:5), damit der ganze Baum zu sehen ist; die Überschrift steht golden in der freien
  Fläche unten – auf der Karte und im Bild zum Teilen. Kein Server. Test: `tests/weihnachtsgruss.test.mjs`. Rückweg: App 4.169.0.

## 4.169.0 – 2026-12-26 – ✨ Weihnachtskarten: zwei neue Karten „Goldene Tannen“ und „Goldkugeln im Schnee“ (KC-CLUB-WEIHNACHTSGRUSS-GOLDKARTEN) · nur App

Hansi 26.12.2026 hat zwei Bilder ohne Text geschickt.
- Beide stehen unter „🖼️ Fertige Karte“; Überschrift, Gruß und Unterschrift kommen wie bei den anderen dazu. Die Überschrift
  steht hier im freien Platz rechts oben (auf dem hellen Bild dunkelrot, auf dem dunklen golden) – auf der Karte und im Bild zum Teilen. Vom Querformat ist rechts der leere Rand
  abgeschnitten (4:3). Kein Server. Test: `tests/weihnachtsgruss.test.mjs`. Rückweg: App 4.168.0.

## 4.168.0 – 2026-12-25 – 🌟 Weihnachtsbilder: nach einem Abbruch mit „Zurück“ kommen sie noch einmal (KC-CLUB-WEIHNACHTSBILD-ABBRUCH) · nur App

Hansi 25.12.2026: „Anne hat scheinbar die Krippe mit Pfeil zurück und wurde dann rausgeschmissen. Sichere das noch ab“
- Ursache (Samsung Internet, App 4.164.0): Krippe 7 s offen, nichts angetippt, „Weiter“ noch gesperrt → „Zurück“ verließ die App. Beim Neuöffnen galten
  Krippe und Grußkarte schon als gesehen.
- Baum, Krippe und Festtafel gelten erst als gesehen, wenn sie zu Ende sind oder geschlossen wurden; die Grußkarte erst, wenn sie erscheint.
- Nach einem Abbruch kommt das Bild am selben Tag noch genau einmal, dann mit „Weiter“ sofort frei – keine Schleife.
- Grenze: Ohne vorheriges Antippen kann die App „Zurück“ nicht in jedem Browser abfangen; das Verlassen selbst bleibt dort möglich.
- Kein Server. Tests: tests/weihnachtskrippe.test.mjs, tests/zurueck-echt.browser.mjs (Punkt 5). Rückweg: App 4.167.0.

## 4.167.0 – 2026-12-25 – ⭐ Weihnachtskarten: neue Karte mit Spruch „Goldstern und Beeren“ (KC-CLUB-WEIHNACHTSGRUSS-STERNKARTE) · nur App

Hansi 25.12.2026 (Bild geschickt): „Baue die Karte noch ein. Unter Karten mit Sprüchen.“
- Dritte Karte unter „✍️ Karte mit Spruch“. Im Bild steht „Frohe Weihnachten! Wir wünschen euch besinnliche Tage mit euren Lieben!“; der eigene Gruß und
  die Unterschrift stehen wie bei den anderen darunter. Kein Server. Test: `tests/weihnachtsgruss.test.mjs`. Rückweg: App 4.166.0.

## 4.166.0 – 2026-12-25 – 🎄 Aushilfen: Türchen 24 gibt jetzt auch bei ihnen die Frühstück-Frage frei (KC-CLUB-ADVENT-TUER24-AUSHILFEN) · App + Server

Fund Hansi 25.12.2026: „Hat Leon das 24. Türchen geöffnet? Und konnte er zusagen?“
- Ursache: Seit 4.145.0 erscheint die Frühstück-Frage erst, wenn die App „Türchen 24 geöffnet“ gemeldet hat. Diese Meldung (advent_tuer24) fehlte in der
  Liste der für Aushilfen erlaubten Aktionen – sie wurde abgewiesen, die Frage blieb für sie gesperrt.
- Behoben in beiden Listen (Server und App). Wer das Türchen schon offen hatte, tippt es noch einmal an, dann erscheint „🙋 Jetzt antworten“.
- Test: tests/advent-tuer24-abstimmung.test.mjs.

## 4.165.0 – 2026-12-25 – 👥 Weihnachtskarten: goldener Umschalter „Ich → dir“ / „Wir → euch“ statt Taste „Plural“ (KC-CLUB-WEIHNACHTSGRUSS-UMSCHALTER) · nur App

Hansi 25.12.2026: „Die neue Taste Plural kommt nicht gut zur Geltung. Sie sollte als Toggle fungieren, als Umschalter für Plural oder das Gegenteil.“
- Bei „4. Gruß“ steht über die ganze Breite ein Umschalter mit zwei Seiten: „👤 Ich → dir (Einzahl)“ und „👥 Wir → euch (Plural)“. Die gewählte Seite ist
  golden und hebt sich von den Tasten „herzlich / lustig / kurz“ ab. Umschreiben des gewählten Spruchs wie in 4.164.0, Selbstgeschriebenes bleibt.
- Kein Server. Test: `tests/weihnachtsgruss-plural.test.mjs` angepasst. Rückweg: App 4.164.0.

## 4.164.0 – 2026-12-25 – 👥 Weihnachtskarten: Taste „Plural“ für alle Sprüche, drei Karten-Tasten pulsieren einzeln (KC-CLUB-WEIHNACHTSGRUSS-PLURAL, -PULS-DREI) · nur App

Hansi 25.12.2026: „Baue eine Taste ein: Plural, und die Texte müssen alle im Plural sein. Wir wünschen euch usw.“ – „3 Buttons mit fertige Karte, Karte mit
Spruch, eigenes Foto. Alle 3 müssen einzeln pulsieren.“
- **Taste „👥 Plural“** bei „4. Gruß“: alle 23 fertigen Sprüche stehen dann als „Wir … euch“. Ein schon gewählter, unveränderter Spruch wird mit
  umgeschrieben, Selbstgeschriebenes bleibt stehen. Noch einmal tippen schaltet zurück. Vorgabe beim Öffnen: Einzahl wie bisher.
- **„🖼️ Fertige Karte“, „✍️ Karte mit Spruch“, „📷 Eigenes Foto“** pulsieren nacheinander, immer nur eine (vorher die erste und dritte zugleich), bis gewählt ist.
- Neues Hilfethema. Kein Server. Tests: `tests/weihnachtsgruss-plural.test.mjs`. Rückweg: App 4.163.0.

## 4.163.0 – 2026-12-25 – 🧹 Technik-Pflege: Gestaltung in eigener Datei, kleinere Updates (KC-CLUB-TEILE Stufe 7, KC-CLUB-GESTALTUNG-DATEI) · nur App

Hansi 25.12.2026: „Einspielen“. Für Mitglieder ändert sich nichts Sichtbares.
- **Gestaltung ausgelagert:** die Stile stehen in `gestaltung.css` statt in index.html (1.100 → 192 KB, übertragen 253 → 53 KB). Ändert ein Update die
  Gestaltung nicht, bleibt sie im Speicher des Geräts – rund 200 KB weniger je Update. Alle 7.182 Stilregeln alt/neu im Browser verglichen (gleich).
- **Nie Mischstand (Regel 16):** Fingerabdruck in index.html und sw.js; eine unpassende Fassung wird nicht benutzt.
- **Schlechtes Netz:** lädt die Gestaltung nicht, wird die App verdeckt, zweimal neu versucht, einmal frisch geladen, sonst Hinweis mit „🔄 Neu laden“.
- Neue Tests `tests/gestaltung-datei.test.mjs` und `tests/gestaltung-datei.browser.mjs`.

## 4.162.0 – 2026-12-25 – 🧹 Technik-Pflege: Hilfetexte laden nach dem Start, stille Fehler auch im Hintergrund-Dienst (KC-CLUB-TEILE Stufe 6, KC-CLUB-STILL-FEHLER) · nur App

Hansi 25.12.2026: „Ja Hilfezentrum“ – Einspielen freigegeben („Ja“). Für Mitglieder ändert sich nichts Sichtbares.
- **Hilfetexte ausgelagert (KC-CLUB-TEILE Stufe 6):** die 418 Hilfetexte stehen in `teile/hilfetexte.js` statt in app.js (5,08 → 4,81 MB) und laden kurz nach
  dem Start. Hilfe-Zentrum und Tipp des Tages warten darauf, Laufschrift und Kachel ergänzen sich; bei Netzfehler Knopf zum Wiederholen. Inhalt alt/neu
  im Browser verglichen (gleich, Mitglied und Admin); Startzeit nicht messbar verändert. Neuer Test `tests/hilfetexte.browser.mjs`.
- **Stille Programmfehler, Teil 2 (KC-CLUB-STILL-FEHLER):** auch der Service Worker und 211 verschluckte `.catch`-Stellen melden echte Programmfehler ins Fehlerprotokoll.

## 4.161.0 – 2026-12-25 – 🧹 Technik-Pflege: stille Programmfehler werden gemeldet, automatische Programm-Prüfung, alte Anleitungs-Fassungen entfernt (KC-CLUB-STILL-FEHLER, KC-CLUB-PRUEFWERKZEUG, KC-CLUB-DOKUMENTE-AUFGERAEUMT) · nur App

Hansi 25.12.2026 nach dem Prüfbericht zur Club-App: „Kannst du das als erstes erledigen?“ – „Ja im Repo löschen“ – „Einspielen“. Für Mitglieder ändert sich nichts Sichtbares.
- **Stille Programmfehler (KC-CLUB-STILL-FEHLER):** 1.024 leere Fehlerabfänge (`catch {}`) in app.js und den Programmteilen rufen jetzt `stillFehler(e)`.
  Nur echte Programmfehler (TypeError, ReferenceError, RangeError) kommen als Hinweis „🤫 Programmfehler (still abgefangen)“ mit Fundstelle ins
  Fehlerprotokoll – je Fundstelle einmal je Gerät und Version, höchstens 3 je App-Start, kein Alarm, keine Server-Änderung. Erwartete Ausnahmen
  (Speicher voll, Ton gesperrt, kaputtes JSON, Netz weg) bleiben still. Nachziehen: `node tools/still-fehler.mjs`; gewollt still: `catch { /* still */ }`.
  Dadurch haben 19 Programmteile einen neuen Fingerabdruck (werden einmal neu geladen).
- **Programm-Prüfung (KC-CLUB-PRUEFWERKZEUG):** neuer Test `tests/programm-pruefung.test.mjs` (ESLint, kostenlos, wird im Testlauf installiert): Tippfehler
  in Namen, doppelte Schlüssel, unerreichbarer und ungenutzter Code. Die 32 vorhandenen harmlosen Funde stehen in `tests/programm-pruefung-altbestand.json`;
  rot wird der Test nur bei neuen Funden.
- **Dokumente aufgeräumt (KC-CLUB-DOKUMENTE-AUFGERAEUMT):** 21 alte Fassungen (Anleitung V1–V10, Bilderrechner V3–V5, Karteikarten V4.4–V4.6, Sicherheit V1/V2;
  119 MB) sind aus `dokumente/` entfernt – sie bleiben in der Git-Vorgeschichte. Der Vertragstest prüft jetzt, dass jede PDF in `dokumente/` im Programm
  verlinkt ist: neue Fassung = alte Datei im selben Schritt löschen.
- Tests: `tests/still-fehler.test.mjs`, `tests/programm-pruefung.test.mjs`; 26 Tests an den neuen Abfang angepasst.

## 4.160.0 – 2026-12-25 – ✍️ Weihnachtskarten: neue Kategorie „Karte mit Spruch“ mit „Kerze und Krippe“ und „Tannenbaum mit Kerzen“ (KC-CLUB-WEIHNACHTSGRUSS-GANZE-KARTE) · nur App

Hansi 25.12.2026 (Bild geschickt): „Bau noch in Club-App ein“ – „Ja. ChatGPT. Evtl. Kategorie Karte mit Spruch“.
- Unter „2. Karte“ gibt es jetzt drei Möglichkeiten: „🖼️ Fertige Karte“, „✍️ Karte mit Spruch“ und „📷 Eigenes Foto“.
- **Karte mit Spruch:** eine fertige Karte im Hochformat, bei der Spruch und Überschrift schon im Bild stehen. Zwei Karten: „Kerze und Krippe“ und „Tannenbaum
  mit Kerzen“ (Hansi: „Noch eine“) – Bilder von Hansi, mit ChatGPT erstellt. Sie werden ganz gezeigt, ohne zusätzliche Überschrift; der eigene Gruß und die Unterschrift stehen darunter.
- Nach dem Antippen geht es gleich zum Gruß – der Schritt „Überschrift“ entfällt (dort steht ein kurzer Hinweis).
- Gilt überall: Vorschau, Weihnachtspost, Weihnachtswand, Großansicht, „Karte teilen“ und „Als Bild speichern“.
- Weitere Karten mit Spruch lassen sich mit einer Zeile ergänzen (ganz: true).
- Test: tests/weihnachtsgruss.test.mjs (Block „ganze Karte“), tests/weihnachtsgruss-foto.test.mjs angepasst.

## 4.159.0 – 2026-12-25 – 🎄 Grußkarte: darunter „Weihnachtswand ansehen“ und „Selbst einen Gruß senden“ (KC-CLUB-WEIHNACHTSKARTE-MEHR) · App + Server

Hansi 25.12.2026: „Möchtest du die Weihnachtswand mit den Gruppenkarten ansehen? Und selber noch einen Weihnachtsgruß versenden? Wie können wir das ins
Programm bringen, ohne aufdringlich zu sein“ → Vorschlag → „Ja so bauen“.
- **Kein neues Fenster, keine Frage:** unter der Grußkarte des Tages (die an den Feiertagen ohnehin jeder einmal sieht) stehen zwei kleine Knöpfe
  „🎄 Weihnachtswand ansehen“ und „💌 Selbst einen Gruß senden“. „Danke, frohe Weihnachten!“ bleibt der Hauptknopf – wer nicht mag, tippt wie bisher darauf.
- Darüber eine Zeile, wenn Karten da sind: „An der Weihnachtswand hängen schon n Karten von anderen aus dem Club.“
- Nur solange die Weihnachtspost offen ist (bis 01.01.), für Mitglieder und Aushilfen; Gäste sehen die Knöpfe nicht. Keine Push-Mitteilung.
- **Zahl an der Kachel „Weihnachtsgrüße“:** zählt schon neue Karten. Neu: Wer die Weihnachtswand öffnet, hat die Karten „an alle“ gesehen – die Zahl
  verschwindet dann (persönliche Post bleibt als neu markiert, bis man sie öffnet).
- Server: der Start liefert je Karte, ob sie an der Wand hängt (gleiche Abfrage wie bisher, keine zusätzliche).
- Test: tests/weihnachtskarte-mehr.test.mjs.

## 4.158.0 – 2026-12-25 – 🗒️ Verlauf: die Grußkarten der Feiertage haben lesbare Namen (KC-CLUB-WEIHNACHTSKARTE-SPURNAME) · nur App

Fund Hansi 25.12.2026 (Bildschirmfoto aus „Nutzung“): Zwischen „🌟 Weihnachtskrippe gezeigt“ und „Meine Weihnachtspost“ stand „weihnachtskarte_25“ als
roher Programmname.
- Die Einträge heißen jetzt „🎄 Grußkarte zu Heiligabend gezeigt“, „🌟 Grußkarte zum 1. Weihnachtstag gezeigt“, „❄️ Grußkarte zum 2. Weihnachtstag
  gezeigt“ und „🎄 Grußkarte nach den Feiertagen gezeigt (27./28.12.)“. Auch die schon aufgezeichneten Einträge werden so angezeigt.
- Test: tests/weihnachtskrippe.test.mjs.

## 4.157.0 – 2026-12-24 – 🕯️ 2. Weihnachtstag: die Festtafel – die Fee zündet die Kerzen an (KC-CLUB-WEIHNACHTSTAFEL) · nur App

Hansi 24.12.2026: „Können wir für den zweiten Weihnachtstag noch ein weiteres Bild erstellen. Mach mal Vorschlag“ → Vorschlag „Festtafel des Köcheclubs“
→ Bild geschickt → „Dann mach, dass die Fee von Kerze zu Kerze schwebt und anzündet“.
- **Am 26.12.** kommt beim ersten Start statt des Baums die festlich gedeckte Tafel (Bild von Hansi, mit ChatGPT erstellt; Flammen, Dampf und Glut sind
  eigene Zeichnung).
- **Ablauf:** Die Stube ist dämmrig, im Kamin glimmt es. Die Fee der App kommt von links, schwebt von Kerze zu Kerze und zündet alle fünf mit dem
  Zauberstab an. Nach der letzten wird das Bild warm und hell, vom Braten steigt Dampf auf, „O du fröhliche“ beginnt als Spieluhr, und unten steht
  „Guten Appetit und einen schönen 2. Weihnachtstag, <Vorname>!“. Die Fee fliegt nach rechts hinaus. „Weiter“ nach 8 s, 20 s insgesamt.
- Danach die Karte zum 2. Weihnachtstag wie bisher. Kein Nachholen (nachgeholt wird die Krippe). Auch beim Antippen des kleinen Baums im Kopf am 26.12.
  und in der Admin-Vorschau „🕯️ Festtafel + Karte 2. Weihnachtstag“.
- Aufgeräumt: Krippe und Festtafel teilen sich einen Rahmen (szeneZeigen: Bild laden, „Weiter“, Musik, Merker, Zurück-Taste) statt zweier Kopien.
- Tests: tests/weihnachtstafel.test.mjs, tests/weihnachtskrippe.test.mjs angepasst.

## 4.156.0 – 2026-12-24 – 🌟 Krippe wird nachgeholt: wer am 25.12. nicht in der App war, sieht sie bis 06.01. (KC-CLUB-WEIHNACHTSKRIPPE-NACHHOLEN) · nur App

Hansi 24.12.2026: „OK, lasse sie morgen … was machen wir mit denen, die sich über Weihnachten nicht reinwählen?“ → Vorschlag → „Ja so bauen“.
- Wer die Krippe am 25.12. nicht gesehen hat, bekommt sie **vom 27.12. bis 06.01. (Heilige Drei Könige)** einmal beim nächsten Start. Dann steht unten
  „Gesegnete Weihnachtszeit, <Vorname>!“ statt „Frohe und gesegnete Weihnachten“.
- Am 26.12. kommt für alle der Baum mit der Fee, wie geplant. Ab dem 27. ersetzt die nachgeholte Krippe den nachgeholten Baum – nie beides hintereinander.
- Das Gerät merkt sich „Krippe gesehen“ je Weihnachtszeit; nächstes Jahr kommt sie wieder. Keine Push-Mitteilung.
- Test: tests/weihnachtskrippe.test.mjs (Tage, Merker, Ablauf).

## 4.155.0 – 2026-12-24 – 🌟 Krippe: Lied „Ihr Kinderlein, kommet“ statt „Stille Nacht“ (KC-CLUB-WEIHNACHTSKRIPPE) · nur App

Hansi 24.12.2026: „Dazu muss ein anderes Lied, z. B. Ihr Kinderlein kommet oder Es ist uns ein Kind geboren. Such mal was Passendes raus.“
- Zur Krippe am 25.12. spielt jetzt „Ihr Kinderlein, kommet“ als Spieluhr (Melodie J. A. P. Schulz, 1794 – gemeinfrei). Es passt zum Bild: „zur Krippe
  her kommet in Bethlehems Stall“. Zwei Durchgänge, etwas flotter als vorher; ein Durchgang dauert etwa so lange wie die Szene (rund 20 Sekunden).
- Test: tests/weihnachtskrippe.test.mjs (Länge von Melodie und Begleitung).

## 4.154.0 – 2026-12-24 – 🌟 1. Weihnachtstag: die Krippe mit dem Stern von Bethlehem statt des Baums (KC-CLUB-WEIHNACHTSKRIPPE) · nur App

Hansi 24.12.2026: „Für morgen beim Start der Club-App die Szene Jesu Geburt. In einem Stall in Bethlehem liegt das Kind in der Krippe. Maria und Josef
sitzen dabei. Oben leuchtet der Stern mit dem Schweif. Die Heiligen Drei Könige stehen auf der anderen Seite.“ → Konzept → „Bild lasse ich bauen von
ChatGPT. Soll am 25. den Baum ersetzen“ → Bild geschickt, „Ich finde es minimal zu dunkel“.
- **Am 25.12.** kommt beim ersten Start statt des Baums die Krippe (Bild von Hansi, mit ChatGPT erstellt; der Stern ist eine eigene Zeichnung).
- **Ablauf:** Der Stall liegt im Dunkeln. Der Stern mit Schweif zieht von links oben herein und bleibt über dem Stall stehen. Ein Lichtstrahl fällt auf
  das Kind in der Krippe, das Bild wird hell (leicht aufgehellt, weil das Bild etwas dunkel war), „Stille Nacht“ beginnt als Spieluhr und unten steht
  „Frohe und gesegnete Weihnachten, <Vorname>!“. „Weiter“ nach 8 Sekunden, 20 Sekunden insgesamt, Musik-Knopf und Zurück-Taste wie beim Baum.
- Danach kommt die Karte zum 1. Weihnachtstag wie bisher. Am 24. und 26.12. bleibt der Baum mit der Fee.
- Auch beim Antippen des kleinen Baums im Kopf (am 25.12.) und in der Admin-Vorschau „🌟 Krippe + Karte 1. Weihnachtstag“ – so lässt es sich schon heute
  ansehen. Lädt das Bild nicht, kommt der Baum.
- Test: tests/weihnachtskrippe.test.mjs.

## 4.153.0 – 2026-12-24 – 📷 Foto-Status wie bei WhatsApp: Fotos/Text, läuft ab, „wer hat angesehen“ (KC-CLUB-FOTOSTATUS) · App + Server

Hansi 24.12.2026: „Kannst du bauen, ähnlich WhatsApp. Im Status einen Eintrag für manuell. Dann ein Foto, mehrere Fotos, Selfie, Galerie, Datei usw.
Einen Status ablaufen lassen. Und abfragen, wer sich den Status angesehen hat.“ → Konzept → „Ja so bauen, aber Aushilfen dürfen auch, sichtbar alle
oder nur ausgewählte, 4. alle Details“.
- **Einstieg:** im Fenster „Mein Status“ der neue Knopf „📷 Eigener Status (Foto/Text) …“. Die festen Status (verfügbar, im Urlaub …) bleiben unverändert.
- **Erstellen:** Foto aufnehmen · Selfie · Aus der Galerie (mehrere) · Aus Dateien (mehrere) · Nur Text (farbiger Grund, Farbe antippen wechselt).
  Höchstens 10 Einträge je Status, zu jedem Foto ein Text (freiwillig). Fotos werden verkleinert und erst beim Veröffentlichen hochgeladen.
- **Dauer:** 1 Tag (Standard), 3 Tage oder 7 Tage. Danach löscht der Server Status und Fotos von selbst (stündlich). Selbst löschen geht jederzeit.
- **Sichtbar:** „Alle“ (Mitglieder und Aushilfen) oder „Nur ausgewählte“. Gäste sehen und erstellen keinen Status.
- **Ansehen:** Wer einen Status hat, bekommt einen Ring um sein Bild (grün = neu, grau = gesehen) und steht oben auf der Startseite in der Leiste
  „Status“. Antippen → die Einträge laufen groß durch (6 s, rechts/links tippen = weiter/zurück, halten = Pause). „💬 Antworten“ öffnet den Einzelchat.
  Keine Push-Mitteilung.
- **Wer hat angesehen:** nur der Ersteller sieht „👁 n“ → Namen mit Tag und Uhrzeit; bei „Nur ausgewählte“ auch, wer noch nicht geschaut hat.
- **Fund dabei (KC-CLUB-WEIHNACHTSGRUSS-AUSHILFEN-ZUGANG):** Die Weihnachtspost-Aktionen standen nicht in der Aushilfen-Liste – der Server wies Aushilfen
  dort noch ab, obwohl die Weihnachtspost seit 4.129/4.130 auch für sie gedacht ist. Jetzt in beiden Listen (Server und App).
- Vorhandenes genutzt: Anlagen-Ablage (Objekt-Anlagen, Art „fotostatus“), zentraler Kreis (Ring), Foto-Verkleinerer jetzt gemeinsam mit der
  Weihnachtskarte (fotoKlein). Datenbank: kc_club_fotostatus, kc_club_fotostatus_gesehen (geschützt, gespiegelt, gesichert; Migration 20261224).
- Test: tests/fotostatus.test.mjs.
## 4.152.0 – 2026-12-24 – ↩️ Zurück-Taste: Hinweis auch vor dem ersten Tipp, Auswahl geschützt, Spiele-Hinweis (KC-CLUB-ZURUECK-START) · nur App

Hansi 24.12.2026 nach 4.151.0: „Die drei Auffälligkeiten auch noch beheben und einspielen.“
- **Zurück gleich nach dem Öffnen (KC-CLUB-ZURUECK-START):** Vor dem allerersten Tipp überspringt Android auch Start- und Basis-Eintrag – „Zurück“ beendete
  die App ohne den Hinweis. Jetzt hält die Startseite bis zum ersten Tipp einen CloseWatcher: das erste Zurück zeigt „Zum Beenden nochmal auf Zurück tippen“
  (bzw. die Frage „Du hast noch …“), erst das nächste beendet die App. Nur Android, einmal je Start; nach dem ersten Tipp gilt der normale Weg.
- **„🎄 Weihnachtsgruß senden“ (KC-CLUB-FENSTER-AUSWAHL):** Zurück schloss das ganze Fenster wortlos, die Auswahl war weg. Das Fenster ist eine Seite, deren
  Schritte nacheinander frei werden – einen „Schritt zurück“ gibt es darin nicht. Darum fragt Zurück/Escape jetzt nach, sobald etwas gewählt ist:
  „Weihnachtsgruß verwerfen? Deine Auswahl ist noch nicht gesendet.“ (Verwerfen / Weiter bearbeiten). „Schließen“ im Fenster schließt weiter ohne Frage;
  nach dem Senden oder Teilen wird nicht gefragt. Allgemein: ein Fenster kann mit `_ungesichert`/`_frage` selbst sagen, dass etwas Ungesichertes darin steht.
- **Spiele-Hinweis (KC-CLUB-FRAGE-ZU):** Zurück auf „Herausforderungen sind jetzt bei allen eingeschaltet“ wirkte wie „⚙️ Abstellen / einstellen“ und sprang
  in die Einstellungen. Jetzt schließt Zurück den Hinweis nur. `frage(…, { zu })` = Ergebnis beim Schließen ohne Antwort; alle anderen Fragen unverändert.
- Tests: `tests/fenster-verlauf.test.mjs` erweitert, im abgeschirmten Browser geprüft (Start ohne Tipp → Hinweis, nach Tipp kein Wächter, Frage mit/ohne
  Antwort, Rückfrage mit eigenem Text). Auf einem echten Android-Handy konnte hier nicht gedrückt werden. Update-Hinweis: „Kleine Systemanpassung“.
  Rückweg: App 4.151.0.

## 4.151.0 – 2026-12-24 – ↩️ Zurück-Taste: nach „Zurück“ fliegt die App nicht mehr raus (KC-CLUB-ZURUECK-NACHTIPP) · nur App

Hansi 24.12.2026 zu Karlas Verlauf (Besuch 1 endet 11:00 im Fenster „🎄 Weihnachtsgruß senden“, Besuch 2 beginnt 11:00 mit „App geöffnet“): „Gibt es noch
Stellen in der Club-App, wo man rausfliegt oder mit dem Android-Zurück-Pfeil aus dem Programm fliegt? Check nochmal die gesamte App auf solche Stellen.
Denn bei Mitgliedern im Verlauf sieht das häufig so aus.“
- **Erst gemessen, dann gebaut:** Chromes Regel wurde zum ersten Mal mit dem echten Zurück-Knopf des Browsers ausgemessen (der bisherige Browser-Test nimmt
  `goBack()` und umgeht die Regel – darum blieb die Lücke seit 4.104.0 unbemerkt). Ergebnis: Nach einem „Zurück“ der Taste zählt für Chrome/Android erst
  wieder ein **neuer Tipp**. Legt die App vorher einen Verlaufseintrag an, überspringt das nächste „Zurück“ **alle** Einträge der App – man ist draußen,
  auch mitten aus einem Bereich. Die Prüfung aus 4.104.0 (`navigator.userActivation.isActive`) bleibt nach dem letzten Tipp 5 Sekunden wahr und merkte das nicht.
- **Gefundene Stellen** (Suchlauf über alle Kacheln der Startseite und ihre ersten Knöpfe, mit echtem Zurück-Knopf – vorher 9 Kacheln mit „raus“):
  - **Start-Hinweise:** Bereich öffnen → Zurück → auf der Startseite geht von selbst ein Hinweis auf (Anleitungsfilm, Gruß, Dank, „Was ist neu“ …) → Zurück,
    um ihn zu schließen → App weg. Betraf Termine, Vorschläge, Protokolle, Archiv, Aktionen, Fotoalbum, Feedback, Helfen, Mitglieder, Spiele.
  - **„Eingabe verwerfen?“:** in einem Fenster etwas getippt → Zurück → Rückfrage → nochmal Zurück → App weg, Eingabe verloren (passt zu Karlas Verlauf:
    „Weihnachtsgruß senden“ hat Eingabefelder).
  - **Sprung von selbst in eine andere Ansicht** nach „Zurück“ (z. B. Spiele-Hinweis → Einstellungen) → Zurück → App weg.
  - **Großer Weihnachtsbaum beim Start:** hatte gar keine Zurück-Steuerung – wer während des Baums „Zurück“ drückte, war draußen.
- **Korrektur an der Quelle (eine Stelle für alle, `VERLAUF.nachZurueck`):** Die App merkt sich selbst, ob seit dem letzten „Zurück“ der Taste etwas angetippt
  wurde (ein eigenes `history.back()` für ✕ und ‹ zählt nicht – gemessen). Solange nicht:
  - Fenster bekommen keinen Verlaufseintrag, sondern wie beim Start den CloseWatcher (Zurück schließt nur das Fenster),
  - Ansichten und Einstellungs-Bereiche ersetzen ihren Eintrag statt einen neuen anzulegen,
  - kommt „Zurück“ doch im Verlauf an (PC-Browser, Chrome ohne CloseWatcher), betritt die App den verlassenen Eintrag wieder (`history.forward`) statt ihn
    neu anzulegen – im `popstate` wird jetzt nirgends mehr ein Eintrag angelegt.
  - Bleibt nach „Zurück“ ein Fenster stehen (Rückfrage), bekommt es sofort wieder einen Wächter.
- **Weihnachtsbaum:** gehört jetzt zur Zurück-Steuerung (wie Film und Rose). Zurück = „Weiter“, sobald „Weiter“ frei ist (8 Sekunden, Wunsch Hansi 19.12.);
  davor bleibt der Baum stehen und meldet „Gleich geht es weiter – noch … s“. Die App bleibt in beiden Fällen offen.
- Andere Browser (iPhone/Safari, Firefox) kennen die Regel nicht und bleiben unverändert.
- Nicht geändert, nur aufgefallen: Vor dem allerersten Tipp nach dem Öffnen beendet „Zurück“ auf der Startseite die App ohne den Hinweis „nochmal Zurück“
  (Regel des Browsers, von der Seite aus nicht zu ändern). Im Fenster „Weihnachtsgruß senden“ schließt Zurück das ganze Fenster, nicht einen Schritt.
- Tests: neu `tests/zurueck-echt.browser.mjs` (echter Zurück-Knopf über Xvfb/xdotool, mit Messprobe, dass die Regel greift – mit dem alten Programm drei Funde „RAUS“,
  jetzt grün; läuft in „Tests“), `tests/fenster-verlauf.browser.mjs` Punkt 11, `tests/fenster-verlauf.test.mjs`, `tests/app-vertrag.test.mjs` angepasst.
  Auf einem echten Android-Handy konnte hier nicht gedrückt werden – der CloseWatcher-Weg ist über `requestClose` und die Regel am PC-Chromium geprüft.
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.150.0.
## 4.150.0 – 2026-12-24 – 🧚 Weihnachtsbaum: Fee, Feenstaub und Blitz auch bei „Bewegungen reduzieren“ (KC-CLUB-WEIHNACHTSBAUM-FEE-IMMER) · nur App

Fund Hansi 24.12.2026 nach 4.149.0: „Nein, hat sich nix geändert. Kein Blitz, kein Staub.“ Ursache: Bei der Handy-Einstellung „Bewegungen reduzieren“
waren Flug der Fee, Feenstaub, Blitz und Glitzerspur abgeschaltet – auf solchen Handys sah man also nichts Neues.
- Die Sperre ist heraus: der ganze Ablauf (von links herein, warten, berühren, Feenstaub, heller Blitz, Lichter an, hinaus nach rechts mit Glitzerspur)
  läuft jetzt auf jedem Handy. Der Ablauf ist ausdrücklich gewünscht, kurz und kommt höchstens einmal am Tag bzw. nach Antippen des kleinen Baums.
- Test: tests/kopf-weihnachtsbaum.test.mjs (keine „Bewegungen reduzieren“-Sperre mehr für Fee, Staub, Blitz).

## 4.149.0 – 2026-12-24 – 🧚 Weihnachtsbaum: Feenstaub, heller Blitz und Glitzerspur (KC-CLUB-WEIHNACHTSBAUM-FEENSTAUB) · nur App

Hansi 24.12.2026: „Die Fee muss erst von links kommen, einen kurzen Moment vor dem Baum warten, dann gezielt mit ihrem Zauberstab den Baum berühren.
Dann verteilt sich Feenstaub und ein heller Blitz leuchtet kurz auf und dann ist der Baum festlich beleuchtet und funkelt. Die Fee fliegt wieder raus
nach rechts und verliert noch glitzernden Feenstaub.“
- **Ablauf:** Fee kommt von links (0,7 s), wartet vor dem dunklen Baum und sagt „Hallo <Vorname>! ✨“. Dann fliegt sie gezielt an den Baum (3,6 s) und
  berührt ihn mit dem Zauberstab (4,5 s): 30 Glitzerpunkte Feenstaub verteilen sich von der Stelle über den Baum. Danach (5,2 s) ein kurzer heller
  Blitz über dem ganzen Bild – und der Baum ist beleuchtet und funkelt, Musik und Gruß beginnen. Bei 8,2 s fliegt die Fee nach rechts hinaus; hinter
  ihr fällt eine Spur glitzernder Feenstaub herunter.
- Bei „Bewegung reduzieren“: kein Staub, kein Blitz, keine Spur – die Lichter gehen einfach an. „Weiter“ räumt alles ab.
- Test: tests/kopf-weihnachtsbaum.test.mjs (Fee-Block erweitert).

## 4.148.0 – 2026-12-24 – 📷 Weihnachtskarte mit eigenem Foto: 4 Rahmen oder ohne Rahmen (KC-CLUB-WEIHNACHTSGRUSS-FOTO) · App + Server

Hansi 24.12.2026: „Kannst du bauen, dass man als Weihnachtsgrußkarte auch selber ein Bild wählen kann oder auch mit gerahmtem Hintergrund, wo man sein
eigenes Bild einsetzen kann. Beim Selberbauen muss kommen: von Kamera, aus Datei usw.“ – „Stufe 1 so bauen und einspielen, am besten mit Stufe 2 …
übersichtlich und bedienerfreundlich“ – „Chat GPT hat noch welche gebaut“ (4 Rahmenbilder) – „nach Auswahl von ‚an wen‘ erst noch Zwischenschritt mit
Vorlage oder eigenes Bild abfragen … bei Auswahl eigenes Bild die 4 Rahmen anbieten oder ohne Rahmen“.
- **Zwischenschritt unter „2. Karte“:** erst „🖼️ Fertige Karte“ oder „📷 Eigenes Foto“ (beide Knöpfe pulsieren abwechselnd, bis gewählt ist). Fertige
  Karte → die bekannten Karten. Eigenes Foto → die 4 Rahmen von Hansi (Winterwald, Winterdorf, Rot und Gold, Gold und Tanne) oder „Ohne Rahmen“.
- **Foto-Fenster:** 1. Foto wählen – drei große Knöpfe „Foto aufnehmen“, „Aus der Galerie“, „Aus Dateien“. 2. Rahmen (lässt sich dort noch wechseln).
  3. Foto zurechtrücken – mit dem Finger verschieben, mit zwei Fingern oder dem Regler (− ＋) vergrößern. „✅ Foto übernehmen“. Das Foto wird gleich
  verkleinert (höchstens 1600 Bildpunkte) und bleibt auf dem Gerät.
- **Die Karte:** Überschrift oben, Foto im Rahmen, Gruß und Unterschrift unten – als EIN Bild gezeichnet (bei langem Gruß wächst die Karte nach unten).
  Die Vorschau zeigt genau diese Karte. „Ohne Rahmen“: das Foto groß als Kartenbild, wie bei den fertigen Karten.
- **Stufe 1 (nach außen):** „📤 Karte teilen“ und „⬇️ Als Bild speichern“ geben die Foto-Karte weiter – ohne Server.
- **Stufe 2 (an Mitglieder):** erst beim Senden wird das fertige Kartenbild hochgeladen und an die Sendung gehängt (auch bei „Später senden“). Sehen
  dürfen es: Absender, Empfänger ab Sendezeit. **Weihnachtswand nur mit Haken** („Karte auch an die Weihnachtswand hängen“, nur bei „Alle Mitglieder“,
  Standard: aus). Geplante Karte löschen nimmt das Bild mit. **Ab 15.01. löscht der Server die Kartenbilder** – die Karte bleibt als Text-Karte.
- Vorhandenes genutzt: Anlagen-Ablage (anlage_hochladen, Objekt-Anlagen, bildLaden), Karten-Großansicht, Schritt-für-Schritt-Fenster. Datenbank:
  Anlagen-Art „weihnachtsgruss“, Spalte ohne_wand (Migration 20261224).
- Test: tests/weihnachtsgruss-foto.test.mjs.

## 4.147.0 – 2026-12-24 – 🧚 Weihnachtsbaum: die Fee zündet die Lichter an und grüßt mit Namen (KC-CLUB-WEIHNACHTSBAUM-FEE) · nur App

Hansi 24.12.2026: „Beim Start heute, morgen und übermorgen erscheint der geschmückte Weihnachtsbaum. Der soll erst nicht funkeln, keine Lichter brennen.
Dann kommt die kleine Fee, sagt Hallo Dieter, berührt mit ihrem Zauberstab den Baum und dann gehen alle Lichter an und es funkelt. Und unten erscheint
der Spruch Frohe Weihnachten Dieter.“
- **Ablauf:** Der große Baum steht zuerst dunkel da (Bild abgedunkelt, keine Lichter, kein Funkeln, kein Text). Nach knapp einer Sekunde fliegt die Fee
  der App herein und sagt „Hallo <Vorname>! ✨“. Sie fliegt zum Baum, berührt ihn mit dem Zauberstab – ein heller Schein, dann gehen Lichter und Funkeln
  an, die Musik beginnt, und unten erscheint „Frohe Weihnachten, <Vorname>!“. Danach fliegt die Fee davon. „Weiter“ nach 8 Sekunden und die 20 Sekunden
  bleiben. Ohne bekannten Vornamen: „Hallo! ✨“ / „Frohe Weihnachten!“.
- **Wann:** am 24., 25. und 26.12. je einmal am Tag beim Start (vorher: einmal im Jahr) – wer den Baum heute schon gesehen hat, bekommt ihn heute noch
  einmal mit Fee. Am 27./28. nur, wer ihn noch gar nicht gesehen hat. Auch beim Antippen des kleinen Baums im Kopf (4.146.0) und in der Admin-Vorschau.
- Die Fee ist die vorhandene Figur (FEE_SVG) – keine neue Grafik. Bei „Bewegung reduzieren“ erscheint sie ohne Flug.
- Tests: `tests/kopf-weihnachtsbaum.test.mjs` erweitert; Ablauf im abgeschirmten Browser angesehen (dunkel → Fee und Gruß → Schein → Lichter, Musik, Text).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.146.0.

## 4.146.0 – 2026-12-24 – 🎄 Kleinen Baum im Kopf antippen → großer Weihnachtsbaum mit Musik (KC-CLUB-KOPF-BAUM-TIPP) · nur App

Hansi 24.12.2026: „Baue ein, dass wenn man oben im Kopf rechts auf den Tannenbaum tippt, der große Weihnachtsbaum mit Musik kommt, der am Anfang kommt.“
- **App:** Ein Tipp auf den kleinen Baum oben rechts zeigt den großen Weihnachtsbaum wie beim Start (20 Sekunden, „Leise rieselt der Schnee“, Schnee,
  Lichter, „Weiter“ nach 8 Sekunden). Beliebig oft, ohne Merker; danach kommt keine Karte. Gilt, solange der kleine Baum steht (24.12.–6.1.).
- **Knöpfe darunter bleiben:** Der kleine Baum liegt über „Tag/Nacht“, „Aktualisieren“ und den Verbindungs-Lämpchen. Ein Tipp genau auf diese geht wie
  bisher an sie (die durchsichtige Tipp-Fläche reicht ihn weiter); überall sonst auf dem Baum kommt der große Baum.
- Tests: `tests/kopf-weihnachtsbaum.test.mjs` erweitert; im abgeschirmten Browser geprüft (Tag/Nacht und Lämpchen reagieren weiter, Baum unten antippen →
  großer Baum mit Musik, kein zweiter Baum beim erneuten Tippen). Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.145.0.

## 4.145.0 – 2026-12-24 – 🎄 Frühstück-Abstimmung erst nach Türchen 24 (KC-CLUB-ADVENT-TUER24-ABSTIMMUNG) · App + Server

Fund Hansi 24.12.2026: „Erst wenn das 24. Türchen auf ist, darf die Abstimmung für das Mitglied freigeschaltet werden für das Frühstück. Jetzt kann man
schon vorher abstimmen.“ → Vorschlag → „Ja, so bauen und einspielen … aber wer schon abgestimmt hat, nicht noch mal.“
- **Ursache:** Die Abstimmung wurde um 00:01 Uhr zeitgesteuert freigeschaltet und war damit eine normale offene Abstimmung für alle – Liste, Kachel,
  Laufschrift. Eine Sperre „erst nach dem Türchen“ gab es nicht; das Öffnen kannte nur das einzelne Gerät.
- **Server:** Die Frühstück-Abstimmung (Titel „Frühstück“, im Dezember freigeschaltet) sieht ein Mitglied erst, wenn es Türchen 24 geöffnet hat: nicht in
  „Vorschläge“, nicht in den Zählern, nicht abstimmbar („Diese Frage steckt hinter Türchen 24 …“). Immer sichtbar für Ersteller, Admin und alle, die
  schon abgestimmt haben (ihre Stimme bleibt, sie müssen nichts noch einmal tun). Neue Aktion `advent_tuer24` merkt das Öffnen (nur das Jahr,
  Einstellung „advent24“). Sparsam: betroffene Abstimmungen 5 Min. im Speicher, außerhalb Dezember–Februar keine Abfrage.
- **App:** Türchen 24 meldet das Öffnen und holt danach die Abstimmung; die Zähler werden einmal neu geladen.
- Keine Tabelle, keine Migration. Ältere App-Versionen melden das Türchen noch nicht – dort erscheint die Abstimmung nach dem Update und erneutem
  Antippen des Türchens.
- Tests: neu `tests/advent-tuer24-abstimmung.test.mjs`; Sperr-Logik mit Testdaten durchgespielt (ohne Türchen, mit Türchen, altes Jahr, schon abgestimmt,
  Ersteller, Admin). Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.144.0 und Server ohne `ak24Gesperrt`.

## 4.144.0 – 2026-12-24 – 👉 Weihnachtsgruß senden: die Überschrift des nächsten Schritts blinkt (KC-CLUB-WEIHNACHTSGRUSS-DRAN) · nur App

Hansi 24.12.2026: „Bau ein … dass die Überschrift blinkt für step by step: zuerst an wen, dann Karte, dann Überschrift usw. Alle Steps durch. Wenn eine
Wahl getroffen wurde, dann Blinken aufhören.“ Konzept freigegeben mit „Ja, baue ein“.
- **App:** Im Fenster „🎄 Weihnachtsgruß senden“ blinkt immer genau eine Überschrift (mit 👉 davor): der erste Schritt von oben, bei dem noch nichts
  gewählt ist – Für wen? → Karte → Überschrift → Gruß → (Unterschrift, nur wenn das Feld leer ist) → An wen? → Wann senden?. Nach der Wahl hört sie
  auf, die nächste blinkt. Ist alles gewählt, leuchtet „🎄 Gruß senden“ bzw. „📤 Karte teilen“.
- **Regeln:** Gewählt bleibt gewählt (oben etwas ändern löst kein neues Blinken aus). Werden die Empfänger wieder herausgenommen („✖ Keiner“), blinkt
  „An wen?“ erneut. „Wann senden?“ blinkt, bis einmal „Sofort“ oder „Später“ angetippt ist – „Sofort“ bleibt vorgewählt, Senden geht auch ohne
  Antippen. Die freiwillige Anrede (4.143.0) ist kein Schritt.
- **Darstellung:** nur Farbe und Schein, keine Bewegung – darum auch bei „Bewegung reduzieren“ am Handy. Hell: Weinrot ↔ Gold, dunkel: Gold ↔ Weiß.
  „Animierte Knöpfe“ aus (⚙️ → ✨ Effekte): fester goldener Strich statt Blinken. Für Vorleseprogramme als aktueller Schritt markiert.
- Kein Server, keine Tabelle. Neues Hilfethema „Weihnachtsgruß senden: die blinkende Überschrift“.
- Tests: `tests/weihnachtsgruss-dran.test.mjs`; Sichtprüfung im abgeschirmten Browser (alle Schritte durch, intern und außerhalb, „Keiner“, dunkel).
  Rückweg: App 4.143.0. Update-Hinweis: „Kleine Systemanpassung“.
- **Tests (Fund 24.12.2026):** `tests/rundgang.browser.mjs` („Leiste unten“) und `tests/fenster-verlauf.browser.mjs` („‹ hat einen Eintrag angelegt“)
  waren seit Heiligabend rot – auch ohne diese Änderung –, weil beim Start Weihnachtsbaum und Karte von selbst aufgehen. Beide Tests merken die Fenster
  der Feiertage (Baum, Karte, Karten-Frage, Silvester/Neujahr) jetzt vorab als „schon gesehen“, wie bisher schon Adventsgruß und Türchen-Fenster.

## 4.143.0 – 2026-12-23 – 🎄 Weihnachtskarte: freiwillige Anrede, z. B. „Liebe Birgit“ (KC-CLUB-WEIHNACHTSGRUSS-ANREDE) · nur App

Hansi 23.12.2026: „Baue bei den Weihnachtskarten noch eine Zeile ein, Anrede: Liebe Birgit, sehr geehrter Herr xy, hallo Bernd usw. Wenn da etwas
eingetragen wird, kommt es automatisch als Anrede in den Text. Pass auf die Reihenfolge auf. Wenn dort nix eingetragen ist, keine Reaktion.“
- **App:** In Schritt „4. Gruß“ steht oben das Feld „Anrede (freiwillig)“ (höchstens 60 Zeichen). Ist es ausgefüllt, steht die Anrede als eigene Zeile
  vor dem Gruß – in der Vorschau, auf der gesendeten Karte, an der Weihnachtswand und auf dem geteilten/gespeicherten Bild. Fehlt am Ende ein
  Satzzeichen, kommt ein Komma dazu („Liebe Birgit“ → „Liebe Birgit,“). Leer = der Gruß bleibt genau wie bisher.
  Anrede und Gruß zusammen höchstens 400 Zeichen (Hinweis beim Senden).
- **Server/Datenbank:** unverändert – die Anrede ist Teil des Kartentextes (Zeilenumbruch); die Karte zeigt Zeilenumbrüche jetzt an.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert (Reihenfolge, Komma, leer); Vorschau und Kartenbild im abgeschirmten Browser angesehen.
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.142.0.

## 4.142.0 – 2026-12-23 – 🎄 Weihnachtsgruß: Überschriften im Dunkelmodus gut lesbar (KC-CLUB-WEIHNACHTSGRUSS-KONTRAST) · nur App

Hansi 23.12.2026 (Bildschirmfoto, dunkles Design): „Kontrast muss besser sein bei dem dunklen Hintergrund – 1. Für wen? 2. Karte usw.“
- **Ursache:** Die Schritt-Überschriften nahmen die Designfarbe (`--rot`) – im Dunkelmodus dunkel auf dunkel.
- **App:** Im Dunkelmodus sind „1. Für wen?“, „2. Karte“ … und die Überschriften der beiden Start-Fragen („Du hast Weihnachtspost“, „Möchtest du eine
  Weihnachtskarte versenden?“) jetzt helles Gold. Im hellen Modus unverändert.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert; im abgeschirmten Browser gemessen (dunkel: helles Gold, hell: wie bisher).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.141.0.

## 4.141.0 – 2026-12-23 – 🎄 Beim Start zuerst „Du hast Weihnachtspost“, dann erst „Karte versenden?“ (KC-CLUB-WEIHNACHTSGRUSS-POST-ZUERST) · nur App

Hansi 23.12.2026 (Fall Klaus: bekam beim Start „Möchtest du eine Weihnachtskarte versenden?“, den Hinweis auf seine ungelesene Post aber nicht mehr):
„Ja, Reihenfolge so festlegen und einspielen.“
- **App:** Wartet neue, ungeöffnete Weihnachtspost, kommt beim Start nur „Du hast Weihnachtspost von … – Jetzt ansehen?“. Die Frage „Möchtest du eine
  Weihnachtskarte versenden?“ kommt dann erst bei einem späteren Start – nie zwei Fragen hintereinander; sie gilt dabei nicht als gestellt.
  Von der Post aus geht es über „🎄 Zurückgrüßen“ / „🎄 Gruß senden“ direkt zum Schreiben. Ohne neue Post bleibt alles wie bisher.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert, `tests/wg-frage.test.mjs` unverändert grün. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.140.0.

## 4.140.0 – 2026-12-23 – 🔍 Fotos vergrößern: Fotoalbum und Fotos im Chat (KC-CLUB-FOTO-ZOOM) · nur App

Hansi 23.12.2026: „Check mal die Club-App. Wo macht Textzoom und Bilderzoom Sinn?“ → Prüfung (Fotoalbum und Chat-Fotos ohne Zoom) → Konzept →
„Ja, Foto-Zoom so bauen und einspielen“.
- **Ein Zoom-Kern für Fotos** (`fzAnbringen`): zwei Finger auseinanderziehen vergrößert stufenlos bis 4-fach, ein Finger verschiebt den Ausschnitt,
  Doppeltipp wechselt zwischen 100 % und 250 %, Knöpfe − / ＋ oben rechts, am Rechner Mausrad und Tasten + − 0. Rechnet mit den Grenzen der
  Weihnachtskarten-Großansicht (4.138.0) – kein zweiter Zoom-Rechner.
- **Fotoalbum:** Der Betrachter kann jetzt vergrößern. Einmal antippen zeigt weiter die Foto-Details, wischen blättert – aber nur unvergrößert
  (vergrößert verschiebt der Finger den Ausschnitt). Beim nächsten Foto springt die Größe auf 100 % zurück.
- **Fotos im Chat:** Antippen öffnet das Foto direkt groß in der App (vorher Zwischenfenster bzw. neues Browser-Fenster). Wischen blättert durch die
  Fotos dieses Chats; unten „📤 Teilen / Weiterleiten“ und „⬇️ Auf dem Gerät speichern“ (Technik wie bisher). Gilt auch für die Medienübersicht des
  Chats und für Fotos an Einträgen, die über dasselbe Fenster liefen (z. B. Pinnwand). Andere Dateien (PDF usw.) und Einmal-Fotos bleiben unverändert.
- „Zurück“ am Handy und Escape schließen nur die Großansicht (Vollfenster). „Schrift größer ziehen“ ist auf dem Foto aus. Kein Server, keine Tabelle.
- Neues Hilfethema „Fotos vergrößern“. Tests: neu `tests/foto-zoom.test.mjs`; im abgeschirmten Browser mit echten Berührungs-Ereignissen geprüft
  (wischen, zwei Finger, verschieben, Doppeltipp, Tipp, Knöpfe, Chat-Foto, Zurück). Am echten Handy noch nicht geprüft.
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.139.0.

## 4.139.0 – 2026-12-23 – 🎄 Frage „Weihnachtskarte versenden?“: auch „Nein“ steht in den Wegen (KC-CLUB-WEIHNACHTSGRUSS-FRAGE-NEIN) · nur App

Hansi 23.12.2026 (Wege eines Mitglieds: nur „Frage beim Start“, danach nichts): „Baue ein, dass auch Nein in den Wegen steht.“
- **App:** „Nein, danke“ schreibt den Weg „🎄 Frage beim Start: Nein, danke“. Wird das Fenster ohne Antwort geschlossen (daneben getippt, Zurück),
  steht dort „🎄 Frage beim Start: ohne Antwort geschlossen“. „Ja, Karte aussuchen“ bleibt wie bisher. Je Frage genau ein Antwort-Eintrag.
- Bleibt nach der Frage jeder Eintrag aus, wurde die App geschlossen, solange das Fenster noch offen war.
- Tests: `tests/wg-frage.test.mjs` erweitert. Rückweg: App 4.138.0. Update-Hinweis: „Kleine Systemanpassung“.

## 4.138.0 – 2026-12-23 – 🔍 Weihnachtskarten vergrößern (KC-CLUB-WEIHNACHTSKARTE-ZOOM) · nur App

Hansi 23.12.2026: „Baue ein. In Club-App. In Weihnachtskarten eine Zoom-Funktion.“ – Vorschlag freigegeben mit „Ja, baue ein“.
- **Großansicht:** Karte antippen (oder „🔍 Antippen zum Vergrößern“ darunter) öffnet sie groß auf dunklem Grund. Zwei Finger auseinanderziehen
  vergrößert stufenlos bis 4-fach, ein Finger verschiebt, Doppeltipp wechselt zwischen 100 % und 250 %. Dazu Knöpfe − / ＋ / ✕ Schließen für alle,
  denen die Geste schwerfällt; am Rechner Mausrad und Tasten + − 0 Esc. Vergrößert wird die ganze Karte (Bild, Überschrift, Gruß, Unterschrift).
- **Wo:** erhaltene Karte in „📬 Meine Weihnachtspost“, Karte von der 🎄 Weihnachtswand, Vorschau vor dem Senden; in der Kartenauswahl (Schritt 2)
  eine kleine 🔍 in der Ecke – Antippen des Bildes wählt die Karte weiter aus. Hansis Feiertagskarte (24.–26.12.) bleibt unverändert.
- **Zurück am Handy** schließt nur die Großansicht (eigener CloseWatcher); auf Geräten ohne diese Schnittstelle schließt „Zurück“ sie zusammen mit
  dem Fenster darunter. „Schrift größer ziehen“ ist in der Großansicht aus (`data-pinch`). Bei „Bewegung reduzieren“ ohne Übergang.
- Kein Server, keine Tabelle, keine Spur, keine neue Datei. Neues Hilfethema „Weihnachtskarte vergrößern“.
- Tests: `tests/weihnachtskarte-zoom.test.mjs`; Sichtprüfung im abgeschirmten Browser (Handy 390 breit: Antippen, Ziehen mit zwei Fingern, Doppeltipp,
  Knöpfe, Schließen, Kartenauswahl). Rückweg: App 4.137.0. Update-Hinweis: „Kleine Systemanpassung“.

## 4.137.0 – 2026-12-23 – 🎄 Weihnachtsgruß: Tasten leuchten abwechselnd auch bei „Bewegung reduzieren“ (KC-CLUB-WEIHNACHTSGRUSS-PULS-IMMER) · nur App

Hansi 23.12.2026 (Bildschirmfoto, neueste Version 4.136.0): „Die Tasten pulsieren nicht?“ Im abgeschirmten Browser pulsieren sie (auch nach 50 s).
Vermutete Ursache – am Gerät nicht nachgeprüft: sein Handy meldet „Bewegung reduzieren“ (wie am 19.12. beim Weihnachtsbaum), dann war das Pulsieren aus.
- **App:** Bei „Bewegung reduzieren“ bewegen sich „Clubmitglied“ und „Jemand außerhalb“ nicht, aber der goldene Schein wechselt weiter zwischen beiden,
  bis gewählt ist. „Animierte Knöpfe“ aus (⚙️ → ✨ Effekte) schaltet es weiterhin ganz ab.
- Tests: `tests/weihnachtsgruss.test.mjs` angepasst; im abgeschirmten Browser mit „Bewegung reduzieren“ geprüft. Update-Hinweis: „Kleine Systemanpassung“.
  Rückweg: App 4.136.0.

## 4.136.0 – 2026-12-23 – 🎄 Weihnachtsbaum im Kopf ab Heiligabend 00:01 Uhr · Weihnachtsgruß: Tasten pulsieren durchgehend (KC-CLUB-KOPF-WEIHNACHTSBAUM, KC-CLUB-WEIHNACHTSGRUSS-PULS-BLEIBT) · nur App

Hansi 23.12.2026: „Mach diese Nacht um 00.01 den Adventskranz oben aus dem Kopf und mache einen kleinen, geschmückten Weihnachtsbaum dahin mit Lichter
und Funkeln.“ – „Bis 6.1. ist gut, bau es ein.“ und „Eigentlich sollen die beiden Tasten abwechselnd pulsieren.“
Konzept und Bild: KC-Infrastructure-Control-Center `docs/club-app-weihnachtsbaum-kopf/`.
- **Weihnachtsbaum im Kopf:** Am 24.12. um 00:01 Uhr (deutsche Zeit) verschwindet das Adventsgesteck oben rechts, an derselben Stelle steht bis zum 6.1.
  ein kleiner geschmückter Baum: goldener Stern, drei Lichterketten mit 14 versetzt blinkenden Lichtern, rote und goldene Kugeln, Funkel-Sterne.
  Schriftzug „Frohe Weihnachten“ vom 24. bis 26.12. Reine Zeichnung (SVG + CSS), kein Bild, kein Server, keine Datenbank-Abfrage.
- **Wechsel von selbst:** Ist die App um Mitternacht offen, tauscht sie um 00:01 Uhr ohne Neuladen (Zeitgeber, dazu Prüfung beim Zurückkommen in die App).
- **Geänderte Regel:** Das Gesteck endet jetzt am 24.12. um 00:01 Uhr (bisher blieb es den ganzen Heiligabend). Der Advents-Gruß entfällt damit am 24.12.
- **Schalter:** ⚙️ → ✨ Effekte → „🕯️ Adventsgesteck und 🎄 Weihnachtsbaum“ gilt für beides; neuer Knopf „▶ Vorschau Baum“. Hilfetext ergänzt.
- **Weihnachtsgruß senden:** „Clubmitglied“ und „Jemand außerhalb“ pulsieren jetzt durchgehend, bis eine Taste gewählt ist – bisher hielt das Pulsieren
  nach 45 Sekunden ohne Antippen an. Der Schein ist kräftiger (auf hellen Designs war er kaum zu sehen). Aus bleibt es nur bei „Bewegung reduzieren“
  am Handy oder wenn „Animierte Knöpfe“ ausgeschaltet ist.
- Tests: `tests/kopf-weihnachtsbaum.test.mjs`; Sichtprüfung im abgeschirmten Browser (Zeitwechsel 23:59/00:00/00:01, Live-Wechsel, 27.12., 6.1., 7.1.,
  Handy 390 und 320 breit; Pulsieren gemessen). Rückweg: 4.135.0. Update-Hinweis: „Kleine Systemanpassung“.
## 4.135.0 – 2026-12-23 – 🍎 Garten: Apfelbaum trägt Äpfel → Rezept „Apfelkompott mit Vanillemark“ (KC-CLUB-GARTEN-APFELKOMPOTT) · nur App

Hansi 22.12.2026: „Baue in den Club-Garten, wenn beim Apfelbaum die Äpfel reif sind, ein Rezept für ein sehr leckeres Apfelkompott mit Vanillemark.“
- **App:** Der reife Apfelbaum (56 Tage) bekommt das feste Rezept „Apfelkompott mit Vanillemark“ (4 Portionen, echte Vanilleschote) – als Knopf
  „📖 Rezept ansehen“ an der Pflanze in „Mein Garten“ und im Club-Garten, dazu einmal je Gerät der Hinweis
  „🍎 Dein Apfelbaum trägt Äpfel! Lust auf ein Apfelkompott mit echtem Vanillemark?“. Zitronen- und Olivenbaum weiter ohne Rezept.
  Rezept liegt in der App (`teile/garten.js`, `GT_REZEPTE.apfel`) – keine Datenbank, keine Abfrage, Server unverändert. Hilfe-Texte ergänzt.
- Tests: `tests/garten-ernte.test.mjs` erweitert. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.134.0.

## 4.134.0 – 2026-12-23 – 🎄 Frage beim Start: „Weihnachtskarte versenden?“ · Laufschrift ohne veraltete Tipps (KC-CLUB-WEIHNACHTSGRUSS-FRAGE, KC-CLUB-HILFE-SAISON) · nur App

Hansi 23.12.2026: „Baue ein beim Start der Club App heute eine Meldung, ob man eine Weihnachtskarte versenden möchte. Wenn ja, dann direkt dort hinführen.“
und „In der Laufschrift werden Sachen gezeigt, die nicht mehr aktuell sind oder nicht mehr benötigt werden, wie Dienstplanung.“
- **Frage beim Start:** „🎄💌 Möchtest du eine Weihnachtskarte versenden?“ – „Ja, Karte aussuchen“ öffnet direkt das Sende-Fenster, „Nein, danke“ nennt kurz,
  wo es steht (Kachel, Laufschrift). Einmal je Gerät und Jahr, 15.–26.12., Mitglieder und Aushilfen (Gäste nicht). Kommt nach „Du hast Weihnachtspost“
  und wartet, solange ein anderes Fenster offen ist. Wer das Sende-Fenster schon selbst geöffnet hat, wird nicht gefragt. Keine Server-Abfrage, keine Mitteilung.
- **Laufschrift:** 22 Hilfe-Einträge (Dienstwünsche, Dienstplan/Markt, Sim-Jü, Clubjahr, Advent, Restaurant) haben einen Zeitraum `zeit: [von, bis]`.
  „💡 Tipp“, „🆕 Neu“ und der Tipp des Tages zeigen sie nur in dieser Zeit; im Hilfe-Zentrum bleiben alle nachlesbar. Zeiträume aus den Terminen 2026
  abgeleitet (Dienstwünsche 01.09.–30.11., Dienstplan/Markt 15.11.–15.12.) – bei verschobenem Markt anpassen.
- **Restaurant-Besuch** steht nicht mehr doppelt in der Laufschrift (angekündigter Termin + Restaurant-Meldung) – die Restaurant-Meldung bleibt.
- Tests: `tests/wg-frage.test.mjs`, `tests/hilfe-saison.test.mjs`. Rückweg: 4.133.0. Update-Hinweis: „Kleine Systemanpassung“.

## 4.133.0 – 2026-12-22 – 🎄 Weihnachtswand: alle Karten „an alle“ hängen gemeinsam an einer Wand (KC-CLUB-WEIHNACHTSWAND) · App + Server

Hansi 22.12.2026: „Geht die Karte an alle in den Chat mit allen oder in jeden Einzelchat?“ → Konzept (eigene Post bleibt, Wand als Ergänzung) → Entwurfsbild →
„Weihnachtswand dieses Jahr noch bauen und einspielen“.
- **App:** Neues Fenster „🎄 Weihnachtswand“ – Lichterkette, darunter alle Karten, die an den ganzen Club gegangen sind, wie angepinnt in zwei Spalten
  (Bild, Überschrift, Gruß, Unterschrift, Zahl der Danke, „neu“). Antippen = Karte groß; „🙏 Danke sagen“, wenn die Karte auch an mich ging.
  Zugang: Laufschrift „Weihnachtswand ansehen“, Knöpfe im Sende-Fenster und in „Meine Weihnachtspost“. Keine Mitteilungen, kein Antwort-Faden.
- **Server:** neue Aktion `wg_wand` (Mitglieder und Aushilfen): nur Karten „an alle“, geplante erst ab ihrem Zeitpunkt, höchstens 60 Karten,
  Danke nur als Zahl. Sparsam: erst Kennungen ohne Texte, dann je Karte eine Zeile mit dem Inhalt.
- Unverändert: Jeder bekommt die Karte weiter persönlich in „Meine Weihnachtspost“; Karten an Einzelne/Gruppen bleiben privat und hängen nie an der Wand.
- Entscheidung ohne Rückfrage (so empfohlen): Karten „an alle“ hängen automatisch an der Wand – auch die schon gesendeten.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert; Sichtprüfung im abgeschirmten Browser (Wand, Karte groß). Update-Hinweis: „Kleine Systemanpassung“.
  Rückweg: App 4.132.0 (die Server-Aktion stört alte Apps nicht).

## 4.132.0 – 2026-12-22 – ✒️ Club-Küche Nr. 1: neue Anrede im Vorwort

Hansi 22.12.2026: „Schreibe im Vorwort eine andere Begrüßung.“
- Vorwort beginnt jetzt mit „Liebe Köcheclub-Familie,“ (statt „Liebe Köchinnen und Köche, liebe Mitglieder,“).
- Test: `tests/magazin-archiv.test.mjs` angepasst.

## 4.131.0 – 2026-12-22 – 🎄 Weihnachtsgruß: „Clubmitglied“ und „Jemand außerhalb“ pulsieren abwechselnd (KC-CLUB-WEIHNACHTSGRUSS-PULS) · nur App

Hansi 22.12.2026 (Bildschirmfoto Schritt 1): „Lass die beiden Buttons abwechselnd pulsieren, bis einer geklickt wird.“
- **App:** Solange bei „1. Für wen?“ nichts gewählt ist, pulsieren beide Knöpfe golden im Wechsel (2 s, um 1 s versetzt). Nach der Wahl hört es auf.
  Ruhemodus hält es an; „Bewegung aus“/„Bewegung reduzieren“ → kein Pulsieren, nur goldener Rand.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert; im abgeschirmten Browser geprüft. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.130.0.
## Ohne neue App-Version – 2026-12-22 – 🧯 Tägliche Sicherungskopie bei Backblaze B2 vorbereitet (KC-CORE-NOTFALL-B2, KICC-F-099) · Werkzeug

Hansi 22.12.2026: „Kannst du das bauen mit B2?“
- Neuer Ablauf „Notfall – B2-Kopie“: täglich die neueste geprüfte, verschlüsselte Sicherung mit 30 Tagen Löschschutz, zurückgelesen und entschlüsselt.
  Aus, bis Bucket und Schlüssel hinterlegt sind (`docs/NOTFALL_DATEN_ZURUECKHOLEN.md`). Wiederherstellen in ein eigenes Schema ist eingebaut.
- Der Notfall-Tresor gibt den Zugang zusätzlich an diesen Ablauf heraus. Backup-Worker, Datenbank und App unverändert.
- Tests: `tests/notfall-b2-kopie.test.mjs`. Rückweg: Variable `KC_B2_BUCKET` löschen bzw. Ablauf entfernen.

## 4.130.0 – 2026-12-22 – 🎄 Aushilfen können auch Weihnachtsgrüße senden (KC-CLUB-WEIHNACHTSGRUSS-AUSHILFEN) · App + Server

Hansi 22.12.2026: „Lass Aushilfen auch Weihnachtsgrüße schicken.“
- **Server:** alle Weihnachtsgruß-Aktionen (senden, einplanen, löschen, Liste, Danke) für Mitglieder und Aushilfen; Gäste weiter nicht.
  Unverändert: ein Gruß „an alle“ geht nicht AN Aushilfen (KC-CLUB-SAMMELVERSAND-OHNE-AUSHILFEN) – sie werden einzeln gewählt.
- **App:** Aushilfen sehen „Weihnachtsgrüße verschicken!“ in der Laufschrift, das Sende-Fenster und „Zurückgrüßen“.
- Tests: `tests/weihnachtsgruss.test.mjs` angepasst. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.129.0.

## 4.129.0 – 2026-12-22 – 🎄 Weihnachtspost auch für Aushilfen: bekommen, ansehen, Danke sagen (KC-CLUB-WEIHNACHTSGRUSS-AUSHILFEN) · App + Server

Hansi 22.12.2026 (geplanter Gruß an alle = 14 Empfänger, die 2 Aushilfen fehlen): „Kannst du die beiden Aushilfen noch dazu packen?“ Fund dabei:
Aushilfen konnten Weihnachtspost bisher gar nicht öffnen (alles „nur für Mitglieder“) – eine einzeln adressierte Karte hätte eine Mitteilung
geschickt, die in eine Fehlermeldung führt.
- **Server:** Aushilfen dürfen `wg_liste`, `wg_gesehen`, `wg_danke`; das Start-Paket liefert ihnen ihre Weihnachtspost. Senden, Einplanen und Löschen
  bleiben Mitgliedern vorbehalten; „an alle“ geht weiter nicht an Aushilfen (KC-CLUB-SAMMELVERSAND-OHNE-AUSHILFEN) – nur einzeln gewählt.
- **App:** Aushilfen landen bei „Weihnachtsgrüße“ direkt in „📬 Meine Weihnachtspost“; kein „Gruß senden“/„Zurückgrüßen“.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.128.0.

## 4.128.0 – 2026-12-22 – 🎄 Weihnachtsgruß zeitgesteuert: heute vorbereiten, später von selbst verschicken (KC-CLUB-WEIHNACHTSGRUSS-GEPLANT) · App + Server + Datenbank

Hansi 22.12.2026: „Ist es möglich, die Weihnachtskarten zeitgesteuert zu versenden? Dann kann ich heute vorbereiten und morgen versenden“ → „Ja bauen und einspielen“.
- **App:** Bei Karten an Clubmitglieder neuer Schritt „7. Wann senden?“ – „📨 Sofort“ oder „🕒 Später“ mit Tag und Uhrzeit (Vorschlag: morgen 8 Uhr, möglich
  bis 01.01.). Knopf heißt dann „🕒 Gruß einplanen“. Unter „📬 Meine Weihnachtspost“ steht die Liste „🕒 Geplant“ mit „🗑️ Löschen“.
  Karten nach außen (Teilen) lassen sich nicht einplanen – das Teilen-Menü braucht einen Tipp.
- **Server:** `wg_senden` nimmt `wann`; die Karte wird sofort gespeichert, der Empfänger sieht sie aber erst ab dem Zeitpunkt (Start, Liste, gesehen, Danke).
  Der Minuten-Zeitplan (`geplant_faellig` → `wgGeplantLauf`) verschickt die Mitteilung zur Zeit. „Ein Gruß an alle je Tag“ zählt für den Sendetag.
  Neu `wg_geplant_loeschen` (nur eigene, noch nicht verschickte Karten).
- **Datenbank:** Spalten `sichtbar_ab`, `push_offen` (Migration `20261222_kc_club_weihnachtsgruss_geplant.sql`); die Bedingung des Zeitplans
  „kc-club-geplant-minute“ wurde um geplante Weihnachtsgrüße ergänzt (nur angehängt). Rückweg steht in der Migration.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert; Sichtprüfung im abgeschirmten Browser. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.127.0.

## Ohne neue App-Version – 2026-12-22 – 🔒 Einspielen nur, wenn außer dem Admin niemand in der App ist (KC-EINSPIELEN-NUR-ADMIN) · Server + Werkzeug

Hansi 22.12.2026: „Beim Einspielen von Updates darf keiner drin sein außer ich als Admin.“
- Die Sperre vor
  dem Einspielen wartet jetzt, solange außer dem Admin jemand in der App ist (vorher: mehr als 2). Server `einspielen_ruhe` liefert dazu `ohneAdmin`,
  `tools/einspielen-ruhe.sh` richtet sich danach (alter Server: übergangsweise alte Grenze). Weiter alle 5 Min. prüfen, höchstens 60 Min., dann roter
  Ablauf; `[Notfall]` wartet nicht. AGENTS.md und `tests/einspielen-sperre.test.mjs` angepasst. Für Mitglieder ändert sich nichts.
  Keine neue App-Version: die Apps starten nicht neu. Rückweg: Grenze in `tools/einspielen-ruhe.sh` zurückstellen.

## 4.127.0 – 2026-12-22 – 🎄 Weihnachtsgruß: vorgefertigter Spruch steht im Textfeld und lässt sich ändern (KC-CLUB-WEIHNACHTSGRUSS-SPRUCH-AENDERN) · nur App

Hansi 22.12.2026: „Baue noch um, dass man den vorgefertigten Text ins Textfeld übernehmen kann zum Abändern, dann muss man nicht alles neu schreiben.“
- **App:** Ein angetippter Spruch wird sofort ins Textfeld „Dein Gruß“ übernommen (3 Zeilen) und kann dort geändert werden; die Anzeige springt zum
  Textfeld, Unterschrift und Empfänger stehen direkt darunter. Ganz selbst schreiben geht weiter. Die Vorschau zeigt immer den Text aus dem Feld.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert; Sichtprüfung im abgeschirmten Browser. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.126.0.


## 4.126.0 – 2026-12-22 – 🎄 Weihnachtsgruß: Schritt für Schritt, spätere Schritte ausgegraut; Teilen-Hinweis verständlicher (KC-CLUB-WEIHNACHTSGRUSS-SCHRITTE) · nur App

Hansi 22.12.2026: „Der Text ist missverständlich: ‚in der anderen App die Nachricht gleich fertig senden‘ – das versteht keiner. Und Step by step die
Schritte freigeben, alles, was gerade nicht gebraucht wird, ausgegraut. Und wenn Karte oben gewählt, sofort zum nächsten Schritt springen.“
- **App:** Das Fenster „Weihnachtsgruß senden“ führt jetzt durch: 1. Für wen? → 2. Karte → 3. Überschrift → 4. Gruß → 5. Unterschrift, 6. An wen? bzw.
  Weitergeben, Vorschau und Senden. Nichts ist vorbelegt; spätere Schritte sind grau und nicht antippbar. Jede Auswahl gibt den nächsten Schritt frei
  und rollt dorthin (bei „Bewegung aus“ ohne Gleiten). Frühere Schritte bleiben änderbar. Eigener Gruß getippt → Schritt 5 wird frei.
  „Zurückgrüßen“ startet direkt mit „Clubmitglied“ und dem Empfänger.
- **Teilen-Fenster:** nummerierte Anleitung in einfachen Worten (Jetzt teilen → z. B. WhatsApp und Empfänger → abschicken → erst danach zurück, Club-App
  bis dahin nicht schließen), E-Mail-Tipp darunter.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert; Sichtprüfung im abgeschirmten Browser (Freigabe je Schritt, Springen, Teilen-Fenster).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.125.0.

## 4.125.0 – 2026-12-22 – 🎄 Weihnachtskarte teilen: vorher Fenster mit den Regeln und dem sicheren Weg (KC-CLUB-WEIHNACHTSGRUSS-TEILEN-SICHER) · nur App

Hansi 22.12.2026: Nach dem Teilen an Outlook blieb dort ein kaputter Entwurf hängen (bei jedem „Neue E-Mail“ Fehlermeldung, erst Konto entfernen half).
„Das darf auf keinen Fall bei den Mitgliedern passieren … kannst du das noch absichern.“ Später ging Outlook direkt – die genaue Ursache ist nicht
belegt; vermutet: Club-App geschlossen, während der Entwurf in Outlook noch offen war. Die App kann im Teilen-Menü keine App sperren.
- **App:** „📤 Karte teilen“ zeichnet erst die Karte und zeigt dann immer „🎄 Deine Karte ist fertig“ mit den Regeln (Nachricht gleich fertig senden,
  Club-App so lange offen lassen, E-Mail am sichersten über „Als Bild speichern“) und den Knöpfen „📤 Jetzt teilen“ / „⬇️ Als Bild speichern“ / Abbrechen.
  Nebeneffekt: Das Teilen startet immer mit einem frischen Tipp.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.124.0.

## 4.124.0 – 2026-12-22 – 🎄 Weihnachtskarte nach außen: zusätzlich „⬇️ Als Bild speichern“ (KC-CLUB-WEIHNACHTSGRUSS-EXTERN) · nur App

Fund Hansi 22.12.2026 (Bildschirmfoto): Teilen an Outlook für Android → Anlage hängt dran, aber Outlook meldet „Der Entwurf ist nicht mehr vorhanden“
und ist nicht erreichbar; per WhatsApp hat es geklappt. Die Meldung kommt aus Outlook – die App kann das nicht beheben, bietet aber einen sicheren Weg.
- **App:** Bei „🌍 Jemand außerhalb“ gibt es zusätzlich „⬇️ Als Bild speichern“ mit Hinweis: Karte speichern und in der E-Mail wie ein Foto anhängen.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.123.0.

## 4.123.0 – 2026-12-22 – 🎄 Weihnachtsgruß: Unterschrift frei wählbar, z. B. „Hansi und Birgit“ (KC-CLUB-WEIHNACHTSGRUSS-ABSENDER) · App + Server + Datenbank

Hansi 22.12.2026: „Mach auch, dass man den Absender frei gestalten kann, z. B. Hansi und Birgit usw.“
- **App:** Neues Feld „Unterschrift (Absender)“ im Fenster „Weihnachtsgruß senden“ (höchstens 40 Zeichen, vorbelegt mit dem Vornamen, das Gerät merkt
  sich die letzte Unterschrift). Gilt für Karten an Mitglieder und für geteilte Karten nach außen. Vorschau zeigt sie sofort.
- **Server/Datenbank:** neue Spalte `absender` (Migration `20261222_kc_club_weihnachtsgruss_absender.sql`); `wg_senden` speichert sie, `wg_liste` liefert sie.
  Wer wirklich gesendet hat, bleibt sichtbar: Liste, Mitteilung und „Du hast Weihnachtspost von …“ nennen weiter den echten Vornamen – die Unterschrift
  steht nur auf der Karte.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.122.0; Spalte kann bleiben.

## 4.122.0 – 2026-12-22 – 🎄 Weihnachtskarte auch an Menschen außerhalb des Clubs: als Bild teilen (KC-CLUB-WEIHNACHTSGRUSS-EXTERN) · nur App

Hansi 22.12.2026: „Prüfe, ob man eine Weihnachtskarte auch per Mail an Externe senden kann, die nicht zum Club gehören. Erst auswählen Clubmitglied oder
extern … oder auch per WhatsApp senden oder alles über Teilen lösen“ → Vorschlag Teilen → „Nur Vorname Absender, bauen“.
- **App:** Im Fenster „Weihnachtsgruß senden“ zuerst „👥 Clubmitglied“ oder „🌍 Jemand außerhalb“. Außerhalb: Karte, Überschrift und Gruß wie gewohnt,
  dann „📤 Karte teilen“ – die App zeichnet die Karte als Bild (mit Gruß und Vorname) und öffnet das Teilen-Menü (WhatsApp, E-Mail …). Ohne Teilen-Menü
  (PC) wird das Bild heruntergeladen. Verlangt das Handy einen frischen Tipp, kommt „Deine Karte ist fertig – Jetzt teilen“.
- **Server:** nicht beteiligt – keine fremden Adressen, nichts gespeichert, keine Mails vom Club.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert; Sichtprüfung der erzeugten Bilder (Baum, Nur Wünsche, Kerzen). Update-Hinweis: „Kleine
  Systemanpassung“. Rückweg: App 4.121.0.

## 4.121.0 – 2026-12-22 – 🎄 Weihnachtsgrüße: Fehler beim Öffnen aus der Laufschrift behoben (KC-CLUB-WEIHNACHTSGRUSS) · nur App

Fund Hansi 22.12.2026 (Bildschirmfoto, rote Meldung „Da hat in der App etwas nicht geklappt“): „Weihnachtsgrüße verschicken!“ aus der Laufschrift geöffnet
→ Fehlerprotokoll `Cannot read properties of null (reading 'filter')` in `wgEmpf`. Ursache: die Mitgliederliste war beim direkten Öffnen noch nicht geladen.
- **App:** `wgStart` holt die Mitgliederliste vorher (wie andere Fenster); `wgEmpf` übersteht eine fehlende Liste.
- Tests: `tests/weihnachtsgruss.test.mjs` erweitert. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.120.0.

## 4.120.0 – 2026-12-22 – 📅 Termine-Kachel: Zahl gelb ab 4 Tagen, rot ab 2 Tagen vor einem Club-Termin (KC-CLUB-TERMINE-BALD) · App + Server

Hansi 22.12.2026: „Es soll pulsieren, wenn ein Termin ansteht, egal ob Zusage oder nicht. 34 Tage vorher gelb, 2 Tag vorher rot, um nochmals gezielt daran
erinnert zu werden“ → Rückfrage (34 oder 3–4 Tage?) → „4 Tage gelb, 2 Tage rot, so bauen“.
- **Server:** Start-Antwort hat neu `termineBald` – geplante Sitzungen und Veranstaltungen der nächsten 5 Tage mit meiner Antwort (1 kleine Abfrage,
  die zweite nur bei Treffern; Fehler → leere Liste).
- **App:** Club-Termine ab 4 Kalendertagen vorher zählen auf der Termine-Kachel mit, egal ob zugesagt – Zahl **gelb**; ab 2 Tagen vorher (und am Tag selbst)
  **rot** und schneller pulsierend. Wer „❌ Kann nicht“ angetippt hat, wird für diesen Termin nicht erinnert. Sitzungen ohne Antwort zählen wie bisher
  (nicht doppelt). Offene Terminfindungen und Terminanfragen zählen weiter mit. Einfache Ansicht: weiter ohne Zahlen. Ruhemodus, „Effekte aus“ und
  „Bewegung reduzieren“ halten das Pulsieren an (4.115.0).
- Tests: neu `tests/termine-bald.test.mjs`. Sichtprüfung im abgeschirmten Browser (gelb in 3 Tagen, rot morgen). Update-Hinweis: „Kleine Systemanpassung“.
  Rückweg: App 4.119.0 (der Server-Eintrag stört alte Apps nicht).

## 4.119.0 – 2026-12-22 – 🎄 Laufschrift: „Weihnachtsgrüße verschicken! Hier klicken“ (KC-CLUB-WEIHNACHTSGRUSS) · nur App

Hansi 22.12.2026: „In der Laufschrift soll erscheinen: Weihnachtsgrüße verschicken! Hier klicken. Und dann direkt dahin führen – sonst weiß keiner, dass es möglich ist.“
- Vom 15.12. bis 01.01. für alle Mitglieder: goldene Meldung **„🎄 Weihnachtsgrüße verschicken!“** – „Hier klicken – Karte aussuchen und an alle, Gruppen oder Einzelne
  senden“; ein Tipp öffnet direkt „🎄 Weihnachtsgruß senden“.
- Weihnachtspost und diese Meldung laufen auch bei ausgeschalteter Info-Leiste (wie Advent und Geburtstage).

## 4.118.0 – 2026-12-22 – 🎄 Weihnachtsgrüße: 14 neue Kartenbilder von Hansi (KC-CLUB-WEIHNACHTSGRUSS) · nur App

Hansi 22.12.2026: „Hier die Bilder für die Weihnachtsgrüße“ (mit ChatGPT erstellt, gehören dem Club).
- **Neue Karten:** Winterhaus, Kerzen am Fenster, Rotkehlchen, Laterne (Hansi: „noch 4 gefühlvolle“), Am Kamin, Weihnachtskugeln, Fachwerkdorf, Marktplatz im Schnee, Winterwald, Festtafel, Gänsebraten, Weihnachtsbäckerei, Aquarell-Tanne, Silvester –
  dazu weiter Leuchtender Baum, Kerzenschein und „Nur Wünsche“. Bilder 960×720 (WebP, je 80–155 KB), für die Auswahl kleine Vorschaubilder (280×210, je ~10 KB).
- Die gezeichneten Vorlagen Kugeln, Sternennacht und Bunter Tannenbaum sind durch Hansis Bilder ersetzt; schon gesendete Grüße zeigen das passende neue Bild.
- **Beim Start** (Hansi: „Du hast Weihnachtspost von x oder von mehreren Mitgliedern. Jetzt ansehen?“): erst die Frage „🎄📬 Du hast Weihnachtspost von Anna!“ (zwei Namen: „von Anna und Bernd“, mehr: „von 3 Mitgliedern“) mit **📬 Jetzt ansehen** / **Später**.
- Auswahl- und Postansicht: gleich breite Spalten.

## 4.117.0 – 2026-12-22 – 🎄 Weihnachtsgrüße senden: Karte oder Gruß an alle, Einzelne oder Gruppen (KC-CLUB-WEIHNACHTSGRUSS) · App + Server · DB-Migration `20261222_kc_club_weihnachtsgruss.sql` (schon eingespielt)

Wunsch Hansi 22.12.2026: „Weihnachtskarte bzw. Gruß versenden. Jedes Mitglied kann Weihnachtskarte oder nur Wünsche versenden. Auswahl von Kartenvorlagen, Spruch
auswählen, Empfänger auswählen – alle, nur bestimmte, nur Gruppen – und das in die Laufschrift aufnehmen.“ – „Jeder darf an alle senden, Laufschrift einzelne Grüße
auch, aber nur für den einzelnen Empfänger, Zeitraum 15.12. bis 01.01., ein Gruß an alle pro Tag ist OK, Sprüche OK, eine gute Kartenauswahl.“
- **Kachel „🎄 Weihnachtsgrüße“** (nur 15.12.–01.01., nur Mitglieder): 1. Karte wählen (Leuchtender Baum, Weihnachtskugeln, Kerzenschein, Sternennacht, Bunter
  Tannenbaum – alle vom Club, gezeichnet bzw. Hansis Baumbild – oder „Nur Wünsche“), 2. Überschrift, 3. Gruß (je 7–8 herzlich · lustig · kurz) oder selbst schreiben,
  4. Empfänger: 👥 Alle, Gruppen aus den Nachrichten, Einzelne (kombinierbar, doppelte nur einmal), Vorschau, 🎄 Senden.
- **Empfang:** Push „🎄 Weihnachtspost von …“, beim Start „📬 Meine Weihnachtspost“ (wartet hinter Baum und Weihnachtskarte), Karte groß, **🙏 Danke sagen**
  (Push an den Absender), **🎄 Zurückgrüßen** (Empfänger vorausgewählt). Gesendete Grüße mit Danke-Liste.
- **Laufschrift:** „🎄 Anna wünscht dir frohe Weihnachten“ – nur beim Empfänger (an alle, über eine Gruppe oder einzeln), höchstens 4, neue zuerst.
- **Grenzen:** ein Gruß „an alle“ je Mitglied und Tag (deutsche Zeit), höchstens 300 Empfänger je Gruß, 30 Grüße je Stunde. Nur Push, keine Mail.
- **Datenschutz:** Tabelle `kc_club_weihnachtsgruss` nur für den Server (RLS, keine Rechte für anon/authenticated), gespiegelt und gesichert; Protokoll nur Zahl
  der Empfänger, keine Namen, kein Text.
- Tests: `tests/weihnachtsgruss.test.mjs` (neu, in tests.yml).

## 4.116.0 – 2026-12-22 – 🎪 Veranstaltungen mit Zu- und Absage; Nachbesprechung ist kein Clubtreffen mehr (KC-CLUB-VERANSTALTUNG-ZUSAGE) · App + Server + Datenbank

Hansi 22.12.2026: „Nachbesprechung ist ein Stadtmarketing-Termin für alle Marktbeschicker. Clubtreffen ist ein interner Termin nur für Clubmitglieder.“ –
Vorschlag (Veranstaltung mit Schalter „Zu- und Absage erfragen“) → „Ja, so bauen und einspielen“. Dazu: „Beachte, wer in den Nachrichten schon ‚ich kann
nicht‘ geschrieben hat, so wie Karla – kann unter Veranstaltungen schon als Absage eingestellt sein.“
- **Datenbank:** Migration `20261222_kc_club_veranstaltung_zusage.sql` – Spalte `kc_club_treffen.zusage_erfragen` (Standard aus, RLS an). Vorab eingespielt;
  der Neon-Spiegel ergänzt die Spalte selbst (KC-SPIEGEL-AUTO).
- **Termin anlegen/ändern:** bei „🎪 Veranstaltung“ neuer Schalter „✅ Zu- und Absage erfragen“. Dann ✅ Ich komme · ❓ Vielleicht · ❌ Kann nicht wie bei
  Sitzungen (Karte, Terminkachel, Teilnehmerliste zum Drucken); Mitfahren geht bei Veranstaltungen weiter ohne Zusage. Einladung: „Bitte in der App zu- oder
  absagen“, nicht „Köcheclub-Treffen“. Bestehende Veranstaltungen bleiben ohne Zu-/Absage.
- Sitzungs-Logik unverändert (nächstes Clubtreffen, Erinnerung/Nachfrage, Protokoll-Vorschlag nur `art = 'treffen'`).
- **Daten:** „Nachbesprechung Weihnachtsmarkt (Stadtmarketing Werne)“, 20.01.2027 – von Sitzung auf Veranstaltung mit Zu-/Absage umgestellt (keine Antworten
  gingen verloren, es waren keine gespeichert). Karlas Absage nach Hansis Angabe eingetragen (Protokoll `treffen_antwort_vertretung`). Nachrichteninhalte wurden
  dafür nicht gelesen (Regel 19). Nächstes Clubtreffen ist damit wieder die Sitzung am 26.02.2027.
- Tests: neu `tests/veranstaltung-zusage.test.mjs`. Sichtprüfung im abgeschirmten Browser (Terminliste, Termin-Karte mit Knöpfen, Namen, Mitfahren).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.115.0 (Spalte kann bleiben).

## 4.115.0 – 2026-12-22 – 📅 Startseite: Zahl auf der Termine-Kachel pulsiert, Club-Termine in der rechten Kachel (KC-CLUB-TERMINE-ZAHL-PULS, KC-CLUB-COUNTDOWN-CLUBTERMINE) · App + Server

Hansi 22.12.2026: „Wenn in der Terminkachel eine Zahl drinsteht, dann soll die Zahl pulsieren. Und in der rechten Terminkachel sollen die Januar-Termine wie
Essen gehen, Nachbesprechung usw. auch angezeigt werden.“
- **Termine-Kachel:** die Zahl (offene Terminfindungen/-anfragen) pulsiert wie bei neuen Pinnwand-Zetteln; in Ruhe steht sie still, ohne Effekte bzw. bei
  „Bewegung reduzieren“ gar nicht.
- **Rechte kleine Kachel (Countdown):** neuer Eintrag „📅 Club-Termine der nächsten Wochen“ – die nächsten Club-Termine (Sitzungen und Veranstaltungen,
  45 Tage voraus, höchstens 4) laufen mit, z. B. „🎪 Essen in Panhoffs Tenne · 25 Tage“; antippen öffnet den Termin. Abschaltbar unter ⚙️ wie die anderen.
  Das nächste Treffen steht weiter vorn und heißt nur „Clubtreffen“, wenn es eins ist – sonst sein Titel („📅 Nachbesprechung Weihn… · 29 Tage“).
  Weihnachtsmarkt bleibt eigener Eintrag (eine „Nachbesprechung Weihnachtsmarkt“ wird nicht aussortiert).
- **Server:** Abruf „countdowns“ liefert zusätzlich `termine` (nur Titel, Beginn, Art, ganztägig). Ältere App/Server: ohne Termine wie bisher.
  Ein alter Gerätestand ohne Termine wird nach dem Update einmal frisch geholt.
- Tests: neu `tests/countdown-clubtermine.test.mjs`. Sichtprüfung im abgeschirmten Browser (Kachelwechsel, pulsierende Zahl).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.114.0.

## 4.114.0 – 2026-12-22 – 📅 Club-Küche Nr. 1: Nachbesprechung Weihnachtsmarkt mit dem Stadtmarketing am 20.01.2027 (KC-CLUB-MAGAZIN-NACHBESPRECHUNG-STADTMARKETING) · nur App

Hansi 22.12.2026 (Einladung des Stadtmarketings: „20. Januar um 10:00 Uhr im Stadthaus Werne (Foyer) … gemeinsame Nachbesprechung“): „Unter Termine einen
Eintrag in das Clubmagazin machen, Nachbesprechung Weihnachtsmarkt Stadtmarketing Werne. Den Termin auch in den Clubkalender für alle eintragen und Umfrage
machen, wer ist dabei mit ja, nein, vielleicht und Mitfahrgelegenheit.“
- **Club-Kalender** (Daten, keine App-Änderung): Termin „Nachbesprechung Weihnachtsmarkt (Stadtmarketing Werne)“, Mi., 20.01.2027, 10:00 Uhr, Stadthaus Werne (Foyer),
  als Termin mit Zu-/Absage (✅ Ich komme · ❓ Vielleicht · ❌ Kann nicht) und Mitfahrgelegenheit, in der Laufschrift. Direkt eingetragen (Protokoll
  `treffen_angelegt`), dadurch ohne Push-/Mail-Einladung beim Anlegen; Erinnerung und Nachfrage laufen wie bei jedem Termin.
- **Heft Nr. 1, Termine:** der Termin kommt aus dem Kalender unter „Im Kalender“, mit Hinweis „Einladung des Stadtmarketings Werne. Bitte in der Club-App zu-
  oder absagen – dort gibt es auch Mitfahrgelegenheiten.“ Der alte Eintrag „Nachbesprechung Weihnachtsmarkt – entfällt“ ist entfernt.
- Tests: `tests/magazin-termine.test.mjs` angepasst. Sichtprüfung im abgeschirmten Browser (Heft 52 Seiten, Termine-Seite mit nachgestelltem Kalender).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.113.0 (Kalendertermin bleibt).

## 4.113.0 – 2026-12-22 – 🎵 Geburtstagslied nicht mehr jeden Tag (KC-CLUB-GBV-LIED-EINMAL) · 📷 Echtes Blumenfoto im Club-Garten (KC-CLUB-GARTEN-FOTO-ALLE) · nur App · keine DB-Migration

Wunsch Hansi 22.12.2026: Das Geburtstagslied kam noch Tage nach dem Geburtstag jeden Morgen.
- **Ursache:** Der Geburtstags-Vogel fliegt am Geburtstag und bis zu 5 Tage danach (KC-CLUB-GBV-NUR-KIND, 4.29.0) – und spielte das Lied jedes Mal mit.
- **Jetzt:** Das Lied spielt am Geburtstag selbst. Danach nur, wenn es auf diesem Gerät noch nicht lief – dann einmal nachträglich.
- **Unverändert:** Vogel, Karte und Geschenk kommen weiter bis 5 Tage danach (dann ohne Musik); das Ständchen am Geburtstag und die Vorschau bleiben.
- Gemerkt wird je Gerät: Wer die App auf Handy und Tablet nutzt, kann das Lied nachträglich auf jedem Gerät einmal hören.
- Hilfe-Texte und Einstellungs-Text angepasst.

### Im Bündel 4.113.0: 📷 Echtes Blumenfoto im Club-Garten (KC-CLUB-GARTEN-FOTO-ALLE)

Wunsch Hansi 22.12.2026: Auch bei den Geburtstagsblumen der anderen das Foto der echten Blume ansehen können.
- Knopf **„📷 Echtes Foto“** im Club-Garten an jeder Geburtstagsblume und jedem Ableger: beim Aufklappen im Beet, unter „🔎 Wer hat …“ und in „👤 Garten von …“.
- Gleiches Fenster und gleiche Fotos wie im eigenen Garten (Fotograf und Lizenz stehen darunter); geladen wird erst beim Antippen, keine Datenbank-Abfrage.

**Tests:** `tests/gbv-karte.test.mjs`, `tests/blumen-fotos.test.mjs` erweitert. Rückweg: App 4.112.0.

## 4.112.0 – 2026-12-21 – 🧩 Club-Küche: Rätsel im Druck immer leer, „Rätsel von vorn“ (KC-CLUB-MAGAZIN-RAETSEL-LEER)

Hansi 21.12.2026: „Im Heft werden die 10 Fehler angezeigt. Das darf bei den Mitgliedern nicht passieren und auch das Kreuzworträtsel darf nicht gelöst sein.“
- Der Rätsel-Stand (gefundene Fehler, „Auflösen“, Buchstaben) gilt nur auf dem eigenen Gerät – Mitglieder sehen die Rätsel ungelöst.
- **Fehler behoben:** „🖨️ A4 drucken“ (auch PDF / in der Club-App senden) übernahm den Stand des Geräts. Jetzt immer leer (wie schon Heft A5 und Teilen).
- **Neu:** Knopf „↺ Rätsel von vorn“ (nur wenn auf dem Gerät schon etwas gelöst ist) leert die Rätsel der Ausgabe nach Rückfrage.
- Test: `tests/magazin-raetsel.test.mjs` erweitert.

## 4.111.0 – 2026-12-21 – 📰 Club-Küche Nr. 1: Textänderungen (KC-CLUB-MAGAZIN-TERMIN-ZUSATZ · KC-CLUB-MAGAZIN-PORTRAET-WER · KC-CLUB-MAGAZIN-OHNE-HELFENDE)

Hansi 21.12.2026, gesammelte Textänderungen für Ausgabe 1:
- Vorwort: „Grünkohl und Sauerkraut aus dem Kessel, Eierpunsch, Glühwein, Feuerzangenbowle – …“
- „Diese **Nachlese** ist unser Dankeschön …“
- „Nur acht dokumentierte Reklamationen … – und das waren hauptsächlich Temperaturprobleme bei den Getränken – …“
- **Termine:** unter „Essen in Panhoffs Tenne, Stockum“ (16.01.) die Zeile „Wer Mitfahrgelegenheiten anbietet, kann in der Club-App eingesehen werden.“
  Neu: `termine_zusatz` je Ausgabe (Tag + Teil des Titels); der Termin selbst kommt weiter aus dem Kalender.
- **Porträt:** Unterzeile „Wer kocht da eigentlich? In dieser Ausgabe: Hansi“ (Name aus dem Porträt der Ausgabe); „Küchenchef aus dem Krankenhaus Werne“.
- **Rückblick:** offene Angabe „Helfende ✍️ __“ entfernt.
- Tests: `tests/magazin-aufbau.test.mjs`, `tests/magazin-nr1.test.mjs` erweitert.

## 4.110.0 – 2026-12-21 – ⏳ Abstimmung zu einem Zeitpunkt freischalten (KC-CLUB-ABSTIMMUNG-ZEITPUNKT) · App + Server + Datenbank

Hansi 21.12.2026: „Bau das ein: eine Abstimmung zu einem Zeitpunkt freischalten.“
- **Neues Feld „Freischalten ab (freiwillig)“** beim Anlegen einer Abstimmung (Datum + Uhrzeit, vorbelegt 00:01). Leer = sofort wie bisher.
  Vorerst nur bei einzelnen Abstimmungen, nicht bei „Mehrere Fragen“.
- **Status „geplant“:** bis zum Zeitpunkt sehen die Abstimmung nur, wer sie angelegt hat, und die Clubleitung – im neuen Abschnitt **„⏳ Geplante Abstimmungen“**
  („⏳ ab Do., 24.12., 00:01 Uhr“). Startseite, Zähler, Erinnerungen, Kalender und Türchen 24 zeigen sie erst danach. Abstimmen geht erst danach.
- **Freischalten** im Minuten-Lauf des Club-Servers (geplant_faellig); Push/Mail (falls „Teilnehmer benachrichtigen“) erst beim Freischalten.
  Knopf **„▶️ Jetzt freischalten“** für Ersteller und Clubleitung. Frist muss nach dem Freischalten liegen; höchstens ein Jahr im Voraus.
- **Datenbank:** Migration `20261221_kc_club_abstimmung_zeitpunkt.sql` (Spalten `sichtbar_ab`, `freigabe_push`, Status „geplant“ nur für Abstimmungen mit Zeitpunkt,
  Bedingung im Zeitplan `kc-club-geplant-minute`) – Probelauf mit DB-Test 122 grün, am 21.12. vorab eingespielt.
- Tests: `tests/abstimmung-zeitpunkt.test.mjs`, Browser-Test `tools/abstimmung-zeitpunkt/az-browser.mjs`, `tools/db-test/122_abstimmung_zeitpunkt_test.sql`.

## 4.109.0 – 2026-12-21 – 🏛️ Club-Küche Nr. 1: Titelfoto Altes Rathaus – farbig in der App, als Bleistiftzeichnung im Heft (KC-CLUB-MAGAZIN-TITELFOTO-1) · nur App

Hansi 21.12.2026: „Als Titelfoto könnte das Hintergrundbild von der TV-Präsentation, das Rathaus, sein. Mit kleiner Unterschrift. Altes Rathaus und
St. Christophorus, KI-generiert.“ – „So wie es ist, braucht es viel Tinte“ → drei Entwürfe → „C mit noch glätten und optimieren und in der App mit Originalfoto“.
- **Bild:** Hintergrund der Weihnachtsmarkt-TV-Präsentation (`rathaus-werne-weihnachtsmarkt-v2.jpg`), Ausschnitt mit Rathaus und Kirchturm, 1000 × 800.
- **App:** farbiges Original (`magazin/titel/nr01-rathaus-werne.webp`). **Heft/PDF/Druck:** Bleistiftzeichnung mit goldenen Lichtern
  (`…-zeichnung.webp`, Linien per Kantenfilter, Pflaster ausgedünnt, ohne Lichthöfe) – ca. 23 % Tinte statt ca. 70 %.
- Bildzeile klein: „Altes Rathaus und St. Christophorus – KI-generiert“. Neues Feld `titelbildDruck` je Ausgabe (ohne: wie bisher ein Bild für beides).
- Fehler an der Quelle behoben: `.bl-inhalt img { display: block }` war stärker als `.mag-nur-druck` – Druckbilder erschienen sonst auch in der App.
- Tests: neu `tests/magazin-titelfoto-1.test.mjs`. Sichtprüfung im abgeschirmten Browser (Heft 52 Seiten, App-Titel).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.108.0.

## 4.108.0 – 2026-12-21 – 🖨️ Club-Küche-Umschlag: dezente Klammermarken, gleicher Doppelrahmen vorne und hinten und Archiv-Bildzeile (KC-CLUB-HEFT-KLAMMER-DEZENT, KC-CLUB-HEFT-TITELRAHMEN) · nur App

Hansi 21.12.2026 (Foto vom gedruckten Umschlag): „Mache hinten die beiden Wörter Klammer weg. Und die angedeutete Klammer in leichtem Grau.
Auf der Titelseite ist nicht konsequent der Doppelrahmen drauf.“
- **Klammermarken** auf dem äußeren Druckbogen: ohne das Wort „Klammer“, hellgrau (`#bdb5af`) statt weinrot. Lage unverändert (¼ und ¾ der Höhe, 12 mm).
- **Titelseite im Heft:** Doppelrahmen jetzt genau wie auf der Rückseite (14/19 px statt 10/14 px vom Rand). Der äußere Strich lag mit 10 px (≈ 2,6 mm)
  im Randbereich, den viele Drucker nicht bedrucken – darum war er auf Papier nur stellenweise da. Innenabstand entsprechend etwas größer.
- **Platzhalter „Titelfoto – wählt die Redaktion“** erscheint nur noch in der App, nie im Heft/PDF.
- **Aus dem Archiv** (Hansi: „von links stimmt; schreibe beim zweiten Foto noch dazu, dass Dieter Zander nun auch auf dem Bild ist. Klaus Zander fotografiert
  wahrscheinlich gerade“): Bildzeile des zweiten Fotos ergänzt, Text: „Auf dem ersten Foto fehlen Klaus und Dieter Zander – auf dem zweiten ist Dieter dabei.“
- Hilfetexte (Hilfe „Club-Küche“, Frage „Wo kommen die Klammern hin?“, Anleitung „So wird es ein Heft“) sprechen jetzt von „hellgrauen Klammermarken“.
- Tests: `tests/heft-umschlag.test.mjs` ergänzt, `tests/magazin-heft.test.mjs` und `tests/hilfe-4820.test.mjs` angepasst. Sichtprüfung im abgeschirmten Browser (Heft 52 Seiten, Umschlag-PDF).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.107.0.

## 4.107.0 – 2026-12-21 – 📸 Club-Küche Nr. 1: Fotos von 1991 im Porträt und „Aus dem Archiv“ (KC-CLUB-MAGAZIN-FOTOS-1991) · nur App

Hansi 21.12.2026: „Such raus und bau ein. Das einzelne bei ‚Wer kocht da‘. Die anderen unter Archiv. Hochzeit von Hansi und Birgit. 1991 im August.
Die Mitglieder vom Köcheclub.“ Aus den geschickten, aufbereiteten Fotos je Motiv das klarste ausgewählt:
- **Mitglied im Porträt:** Foto „Hansi in jungen Jahren – mit Kochjacke und hoher Mütze“ (`magazin/portraet/nr01-hansi-jung.webp`), statt „Foto folgt“.
- **Aus dem Archiv** (neu in Nr. 1): „Vor 35 Jahren – Hochzeit von Hansi und Birgit“, August 1991, mit zwei Gruppenbildern der Clubmitglieder in Kochjacke
  (`magazin/archiv/nr01-hochzeit-hansi-birgit-1/2.webp`). Namen nach Hansi unter dem ersten Bild („Von links: Reinhilde, Marianne, Fridbert, Ralf, Walburga,
  Wilfried, Roland und Heinz †“ – echtes Kreuz für den verstorbenen Heinz), im Text: „Auf den Fotos fehlen Klaus und Dieter Zander.“ Sonst nichts dazuerfunden.
- Fotos werden ganz gezeigt (`magBildGanz`, nicht beschnitten – Gruppenbilder verloren sonst Köpfe und Füße), mit Bildzeile; Berichte können jetzt Fotos haben (`bilder`).
- Heftsatz: Rubrikenüberschrift bleibt immer beim ersten Artikel – stand „Aus dem Archiv“ sonst allein unten auf der Seite (`KC-CLUB-HEFT-THEMEN`).
- Tests: neu `tests/magazin-fotos-1991.test.mjs`, `tests/heft-themen.test.mjs` ergänzt. Sichtprüfung im abgeschirmten Browser (ganzes Heft, 52 Seiten).
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.106.0.

## 4.106.0 – 2026-12-21 – 📱 Nicht in zwei Browsern + echter Hinweis-Titel in den Wegen (KC-CLUB-BROWSER-SONST, KC-CLUB-SPUR-HINWEIS-ART) · App + Server

Hansi 21.12.2026 nach der Klärung von Mariannes Verlauf (iPhone, im Browser – mal Chrome, mal Safari über einen Link; Fehlerprotokoll „unauffällig, 1× geöffnet“):
„Ja, bau den echten Hinweis-Titel im Verlauf ein und auch Hinweisen, nicht in 2 verschiedenen Browsern öffnen.“
- **Echter Hinweis-Titel (KC-CLUB-SPUR-HINWEIS-ART):** Alle Hilfe-Hinweise standen in den Wegen als „🩺 Hilfe: die App läuft nicht rund“ – bei Marianne war es nur die
  Einladung zum Installieren. Jetzt meldet das Fenster seine Art als Kennung (`fpFenster:installieren` …, kein Text), die Wege zeigen z. B.
  „🩺 Hilfe-Hinweis: 📲 Mach die Club-App zu einer echten App“. Ältere Einträge: „🩺 Hilfe-Hinweis (Art vor 4.106.0 nicht gemerkt)“.
- **Nicht in zwei Browsern (KC-CLUB-BROWSER-SONST):** War dasselbe Gerät in den letzten 14 Tagen in einem anderen Browser (oder als App-Icon) unterwegs, kommt einmal der
  Hinweis „📱 Bitte nicht in zwei Browsern“ – mit „📲 Jetzt installieren“ (wenn nötig), „👍 Verstanden“ und „📲 Das ist ein anderes Gerät“ (dann nie wieder).
  Höchstens alle 7 Tage je anderem Browser, nie als App-Icon, nie über einem offenen Fenster. Gleichzeitig offen meldet weiter KC-CLUB-ZWEI-BROWSER.
- **Fehler im vorhandenen Zwei-Browser-Kern behoben:** gleiches Gerät wurde am genauen System samt Version erkannt – Chrome meldet auf dem iPhone „iOS 26.1“, Safari „iOS ?“,
  Chrome auf Android friert „Android 10“ ein. Mariannes zweiter Browser wurde deshalb nie erkannt. Jetzt zählt die System-Familie (iOS/Android) plus Geräteart.
  Dazu: ein iPhone mit „Desktop-Website anfordern“ (gibt sich als Mac aus) zählt als Handy, nicht als Tablet.
- Server: Fenster-Einträge 14 Tage statt 1 Std. behalten (weiter höchstens 6 je Person; alle anderen Leser filtern selbst nach Zeit), Online-Antwort zusätzlich `browserSonst`.
  Server-Version 4.106.0.
- Tests: neu `tests/browser-sonst.test.mjs`; `tests/app-vertrag.test.mjs`, `tests/zwei-browser-klar.test.mjs` angepasst. Sichtprüfung im abgeschirmten Browser.
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.105.0 / Server 4.91.0.
## 4.105.0 – 2026-12-21 – 📖 Club-Küche als Heft: „Nur Umschlag“ und „Nur Innenteil“ drucken (KC-CLUB-HEFT-UMSCHLAG-GETRENNT) · nur App

Wunsch Hansi 21.12.2026: „Bau einen Knopf nur Umschlag drucken und nur Innenteil drucken“ (Umschlag auf 200 g, innen 80 g, 30 Exemplare). Im Fenster
„📖 Als Heft drucken“ nach dem Erstellen zwei neue Knöpfe neben „Druckbögen A4 quer“:
- **📘 Nur Umschlag:** der äußere Bogen (Rückseite + Titel mit Klammermarken, innen Seite 2 und vorletzte Seite) – 2 Druckseiten, Datei `…_Druckboegen_Umschlag.pdf`.
- **📄 Nur Innenteil:** alle übrigen Bögen (Nr. 1: 11 Blatt = 22 Druckseiten), Datei `…_Druckboegen_Innenteil.pdf`; Hinweis „Sortieren“ bei mehreren Exemplaren.
- „So wird es ein Heft“ erklärt den Ablauf (dickes Papier über Einzelblatteinzug, Umschlag vorrillen). Bisherige Knöpfe unverändert.
- Tests: neu `tests/heft-umschlag.test.mjs`. Sichtprüfung im abgeschirmten Browser (Knöpfe am Handy, beide PDFs). Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.104.0.

## 4.104.0 – 2026-12-21 – ↩️ Zurück-Taste: die App fliegt nicht mehr raus (KC-CLUB-ZURUECK-AUSSTIEG) · nur App

Hansi 21.12.2026 zu Mariannes Verlauf (Besuch 1 endet im Archiv, Besuch 2 beginnt 07:12 mit „🩺 Hilfe: die App läuft nicht rund“ = mehrmals hintereinander geöffnet):
„Warum geht sie immer wieder rein? Gibt es Stellen, wo der Zurück-Pfeil das Programm zwischendurch verlässt? Prüfe das gesamte Programm und sichere dagegen ab.“
Gesamtprüfung aller Verlaufs- und Ausstiegsstellen (pushState/popstate, Fenster, Vollfenster, window.open, Links) – drei Ursachen gefunden und an der Quelle behoben:
- **Fenster, die von selbst aufgehen** (Adventskalender-Gruß, Hilfe-Hinweis, Weihnachtskarte, Einladungen …): Android/Chrome überspringt beim Zurück jeden
  Verlaufseintrag, der angelegt wurde, bevor man irgendwo hingetippt hat – samt dem Eintrag darunter. Wer nach dem Öffnen gleich „Zurück“ drückt, um den Gruß
  zu schließen, landete außerhalb der App, öffnete sie neu, wieder Gruß, wieder raus … Jetzt bekommen solche Fenster keinen Verlaufseintrag, sondern einen
  **CloseWatcher** (die Schnittstelle, mit der Android die Zurück-Taste auch ohne Antippen einmal an die Seite gibt): Zurück schließt nur das Fenster.
  Fenster, die mit einem Tipp aufgehen, behalten ihren eigenen Eintrag (3.94.0). Ohne CloseWatcher (ältere Browser) bleibt alles wie bisher.
- **Datei/Link in gesperrtem Fenster:** `extOeffnen` öffnete die Datei im selben Fenster, wenn Android das neue Fenster sperrte (passiert, wenn vorher auf den
  Server gewartet wird – z. B. Datei im 🗄️ Archiv, Video speichern, Kalender eintragen). Damit war die Club-App weg; „Zurück“ startete sie neu (neuer Besuch).
  Jetzt erscheint „↗ Jetzt öffnen“ (wie bei Chat-Anlagen) – die App bleibt stehen.
- **Film und Dienstwünsche** legten beim Zurück im popstate einen Eintrag neu an (ohne Antippen – Android übersprang ihn beim nächsten Zurück, auf der Startseite
  war die App dann ohne „Nochmal Zurück“-Hinweis weg). Beide sind jetzt Vollfenster mit eigenem Eintrag (wie Druckvorschau, 4.46.0); Zurück bei den
  Dienstwünschen prüft weiter auf Ungespeichertes und die Fertig-Pflicht.
- Archiv: Ordner-Eintrag mit Tiefe, „‹“ in der Archiv-Übersicht geht im Verlauf zurück (vorher neuer Eintrag – Handy-Zurück öffnete danach wieder das Archiv).
- Tests: `tests/fenster-verlauf.browser.mjs` (neu: Film, Dienstwünsche, Fenster ohne Antippen per CloseWatcher, gesperrtes Fenster – mit 4.103.0 sechs Funde,
  jetzt grün), `tests/fenster-verlauf.test.mjs`, `tests/film-zurueck.test.mjs`, `tests/app-vertrag.test.mjs`, `tests/eingabe-ruhe.test.mjs` angepasst.
  Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.103.0.

## 4.103.0 – 2026-12-21 – 📖 Club-Küche als Heft: Kapitelüberschrift nicht mit einer Zeile unten (KC-CLUB-HEFT-THEMEN) · nur App

Fund Hansi 21.12.2026 im Probeheft 4.102.0, Seite 21: „Ein Morgen voller Erwartungen“ stand mit nur einer Zeile unten, das Mühlenbild darunter rutschte auf
Seite 22. Die Drei-Zeilen-Regel zählte den Abstand vor dem Bild als Text. Jetzt zählt nur echte Textzeilen (`magHeftText`) – die Kapitelüberschrift geht mit
dem Bild auf die nächste Seite. Test ergänzt in `tests/heft-themen.test.mjs`. Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.102.0.

## 4.102.0 – 2026-12-21 – 📖 Club-Küche als Heft: Satz wie im Profimagazin (KC-CLUB-HEFT-THEMEN) · nur App

Wunsch Hansi 21.12.2026 nach 4.101.0: „Neues Thema muss auf der Folgeseite beginnen, wenn nur wenig Platz ist. Nicht Überschrift und 2 Sätze auf eine Seite und dann auf
Folgeseite weiter. Nur ab 1/2 Seite Platz auf der gleichen Seite anzeigen. Check nochmal das ganze Heft und bau es gut, übersichtlich, trotzdem platzsparend auf.“
Satzregeln im gemeinsamen Heftsatz (Teilen und „📖 Als Heft drucken“):
- **Themen:** Rubrik oder Artikel mit Schlagzeile (samt kleiner Marke darüber) beginnt nur dann auf der laufenden Seite, wenn es ganz darauf passt oder mindestens
  eine halbe Seite frei ist – sonst oben auf der nächsten Seite.
- **Zwischenüberschriften** stehen unten nie mit weniger als drei Zeilen darunter.
- **Kein Rest allein:** Steht von einem Thema nur ein kleiner Rest über (bis 7 % der Seite), wird die Seite minimal enger gesetzt („Einpassen“) – vorher stand z. B.
  „Erst vorbereiten, dann kochen.“ allein auf Seite 17. Sonst geht ein Absatz mehr mit hinüber, wenn oben genug vom Thema stehen bleibt.
- **Angeschnittene Kästen behoben:** Seiten wurden ohne Sprache Deutsch gezeichnet, gemessen aber mit – andere Silbentrennung, Kästen unten angeschnitten
  (Trickkiste/„Schon gewusst?“). Jetzt beide mit `lang="de"`.
- Nr. 1 ganz durchgesehen (48 Seiten): Aus dem Club, Termine, Rezept, Backstube, Saisonkalender, Küchentipp, Küchenlatein, Porträt beginnen sauber.
- Tests: neu `tests/heft-themen.test.mjs`. Sichtprüfung im abgeschirmten Browser (alle Seiten von Nr. 1). Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.101.0.

## 4.101.0 – 2026-12-21 – 📖 Club-Küche als Heft: saubere Seiten, Entwurf ohne Aufdruck (KC-CLUB-HEFT-SPALTEN, KC-CLUB-MAGAZIN-TEILEN-OHNE-STEMPEL) · nur App

Fund Hansi 21.12.2026 beim ersten echten Teilen (Nr. 1 per Gmail): „Entwurf steht als Wasserzeichen drin und die Seitenaufteilung ist nicht gut. Die Überschrift der Nachlese
ist da, dann ganz viel Platz, erst auf der nächsten Seite geht es weiter.“ Ursache im gemeinsamen Heftsatz (gilt auch für „📖 Als Heft drucken“):
- **Lange Zweispalter:** Ein zweispaltiger Text ließ sich nicht auf zwei Seiten verteilen – als ganzer Block rutschte er auf die nächste Seite (halbe Seite leer),
  war er höher als eine Seite, wurde er quer durch beide Spalten geschnitten (Lesereihenfolge links–links–rechts–rechts, Zeilen am Schnitt verloren, z. B. „Andrea …“,
  „Marianne …“ in der Nachlese). Jetzt laufen Zweispalter, die höher als ein Drittel Seite sind, im Heft **einspaltig** – die Seite bricht sauber zwischen Absätzen.
  Kurze Zweispalter (Kniff, Küchenlatein) bleiben zweispaltig. Bildschirm-Ansicht unverändert.
- **Inhaltsverzeichnis** enger gesetzt – passt wieder auf eine Seite (vorher stand „Impressum“ allein auf Seite 4).
- Nr. 1 als Heft: 48 statt 52 Seiten, 6,6 MB.
- **Entwurf ohne Aufdruck** (Wunsch Hansi 21.12.2026, Variante b): beim Teilen eines Entwurfs kein „ENTWURF“ mehr quer über die Seiten, nur `_ENTWURF` im Dateinamen
  und der Hinweis im Teilen-Fenster. Mitglieder teilen weiterhin nur erschienene Ausgaben.
- Tests: neu `tests/heft-spalten.test.mjs`; `tests/magazin-teilen.test.mjs` (T5 ohne Aufdruck). Sichtprüfung im abgeschirmten Browser (Seiten 2–7 von Nr. 1).
  Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.100.0.

## 4.100.0 – 2026-12-20 – 📤 Club-Küche teilen: das fertige A5-Heft als PDF (KC-CLUB-MAGAZIN-TEILEN) · nur App

Hansi 20.12.2026: „Kannst du bauen in Club App, dass man ein Club Magazin teilen kann. Dann soll es als fertige A5 Version geteilt werden als PDF, als Email senden, speichern etc.“
Konzept freigegeben (KICC `docs/club-app-magazin-teilen/KONZEPT.md`): Weitergabe nach außen mit Hinweis, Knopf an drei Stellen, Termine bleiben drin, Text wie vorgeschlagen,
A4-Knopf umbenannt, Entwürfe für Admin/Redaktion mit Aufdruck.
- **Knopf „📤 Teilen“** im Club-Küche-Menü, oben in der Leseansicht und auf jeder Kachel unter „📚 Alle Ausgaben“. Geteilt wird das **A5-Heft** aus dem vorhandenen Heftsatz
  (gleiche Seiten wie „📖 Als Heft drucken“ → „Heft A5“), Dateiname z. B. `Club-Kueche_Nr1_Januar_2027_A5.pdf`, PDF mit Titel und Verfasser „Köcheclub Werne“.
- **Wege** (nur die, die das Gerät kann; am PC „🖨️ Drucken“ oben, am Handy „📲 Teilen“): ✉️ Per E-Mail senden (Teilen-Menü → eigenes Mail-Programm, mit Betreff und Text;
  ohne Datei-Teilen: PDF speichern + Mail-Programm mit Text, Hinweis zum Anhängen), 📲 Teilen, 💾 Speichern, 💬 In der Club-App senden (Neue Nachricht mit Anlage, gesendet
  wird erst mit ➤), 🗄️ In meinem Ordner ablegen, 🖨️ Drucken. **Kein eigener Mailversand** – kostenlos, der Club sieht nicht, wem jemand das Heft schickt; nichts wird gezählt.
- **Datenschutz-Hinweis** im Fenster: „Im Heft stehen Namen und Fotos von Mitgliedern – bitte nur privat weitergeben, nicht öffentlich posten.“
- **Schnell beim zweiten Mal:** fertige Hefte bleiben auf dem Gerät (Cache `kcclub-magazin-heft`, höchstens 3; Schlüssel Nr. + App-Version + Prüfsumme von Heft und Terminen –
  ändert sich etwas, wird neu gesetzt). Ohne Netz: das gespeicherte Heft, sonst klare Meldung statt halbem Heft. „🧹 Gespeicherte Hefte löschen“ im Fenster; „Abmelden“ löscht sie mit.
- **Dateigröße:** Teilen-Fassung mit JPEG 0,7 (Copyshop-Fassung unverändert 0,88) – Nr. 1 (52 Seiten): 6,7 MB statt 7,9 MB; über 8 MB Hinweis „für E-Mail vielleicht zu groß“.
- **Entwürfe** (nur Admin/Redaktion): „ENTWURF“ quer auf jeder Seite, `_ENTWURF` im Dateinamen. Mitglieder teilen nur Erschienenes (sonst die neueste Ausgabe).
- **Archiv-Kachel:** „🖨️ Drucken / Teilen“ heißt jetzt **„🖨️ A4 drucken“** (Funktion unverändert). „📖 Als Heft drucken“ bleibt wie bisher.
- Kern: `pdfAusCanvas(…, opt)` mit optionaler Qualität/Titel/Verfasser (ohne Angabe wie bisher), `pdfInMeinenOrdner` als gemeinsamer Baustein für Druckvorschau und Teilen,
  `blOeffnen(…, aktion)` für einen Knopf oben in der Blätter-Leiste. Hilfethema „📤 Club-Küche teilen: das fertige Heft als PDF“.
- Tests: neu `tests/magazin-teilen.test.mjs` (T1–T17 des Konzepts, PDF-Angaben); angepasst `app-vertrag`, `magazin-heft`, `magazin-archiv`, `druck-seitenwechsel`
  (neuer optionaler Parameter, gemeinsamer Ordner-Baustein, Einstieg). Sichtprüfung im abgeschirmten Browser (Handy und PC: Menü, Teilen-Fenster, Leseansicht, Archiv;
  erster Satz 2,5–3,7 s, zweites Mal ~20 ms aus dem Speicher). Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.99.0.

## 4.99.0 – 2026-12-20 – 🍪 Speicher gesperrt: Cookies als Ursache (KC-CLUB-SPEICHER-URSACHE) · nur App + Katalog-Texte

Fund 20.12.2026 im Fehlerprotokoll (anonymes Gerät, Chrome · Android 10, v4.41.0): gleichzeitig KC-F-013 „Speicher gesperrt (privater Modus)“, KC-F-017
„Failed to register a ServiceWorker … The user denied permission to use Service Worker“ und KC-F-015 „Ohne persönlichen Link“. Diese Chrome-Meldung kommt, wenn
**Cookies/Website-Daten blockiert** sind – im Inkognito-Fenster von Chrome laufen Speicher und Service Worker. Die Ursache „privater Modus“ führte in die falsche Richtung.
- **Fehlerprotokoll:** KC-F-013 heißt jetzt „Speicher gesperrt (Cookies blockiert oder privater Modus)“; KC-F-017 erklärt „denied permission“ = Cookies blockiert.
- **Startmeldung:** meldet der Browser `navigator.cookieEnabled === false`, steht „Cookies/Website-Daten im Browser blockiert“ im Eintrag (sonst „Cookies blockiert oder privater Modus?“).
- **Hilfe fürs Mitglied** (ohne Link geöffnet, Hinweis „🔒 Speicher gesperrt“): nennt Cookies und privaten Modus, mit Weg in Chrome (⋮ → Einstellungen → Website-Einstellungen → Cookies → sire65.github.io erlauben).
- **Fehlerkatalog** (Migration `20261220_kc_fehler_speicher_cookies.sql`): neue Ursache/Lösung für KC-F-013, KC-F-017 und Hinweis bei KC-F-015 („zuerst Cookies erlauben, sonst ist der Link wieder vergessen“) –
  nur, solange die Texte noch im Originalzustand sind; von Hansi geänderte Texte bleiben. Keine neue Tabelle, Rechte unverändert.
- Tests: neu `tests/speicher-ursache.test.mjs`.

## 4.98.0 – 2026-12-20 – 🎆 Silvester- und Neujahrsgruß (KC-CLUB-JAHRESWECHSEL) · nur App

Hansi 20.12.2026: „Wer sich Silvester einloggt, soll einen Spruch für einen guten Rutsch bekommen und am Neujahrstag den Spruch ‚Frohes neues Jahr‘ … und ein paar
aufbauende Worte.“ Konzept freigegeben (KICC `docs/club-app-jahreswechsel/KONZEPT.md`): Neujahr bis 6.1., Unterschrift „Dein Köcheclub Werne“, Spruch teilen, Sprüche unverändert.
- **31.12.:** beim ersten Öffnen eine Karte (Nachthimmel mit funkelnden Sternen, Kochmütze, 🥂) mit einem von 6 „Guten Rutsch“-Sprüchen und dem Vornamen.
  **Ab 23 Uhr Countdown** („⏳ Noch 42 Minuten bis 2027“, in der letzten Minute sekundengenau); ist die Karte um **0 Uhr** offen, wechselt sie **live zu Neujahr**.
  Bleibt die App über Mitternacht offen (Karte schon zu), kommt der Neujahrsgruß von selbst.
- **1.1.:** „Frohes neues Jahr, …! 🎆“ mit einem von 7 aufbauenden Texten (Konfetti, hüpfende Kochmützen). **2.–6.1.:** „Nachträglich ein frohes neues Jahr“ – nur, wer den Neujahrsgruß noch nicht gesehen hat.
- Ein Spruch je Mitglied und Tag (gleich bei jedem Öffnen), ohne Vornamen „Hallo du!“ bzw. ohne Anrede. Berliner Zeit mit Server-Uhr. Das Jahr wird berechnet – läuft jedes Jahr wieder.
- **🔊 Vorlesen** und **📤 Teilen:** „💬 Im Clubchat an alle“ (nur Mitglieder; der Spruch steht als Entwurf im Eingabefeld, gesendet wird erst mit ➤) oder
  „📲 Woanders teilen“ (Teilen-Menü des Handys, sonst kopieren). Geteilt wird eine Fassung ohne eigenen Vornamen, mit „euch“.
- Kein Server, keine Datenbank, keine Spur: Merker nur auf dem Gerät (`kc_club_jw_silvester`, `kc_club_jw_neujahr`). Kein Knall-Feuerwerk; „Bewegung reduzieren“ = ruhig.
- **Abschalten:** ⚙️ → ✨ Effekte → „🎆 Silvester- und Neujahrsgruß“ (je Gerät, mit **▶ Vorschau** aller Karten inkl. Countdown und Wechsel um Mitternacht – zählt nicht als gesehen);
  zusätzlich über die Admin-Meldungen „🕯️ Adventsgruß …“ (`a_advent`, wie die Weihnachtskarte – ohne neue Zeile, darum ohne Server-Update). Hilfethema „Silvester- und Neujahrsgruß“.
- Wartet wie die Weihnachtskarte, bis die Startseite frei ist.
- Tests: neu `tests/jahreswechsel.test.mjs` (Zeitregeln inkl. andere Zeitzone, Countdown, Merker, Texte, Teilen ohne Senden, Sperren), `tests/meldungen.test.mjs` (Sperre `jwPruefen`).
  Sichtprüfung im abgeschirmten Browser (31.12. 23:59 → 0:00 Wechsel, Teilen, Clubchat-Entwurf, 3.1. Nachtmodus, Schalter aus, 30.12./7.1. nichts, Vorschau).

## 4.97.0 – 2026-12-19 – 📰 Clubmagazin Nr. 1: Textänderungen und ohne „Redaktion“ (KC-CLUB-MAGAZIN-OHNE-REDAKTION, KC-CLUB-MAGAZIN-OHNE-ANSCHRIFT) · nur App

Hansi 19.12.2026: Textänderungen für die erste Ausgabe der Club-Küche.
- **Vorwort:** „Ab jetzt könnte sie jeden Monat erscheinen.“ (statt „erscheint sie jeden Monat“); unter „Euer Hansi“ kein „für die Redaktion der Club-Küche“ mehr;
  „Und wer Lust hat, mitzumachen: Sprecht mich an!“
- **Weihnachtsmarkt:** „Familie Zander (Klaus, Bärbel, Dieter, Renate)“; Abschnitt „Neu dabei: der Bilderrechner“ entfernt (Christina-Satz bleibt);
  „Bei teilweise durchwachsenem Wetter … Nur acht Reklamationen …“; Kasten „Unser Angebot am Stand“ entfernt (erscheint nur noch, wenn Preise eingetragen sind).
- **Geburtstag Klaus:** „Und alle Clubmitglieder gratulieren nochmals nachträglich ganz herzlich …“; „eine seltene virtuelle Blume“;
  Kasten „Klaus’ Schoko-Kosmee wächst im virtuellen Club-Garten“.
- **Ohne „Redaktion“ im Heft (alle Ausgaben):** Inhaltsverzeichnis „Ein paar Zeilen vorweg“, „Rezept des Monats.“, „Herzlichen Glückwunsch von allen Clubmitgliedern!“,
  Mitmachen-Kasten „sprecht uns … an“, Impressum ohne Zeile „Redaktion“. Beitrag einsenden, Postfach und Admin-Platzhalter unverändert.
- **Impressum im Heft ohne Anschrift** (c/o Klaus Zander); das Impressum der App bleibt unverändert.
- Tests: `tests/magazin-nr1.test.mjs` (ohne Preiskasten / mit Preisen weiter Kasten, ohne Anschrift, ohne „Redaktion“).

## 4.96.0 – 2026-12-19 – 🎵 „Leise rieselt der Schnee“ als Spieluhr beim Weihnachtsbaum (KC-CLUB-WEIHNACHTSBAUM, KC-CLUB-MELODIE) · nur App

Hansi 19.12.2026: „Baue noch eine freie Version von ‚Leise rieselt der Schnee‘ ein beim Tannenbaum.“
- **Melodie gemeinfrei** (Text Eduard Ebel 1839–1905, Melodie volkstümlich; Noten nach Wikibooks „Liederbuch/Leise rieselt der Schnee“), von der App selbst als
  **Spieluhr** erzeugt – keine Datei, kein Dienst, keine Kosten. Dazu leise Grundtöne je Takt. Ca. 29 s; spielt weiter, wenn die Karte kommt.
- **Gemeinsamer Melodie-Spieler** `melodieSpielen()` – das Geburtstags-Ständchen nutzt ihn jetzt auch (Klang und Tempo unverändert), kein zweiter Kern.
- **Ton-Regeln:** ⚙️ Ton aus → keine Musik von selbst; lässt das Handy ohne Antippen keinen Ton zu → goldener Knopf **„🔊 Musik“** oben links zum Antippen.
  Läuft die Musik, schaltet **„🔇 Musik aus“** sie weich ab.
- **Schnee vor dem Baumbild** (Hansi: „Der Schnee kommt nur oben im blauen Himmel und unten wieder“): Schneeschicht liegt jetzt über dem Bild; 56 statt 36 Flocken, etwas größer, leicht leuchtend.
- Tests: `tests/app-vertrag.test.mjs` (16 Takte zu je 3 Schlägen, Ständchen über den gemeinsamen Spieler, keine Tondatei).

## 4.95.0 – 2026-12-19 – 🎄 Weihnachtsbaum mit Lichtern, Funkeln und Schnee auch im Sparmodus · „Weiter“ ab 8 s pulsierend · neue Weihnachtstexte (KC-CLUB-WEIHNACHTSBAUM) · nur App

Hansi 19.12.2026: „Baum kommt, aber kein Schnee, keine Lichter, kein Funkeln. Weiter auf 8 Sekunden und den Knopf dann pulsieren lassen.“ – „Die Sprüche sollen sich nicht
anhören, als wenn ich mich als Chef bedanke, sondern als Freund und Kollege.“
- **Effekte auch bei „weniger Bewegung“** (Energiesparmodus / Animationen entfernt): vorher ganz aus, jetzt sanfter – Funkeln blinkt ohne Größenwechsel, Schnee fällt langsamer.
- **34 glimmende Lichter** auf dem Baum (warmes Gold, verschieden schnell) zusätzlich zu den Funkelsternen.
- **„Weiter“ ab 8 Sekunden** (vorher 10) und dann **golden pulsierend** (bei weniger Bewegung nur leuchtend).
- **Neue Texte** (von Hansi freigegeben): 24.12. „Wir haben in diesem Jahr gemeinsam viel auf die Beine gestellt – und können wieder spenden. So helfen wir Menschen, die es
  gerade nicht leicht haben und unsere Unterstützung dringend brauchen. Schön, dass du ein Teil davon bist!“ · 25.12. Gemütlichkeit statt „du hast sie dir verdient“ ·
  26.12. und 27./28.12. „Ich freue mich auf ein Wiedersehen mit dir im neuen Jahr!“
- Tests angepasst (`tests/app-vertrag.test.mjs`).

## 4.94.0 – 2026-12-19 – 🎄 Admin-Kachel „Vorschau Weihnachten“ (KC-CLUB-WEIHNACHTSBAUM-VORSCHAU) · nur App

Hansi 19.12.2026: „Ja, Vorschau für mich einbauen.“
- **Admin → 🎄 Vorschau Weihnachten:** Auswahl Heiligabend / 1. / 2. Weihnachtstag / 27./28.12. – zeigt Baum (20 s, „Weiter“ ab 10 s) und danach die Karte des Tages,
  genau wie am Tag selbst, mit Hinweis „Vorschau“ auf der Karte.
- **Zählt nicht als gesehen:** kein Merker, keine Spur – der Baum kommt am 24.12. trotzdem.
- Test: `tests/app-vertrag.test.mjs` (Block KC-CLUB-WEIHNACHTSBAUM).

## 4.93.0 – 2026-12-19 – 🎄 Weihnachtsbaum: Originalbild und Karte am 27./28.12. (KC-CLUB-WEIHNACHTSBAUM) · nur App

Hansi 19.12.2026: Originalbild geschickt, „Ja mit Karte“.
- **Originalbild** statt Ausschnitt aus dem Bildschirmfoto: `weihnachtsbaum.webp` 900×1125, 244 KB (Seitenverhältnis im Stil angepasst).
- **27./28.12.:** Wer den Baum erst dann sieht, bekommt danach eine Karte „Schöne Feiertage, Vorname!“ – Text vom 26.12. ohne „Zum zweiten Weihnachtstag“
  (`WK_NACH`). Nur zusammen mit dem Baum, nicht jeden Tag.
- Tests und Hilfe angepasst.

## 4.92.0 – 2026-12-19 – 🎄 Funkelnder Weihnachtsbaum vor der Weihnachtskarte (KC-CLUB-WEIHNACHTSBAUM) · nur App

Wunsch Hansi 19.12.2026: „Am 24.12. beim Start einen superschönen, geschmückten, funkelnden Weihnachtsbaum für 20 Sekunden einblenden und erst danach den Grußspruch …
Wer ihn einmal gesehen hat, soll ihn nicht mehr bekommen. Danach noch am 1. und 2. Weihnachtstag und 2 Tage später noch.“ – „Nach 10 Sekunden auf Weiter, pro Gerät.“
- **24.–28.12. (Berliner Zeit):** Wer den Baum auf diesem Gerät in diesem Jahr noch nicht gesehen hat, bekommt beim Start einmal das Baumbild bildschirmfüllend –
  Nachthimmel, Funkelsterne auf dem Baum, fallender Schnee, „Frohe Weihnachten – vom Köcheclub Werne“ und ein goldener Zeitbalken.
- **20 Sekunden**, **„Weiter“ ab 10 Sekunden** (vorher zählt der Knopf herunter). Danach am 24.–26.12. die bekannte Weihnachtskarte des Tages; am 27./28.12. nur der Baum.
- **Einmal je Gerät und Jahr** (Merker `kc_club_weihnachtsbaum`, kein Server). Als gesehen gilt er erst, wenn er wirklich erschienen ist.
- **Bild** `weihnachtsbaum.webp` (von Hansi mit ChatGPT erstellt, 900×1121, 234 KB) wird nur an diesen Tagen geladen, nicht im Programmspeicher. Kommt es nicht binnen
  8 Sekunden, gleich die Karte – der Baum bleibt dann für den nächsten Start offen.
- Wartet wie die Karte, bis die Startseite frei ist; abschaltbar mit den Advents-Meldungen; bei reduzierter Bewegung ohne Funkeln und Schnee. Hilfe-Einträge ergänzt.
- Tests: `tests/app-vertrag.test.mjs` (Block KC-CLUB-WEIHNACHTSBAUM, Karten-Block angepasst).

## 4.91.0 – 2026-12-19 – 🧹 Admin-Kachel „Aufräumen“: Listen, Protokolle und Sicherungen mit Ampel leeren, danach Auswertung (KC-CLUB-AUFRAEUM-KACHEL, KICC-F-118) · App + Server · DB-Migration `20261219_kicc_f118_aufraeumen.sql` (schon eingespielt)

Wunsch Hansi 19.12.2026: „Kachel Aufräumen. Dort alle Listen, Übersichten, Protokolle, Datenbank-Einträge und Sicherungen auflisten, dahinter Ampelsystem, dann kann ich alle
oder keine anhaken und alles wird gelöscht und leer gemacht, um Ballast loszuwerden – wichtige Sachen dürfen natürlich nicht leer gemacht werden.“ – „Ja, aber auch in die Club App.
Und danach immer Auswertung anzeigen, z. B. 30 Einträge gelöscht, vorher 30 MB, jetzt 0 MB, gesamte DB 250 MB, jetzt 130 MB.“
- **Admin → 🧹 Aufräumen** (neues Teil `teile/aufraeumen.js`, nur beim Öffnen geladen): Messwerte, Protokolle, Sicherheitslisten und Sicherungskopien mit Zahl der Einträge, Größe,
  ältestem Eintrag und Ampel. **☑️ Alle Grünen** hakt nur Gefahrloses an, **⬜ Keine** nimmt alles zurück.
- **Ampel:** 🟢 gefahrlos (reine Messwerte, alte Sicherungskopien) · 🟡 nur einzeln, mit dem Bestätigungswort „LEEREN“ und einer Sicherung für 30 Tage (**↩️ Zurückholen**) ·
  ⚪ gesperrt. Alles, was nicht im Register steht – Mitglieder, Nachrichten, Finanzen, Archiv, Dienstpläne, neue Tabellen – ist gesperrt und erscheint nur als Zahl (Regel 11).
- **Jeder Posten behält die letzten Tage**, die Wächter und Auswertungen brauchen (z. B. Messwerte 7, System-Check 31, fremde Anmeldeversuche 1 Tag).
- **Danach immer die Auswertung:** je Posten „n Einträge gelöscht · vorher … · jetzt …“ und „Gesamte Datenbank: vorher … · jetzt …“. Sie bleibt als „Letzte Auswertung“ stehen.
  Kann Platz nicht sofort frei werden, steht das dabei; ist die Größe danach nicht messbar, steht „noch nicht gemessen“ – nie ein Schätzwert.
- **Ein Kern für KICC und Club App** (Regel 3): Datenbank-Funktion `public.kc_aufraeumen` mit Register `kc_internal.kc_aufraeum_register`; dieselbe Kachel gibt es im KICC.
  **Server** `aufraeumen_lage`, `aufraeumen_ausfuehren`, `aufraeumen_zurueckholen`: nur Admin, nur geprüfte Kennungen, Nachweis im Protokoll (`admin_aufgeraeumt`, nur Zahlen).
- Chat-Inhalte werden nie gelesen (KC-CHATS-PRIVAT): Nachrichten-Tabellen stehen nicht im Register; die Kachel zeigt nur Namen, Zeilenzahlen und Größen.
- Sonst unverändert (Regel 1): „🗄️ Supabase → 🧹 Jetzt aufräumen“ und die nächtlichen Aufräum-Läufe bleiben, wie sie sind.

**Tests:** `tests/aufraeumen.test.mjs` (neu). Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.90.0, Server 4.90.0 (die Datenbank-Funktion kann bleiben – ohne Kachel ruft sie niemand auf).
## 4.90.0 – 2026-12-19 – 📄 Wunschplan als richtiges PDF mit Logo und Club-Farben (KC-CLUB-WUNSCHPLAN-PDF) · App + Server · keine DB-Migration

Wunsch Hansi 19.12.2026: „Leg den Wunschplan als ordentliches PDF an mit Logo, Überschrift, CD, und ausdrucken, weiterleiten, speichern, als E-Mail senden usw.“
Seit 4.89.0 lag der Wunschplan als Textdatei im Ordner des Mitglieds (Register „Wunschplan <Jahr>“).
- **Neue Druckart „wunschplan“** im zentralen Druckrahmen (KC-CLUB-CD: Kochmütze, Schriftzug, Weinrot, Fußzeile): Überschrift „Wunschplan – <Veranstaltung>“,
  Hinweis „nicht der Dienstplan“, Tabelle Tag × Kann / Am liebsten / Wenn nötig / Kann nicht / Bereitschaft, Bemerkung. Die Tabelle (`dwTageTabelle`) teilt sie
  sich mit der Bestätigung des Mitglieds – eine Stelle für beide.
- **Büro → 📥 Eingang:** liegen Wunschpläne noch als Textdatei im Ordner, steht dort „📄 15 Wunschpläne liegen noch als Textdatei …“ mit **📄 Als PDF anlegen**.
  Die App zeichnet je Mitglied das A4-PDF und schickt es dem Server. „🗄️ Abschließen & ablegen …“ macht das künftig gleich mit.
- **Server** `dienst_wunschplan_offen` (welche sind noch Text) und `dienst_wunschplan_pdf` (nur Clubleitung, nur echtes PDF, nur abgeschlossene Wünsche):
  tauscht im **selben Dokument** die Datei – Titel, Ordner und Register bleiben, kein zweites Dokument, nichts im Papierkorb; die alte Textdatei wird entfernt.
- **Drucken, Weiterleiten, Speichern, E-Mail:** über das vorhandene Dokument-Menü im Archiv (🖨️ Drucken · 💬 Als Nachricht in der App senden · 📤 Teilen / Weiterleiten ·
  ⬇️ Auf dem Gerät speichern · 📧 Per E-Mail senden – der E-Mail-Knopf wie bisher nur mit Büro-Schreibrecht, sonst über „Teilen“ ins eigene Mail-Programm).
- Sonst unverändert (Regel 1): die Bestätigung des Mitglieds sieht aus wie vorher; Inhalt der Wünsche unverändert.

**Tests:** `tests/wunschplan-pdf.test.mjs` (neu), `tests/wunschplan-ablage.test.mjs` angepasst. Sichtprüfung des PDFs im abgeschirmten Browser mit Testdaten.
Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.89.0, Server 4.89.0.

## 4.89.0 – 2026-12-19 – 🗄️ Dienstwünsche nach der Veranstaltung ablegen: raus aus dem Büro-Eingang, in die Ordner der Mitglieder (KC-CLUB-WUNSCHPLAN-ABLAGE) · App + Server · keine DB-Migration

Wunsch Hansi 18.12.2026: „Im Eingangskorb im Büro liegen Dienstwünsche. Der Weihnachtsmarkt ist vorbei. Nimm sie dort raus und lege sie in die Archivordner der
jeweiligen Mitglieder in ein Register Wunschplan 2026.“ – „Ja, so bauen, keine Kopie für Leitung, da nur Wünsche.“ – 19.12.2026 „jetzt einspielen“.
Bisher verschwand ein Dienstwunsch nur bei dem, der selbst „👁️ Zur Kenntnis“ drückte – ein „Veranstaltung ist vorbei“ gab es nicht.
- **Büro → 📥 Eingang:** solange Dienstwünsche offen sind, steht dort „📅 15 Dienstwünsche · Weihnachtsmarkt Werne 2026 – ist die Veranstaltung vorbei?“
  mit dem Knopf **🗄️ Abschließen & ablegen …** (nur Clubleitung, mit Rückfrage).
- **Server** `dienst_abschliessen`: jede Aufstellung (letzte Fassung, gleicher Text wie bei „🗄️ Ablegen“) kommt in den persönlichen Ordner des Mitglieds,
  Register **„Wunschplan <Jahr>“** (`WUNSCHPLAN_REGISTER`, aus der Veranstaltung – kein Freitext); Ordner und Register werden bei Bedarf angelegt.
  Sofort sichtbar, **keine Kopie fürs Büro, keine Nachricht** ans Mitglied.
- **Raus aus dem Eingang für die ganze Clubleitung:** der Server merkt je Dienstwunsch in `kc_club_eingang_stand.ablagen` `{ abschluss: true, rev }`;
  Eingangsliste und Zähler (`ekDwOffen`) lassen abgeschlossene Fassungen weg. Ändert ein Mitglied danach noch etwas, liegt die neue Fassung wieder im Eingang.
- **Nichts wird gelöscht:** `kc_dp_wish_inbox` und der Vertrag mit DP2 bleiben unverändert. Wiederholbar – eine schon abgelegte Fassung wird nicht doppelt
  abgelegt; was nicht ging (z. B. Ordner im Papierkorb), bleibt im Eingang und wird gemeldet. Protokoll `dienst_abgeschlossen` (nur Zahlen).
- Rückweg für den Abschluss: `dienst_abschliessen` mit `{ zurueck: true }` (nur Server, kein Knopf) – die Dateien bleiben in den Ordnern.
- Sonst unverändert (Regel 1): „👁️ Zur Kenntnis“, „🗄️ Ablegen …“ und „Alle Dienstzeiten ablegen“ in der Dienstzeiten-Übersicht bleiben wie sie sind.

**Tests:** `tests/wunschplan-ablage.test.mjs` (neu). Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.88.0, Server 4.87.0.

## 4.87.0 – 2026-12-18 – 💌 Gemeinsame Karte: wer gestartet oder unterschrieben hat, kann die verschickte Karte ansehen (KC-CLUB-GK-ANSEHEN) · App + Server · keine DB-Migration

Fund Hansi 18.12.2026 („Karte im Chat nicht abrufbar?“) – „sofort einspielen“. Die automatisch um 0 Uhr verschickte Geburtstagskarte steht als Nachricht auch im Chat
des Starters. Dessen Knopf „💌 Deine Geburtstagskarte öffnen“ suchte nur Karten **an** die angemeldete Person und meldete „Die Karte ist gerade nicht abrufbar –
sie liegt auch in deinem Chat“.
- **Server** `gk_gemeinsam_liste` mit `dabei: true`: verschickte Karten (höchstens 30 Tage), die ich gestartet oder unterschrieben habe – nur zum Ansehen
  (`nurAnsehen`, `gesendetAm`), nie die an mich, kein Sonderrecht für Admin/Clubleitung, keine „Fehlt noch“-Liste; ein Abruffehler wird nicht als „keine Karte“ gemeldet.
- **App**: `gkMeineOeffnen` fällt ohne eigene Karte auf `gkGesendetAnsehen` zurück – eine Karte öffnet direkt, mehrere kommen zur Auswahl. Fenster
  „💌 Karte für … – verschickt am …“ mit der gleichen Zeichnung und allen Unterschriften, ohne „Danke“ und ohne Geschenk. Für das Geburtstagskind ändert sich nichts.
- Hilfe `karte_danke` ergänzt; Fensternamen `gkGesendetWahl`, `gkGesendetBlatt` eingetragen.

**Tests:** `tests/gk-ansehen.test.mjs` (neu), `tests/gk-fehlt-noch.test.mjs` angepasst, alle Prüfungen aus `tests.yml` grün, Browser-Rundgang grün.
Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.86.0, Server 4.86.0.

## 4.86.0 – 2026-12-18 – 🧾 Stunden, km & Auslagen: ein Weg, Schritt für Schritt – vorerst nur Admin-Test (KC-CLUB-EIN-WEG) · App + Server · keine DB-Migration

Wunsch Hansi 14.12.2026 (Stunden- und Kilometer-Eingabe einfacher), 18.12.2026: „alles vorbereiten, aber nur Admin freischalten“ – „sofort einspielen“.
- **Neue Kachel Meins → 🧾 Stunden, km & Auslagen** (`teile/einweg.js`): 1 Meine Fahrt · 2 Budendienst (vorbelegt, „✓ Stimmt“ / „✏️ Berichtigen“) ·
  3 Sondereinsätze (Schnelleingabe „Speichern & nächster“, auch für andere) · 4 Auslagen mit Bon · 5 Abrechnung am Ende (eine Auszahlung).
- **Freigabe „abrechnung“ steht auf „nur Admin (Test)“** (Vorgabe im Programm, kein Eintrag in `kc_club_funktion_freigabe`): Mitglieder sehen nichts Neues,
  die alten Wege (💶 Erstattung, 🚗 Fahrten & Abrechnung, Sonderstunden bei Twinkey) bleiben unverändert. Umleitungen, Doppelt-Sperre und das Ausblenden
  der alten Hilfetexte greifen erst mit „für alle“.
- Dazu: 📍 Meine Strecken, „Ich selbst war nicht dabei“, Nachtrag, 📋 Meine Anträge, Kassenwart-Reiter „🧾 Gesammelt“. Einzelheiten: `docs/KONZEPT_EIN_WEG.md`.
- Offen vor „für alle“: Twinkey-Antwort `km-zum-dienst`, Erklär-Video und Merkblatt „Erstattung“, Durchgang mit echten Daten im Admin-Test.

**Tests:** `tests/ein-weg.test.mjs`, alle Prüfungen aus `tests.yml` grün. Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.85.0, Server 4.82.0.

## 4.85.0 – 2026-12-18 – 🧮 Kurzanleitung Bilderrechner V5.1 – die ausführlichere Fassung (KC-CLUB-KURZANLEITUNG-V51) · nur App · keine DB-Migration

Hansi 18.12.2026 nach Vergleich zweier parallel gebauter Fassungen: die ausführlichere Kurzanleitung (45 Seiten, Aufbau wie V4.3 mit Teil 9 „Neu in Version 5“,
zeigt auch die Rückfragen) ersetzt die 26-seitige V5 aus 4.83.0 in „Dokumente“. Neue Datei `dokumente/Kurzanleitung_Bilderrechner_V5.1.pdf`; V5 bleibt als Datei
(veröffentlichte Dateien werden nicht überschrieben). Quelle: Kasse `werkzeuge/kurzanleitung/`.

**Tests:** `tests/app-vertrag.test.mjs` (Bilderrechner V5.1). Update-Hinweis: „Kleine Systemanpassung“. Rückweg: App 4.84.0.

## 4.84.0 – 2026-12-18 – 📚 Hilfe, Twinkey und Lupe für 4.74.0–4.82.0 nachgezogen (KC-CLUB-HILFE-4820) · nur App · keine DB-Migration

Ergänzt 4.83.0 (KC-CLUB-HILFE-NACHZUG, dort 4.71–4.73) um die Versionen danach – Wunsch Hansi 18.12.2026.
- **Hilfe-Zentrum:** `gratulieren` (Zettel an der Pinnwand ab 0 Uhr, „🎂 Ich möchte auch gratulieren“), `stundenkonto` (Umschalten im Druckfenster),
  `geburtstag_laufband`, `gebblume_laufband` (bis zu 7 Tage, ✕ für heute; nur mit Garten-Freigabe), `gebblume_ableger` (Ja/Später/Nein, „🎁 Verschenken“,
  „🌱 Einpflanzen“, bis zu 12 Ableger) und `club_kueche` (Klammermarken, Termine im Heft).
- **Twinkey:** sechs neue Antworten (Kontoauszug einfach/erweitert, Geburtstags-Zettel, Geburtstagsblume im Eselsohr, Ableger verschenken und bekommen,
  Heft klammern); die zwei Antworten aus 4.83.0 führen jetzt zum passenden Hilfe-Eintrag.
- **Lupe:** vier neue Zeilen (Geburtstags-Zettel, Geburtstagsblume, Ableger, Heft klammern). Erklär-Rundgang „Mitglieder“ Fassung 4.
- Neuer Test `tests/hilfe-4820.test.mjs`. Keine Funktion geändert.

Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.83.0.
## 4.83.0 – 2026-12-18 – 📖 Nachzug Hilfe ohne „Admin“: Film „Deine App“ neu, Sicherheitsfilm und -PDF neu, Hilfe zu 4.71–4.73 (KC-CLUB-HILFE-NACHZUG) · nur App · keine DB-Migration

Offene Punkte aus KC-CLUB-HILFE-4660 / KC-CLUB-ANLEITUNG-V11 (Wunsch Hansi 16.12.2026, „nirgends Admin erwähnen“):
- **Film „Deine App – so, wie du sie willst“** mit der heutigen App neu aufgenommen (3:38 Min., `?v=7`); Sprechertext und Drehbuch unverändert.
- **Sicherheitsfilm und Sicherheits-PDF ohne „Unser Admin“:** der Satz zur KI-Prüfung heißt jetzt „Die gesamte App wird regelmäßig mit künstlicher Intelligenz
  überprüft – mit Claude Code und ChatGPT.“ Film neu erzeugt (`film/sicherheit-datenschutz.mp4?v=3`), PDF als `dokumente/Sicherheit_und_Datenschutz_V3.pdf`
  (ersetzt V2 in „Sicherheit & Datenschutz“; V1 und V2 bleiben als Datei). Quellen: KC-Infrastructure-Control-Center `sicherheitsfilm/`, `docs/club-app-sicherheit/`.
- **Hilfe gegengeprüft für 4.71.0–4.73.0:** Twinkey „Wie bekomme ich einen Kontoauszug meiner Stunden?“ nannte noch den einen Knopf „🧾 Kontoauszug“ mit Spaltenwahl →
  jetzt **🧾 Kontoauszug einfach** und **🔍 Kontoauszug erweitert** (4.71.0). Twinkey „Wie gratuliere ich zum Geburtstag?“ verwies auf das Info-Feld → jetzt Laufschrift
  mit **💬 Gratulieren** (4.73.0) und Geburtstags-Zettel ab Mitternacht (4.72.0). Lupe: neuer Treffer „Geburtstage in der Laufschrift“, Kontoauszug mit „einfach/erweitert“.
  Die große Hilfe („Mein Stundenkonto“, „Geburtstage in der Laufschrift“) stimmte schon.
- **Kurzanleitung Bilderrechner V5** (`dokumente/Kurzanleitung_Bilderrechner_V5.pdf`, 26 Seiten, Stand Kasse r117) neu geschrieben – ohne „Admin“, mit SONDER,
  Mengenfenster, grünem Haken und MEHR-Einstellungen; ersetzt V4.3 in „Dokumente“ (V4.3 bleibt als Datei). Quelle: Kasse `werkzeuge/kurzanleitung-bilderrechner/`.
- Quelltext der Bedienungsanleitung (`tools/anleitung/inhalt.mjs`, Teil 23 Kontoauszug) berichtigt – wirkt erst in der nächsten PDF-Fassung (V11 bleibt unverändert).

**Tests:** `tests/app-vertrag.test.mjs` (Bilderrechner V5), alle Tests grün. Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.82.0.
## 4.82.0 – 2026-12-17 – 📊 „Was nutzt jeder? (30 Tage)“ bricht nicht mehr mit „Fehler 546“ ab (KC-CLUB-SPUR-RECHENZEIT) · nur Server · keine DB-Migration

Fund Hansi 17.12.2026, 19:32 Uhr: Admin → 👥 Nutzung → „📊 Was nutzt jeder? (30 Tage)“ zeigte „Fehler 546“.
- **Ursache:** Status 546 = der Server hat seine Rechenzeit-Grenze überschritten (Abbruchgrund „CPUTime“, 2.009 ms, genau ein Abbruch um 18:32:43 UTC).
  Die Übersicht rechnet für jeden aufgezeichneten Schritt die Uhrzeit in den deutschen Kalendertag um (`berlinTag`) – und `berlinTag` baute bei jedem
  Aufruf einen neuen Umrechner (`Intl.DateTimeFormat`). Bei 16.929 Schritten in 30 Tagen (7.960 Zeilen, 16 Mitglieder) sind das ≈ 1,2 s reine Rechenzeit
  (nachgemessen), dazu Start und Abruf – über der Grenze. Die Datenbank war nicht das Problem (Abfrage 11 ms, zusammen ≈ 650 kB).
- **Behebung an der Quelle:** `berlinTag` und `berlinStunde` nutzen jetzt EINEN Umrechner je Server-Instanz (`BERLIN_TAG_FMT`, `BERLIN_STUNDE_FMT`).
  Gleiche Ergebnisse (geprüft inkl. Mitternacht und Zeitumstellung), gemessen 1.189 ms → 25 ms für dieselben 16.929 Schritte. Davon profitieren alle
  238 Stellen im Server, die den deutschen Tag oder die Stunde brauchen.
- App unverändert (nur neue Versionsnummer).

**Tests:** `tests/spur-rechenzeit.test.mjs` (neu), `tests/spur-voll.test.mjs`. Rückweg: Server 4.77.0 (App 4.81.0).

## 4.81.0 – 2026-12-17 – 📋 Club-Küche: Termine nicht doppelt – Weihnachtsessen und Clubtreffen kommen aus dem Kalender (KC-CLUB-MAGAZIN-TERMINE-EINFACH) · nur App · keine DB-Migration

Hansi 17.12.2026: „Ich meine, ich hätte das Essen in den Kalender eingetragen?“ – ja: „Essen in Panhoffs Tenne“ (16.01.2027, 18 Uhr) und „Köcheclub-Sitzung“
(26.02.2027, 18 Uhr, Hütte bei Anne) stehen im Club-Kalender, und die Rubrik „Termine im Monat“ zeigt sie dort automatisch unter „Im Kalender“. Die von Hand
eingetragenen Doppel aus 4.79.0/4.80.0 sind wieder raus („Ja rausnehmen und einspielen“):
- Heft 1: „Weihnachtsessen“ entfernt; „Nachbesprechung Weihnachtsmarkt – entfällt“ und der Ausblick „Nächstes Clubtreffen 26.02.2027“ bleiben.
- Heft 2: „Clubtreffen“ entfernt.
Der Kalender ist damit die einzige Quelle – Änderungen dort (Zeit, Ort, Absage) erscheinen von selbst im Heft.

**Tests:** `tests/magazin-termine.test.mjs`. Rückweg: App 4.80.0.

## 4.80.0 – 2026-12-17 – 📋 Club-Küche: nächstes Clubtreffen am 26.02.2027 in der Hütte bei Anne (KC-CLUB-MAGAZIN-TERMINE) · nur App · keine DB-Migration

Wunsch Hansi 17.12.2026: „Der nächste Clubtreffen ist am 26.02.26, 18.00 Uhr in der Hütte bei Anne. Bitte eintragen in Club Magazin.“ (26.02.2026 liegt
zurück → Fr., 26.02.2027.)
- Heft 1 (Januar), Termine: „Nächste Clubsitzung – Termin folgt“ → **Nächstes Clubtreffen** Fr., 26. Februar 2027, 18 Uhr, in der Hütte bei Anne.
- Heft 2 (Februar), Termine: **Clubtreffen** Fr., 26. Februar 2027, 18 Uhr, in der Hütte bei Anne (nach Valentinstag).
- Nur im Magazin – der Terminkalender der App bleibt unverändert.

**Tests:** `tests/magazin-termine.test.mjs`. Rückweg: App 4.79.0.

## 4.79.0 – 2026-12-17 – 📰 Club-Küche Heft 1: Weihnachtsessen am 16.01., Nachbesprechung entfällt, „Aus dem Club“ mit Klaus’ Geburtstag und der Schoko-Kosmee (KC-CLUB-MAGAZIN-CLUB) · nur App · keine DB-Migration

Wunsch Hansi 17.12.2026: „Der Termin für das Weihnachtsessen ist am 16.01.2027 um 18.00 Uhr in Panhoffs Tenne. Bitte eintragen. Und einen kurzen Bericht, dass Klaus
am 17.12.26 Geburtstag hatte und sich die seltene Blume Schoko-Kosmee ausgesucht hat. Dann ein kurzer Artikel über die seltene Blume und der Hinweis, dass die Blume
im Clubgarten wächst in der App. Bei Nachbesprechung Termin im Januar hinschreiben. Findet nicht mehr statt.“
- Termine im Januar: **Weihnachtsessen** Sa., 16. Januar 2027, 18 Uhr, Panhoffs Tenne (statt „Clubessen – voraussichtlich“); **Nachbesprechung Weihnachtsmarkt entfällt**.
- Neue Rubrik **📣 Aus dem Club** hat in Heft 1 Inhalt (steht direkt nach dem Rückblick): Glückwunsch an Klaus (Geburtstag 17.12.2026, Geburtstagsblume
  Schoko-Kosmee), Artikel „Schoko-Kosmee: die Blume, die nach Schokolade duftet“ (Herkunft, Duft, in der Natur ausgestorben, Pflege, nur Zierpflanze) und
  Hinweis „🌱 Mein Garten → 🏡 Club-Garten ansehen“.
- Neuer Baustein für Berichte in den Rubriken Aus dem Club, Spenden & Engagement, Aus dem Archiv und Nachgekocht (Marke, Titel, Vorspann, Fakten, Abschnitte, Kasten).
- **Klammermarken (KC-CLUB-HEFT-KLAMMERMARKEN)**, Wunsch Hansi: „auf den Umschlag von hinten jeweils oben und unten genau in der Mitte die Position, wo die
  Heftklammern eingedrückt werden müssen … Die Markierung muss bei allen Magazinen an der gleichen Stelle sein.“ Auf den Druckbögen A4 quer (selbst drucken) trägt
  die Außenseite des ersten Bogens (Rückseite + Titel) auf dem Falz zwei weinrote Klammermarken (12 mm, mit Endstrichen) bei **52,5 mm von oben und von unten**,
  dazu kurze graue Falzmarken an Ober- und Unterkante und klein „Klammer“ auf der Rückseite. Feste Millimeter – bei jedem Heft dieselbe Stelle, unabhängig von
  Inhalt und Seitenzahl; frei vom Goldrahmen. Anleitung im Heft-Fenster nennt die Markierungen. Das A5-PDF für den Copyshop bleibt ohne Marken.

**Tests:** `tests/magazin-termine.test.mjs` (Weihnachtsessen, Nachbesprechung entfällt), `tests/magazin-aufbau.test.mjs` (Bericht, Club-Garten-Hinweis, Platz nach dem Rückblick), `tests/magazin-heft.test.mjs` (Klammermarken: Lage in mm, mittig auf dem Falz, nur erster Bogen). Rückweg: App 4.78.0.

## 4.78.0 – 2026-12-17 – 🌱 Ableger-Fenster: Blume mittig, Setzling größer (KC-CLUB-GEBBLUME-ABLEGER) · nur App · keine DB-Migration

Fund aus der Vorführung mit Test-Garten (Hansi 17.12.2026 „korrigieren und sofort einspielen“): In den Fenstern „hat Ableger gebildet“ und „Ein Geschenk für dich!“
stand die Blume links; der Setzling im Geschenk-Fenster war sehr klein. Jetzt mittig und etwas größer (140 px), Setzling eine Wachstumsstufe weiter gezeichnet.

**Tests:** `tests/gebblume-ableger.test.mjs` (erweitert). Rückweg: 4.77.0.

## 4.77.0 – 2026-12-17 – 🌱 Ableger der Geburtstagsblume verschenken (KC-CLUB-GEBBLUME-ABLEGER) · App + Server · DB-Migration (additiv)

Wunsch Hansi 17.12.2026 („nach 4 Monaten fragen, ob er von seiner seltenen Blume einen Ableger verschenken möchte … an alle oder einzelne zum Anhaken …
Info bei der Anmeldung … Ja, Nein, Später … als Setzling einpflanzen“), Konzept freigegeben: „Passt so, bauen und sofort einspielen, Aushilfen auch,
nein keine weiteren Ableger, freies Beet anlegen, nein kein Vogel“.
- **Geburtstagskind:** 120 Tage nach dem Säen beim Start „🌸 Deine … hat Ableger gebildet!“ – 🎁 Ja / ⏰ Später (in 7 Tagen wieder) / 🙂 Nein. Bis die Blume ein Jahr
  alt ist, zusätzlich im Eselsohr (🎂) „🌱 Ableger verschenken“. Auswahl: 👥 An alle (ohne Passive) oder einzeln anhaken – Mitglieder und Aushilfen, keine Gäste;
  je Blume höchstens ein Ableger je Person. „… hat deinen Ableger eingepflanzt“ 7 Tage in der Laufschrift; Ablehnungen erfährt niemand.
- **Beschenkte:** beim nächsten Start Fenster „🌱 Ein Geschenk für dich! … Pflanze ihn schnell in deinen Garten ein, damit der Ableger nicht verwelkt.“ –
  🌱 Ja / ⏰ Später / 🙂 Nein; 7 Tage Zeit, danach verwelkt er. Bis dahin auch in der Laufschrift (🌱 Einpflanzen).
- **Einpflanzen:** Setzling (halb gewachsen, blüht nach gut 3 Wochen) im eigenen **🌱 Ablegerbeet** – zählt nicht zu den 24 Plätzen (höchstens 12 Ableger);
  grünes 🌱-Band statt goldener 🎂-Schleife, Schild „🌱 Ableger von Klaus’ Geburtstagsblume 2026“, auch im Club-Garten. Ableger bilden keine weiteren Ableger.
- **Datenbank:** neue Tabelle `kc_club_garten_ableger` (RLS an, nur service_role, gespiegelt/gesichert); Grenze der Pflanzenliste 24 → 36. Server 4.77.0.

**Tests:** `tests/gebblume-ableger.test.mjs`. Rückweg: 4.76.0 (Tabelle darf bleiben).

## 4.76.0 – 2026-12-17 – 🌸 „Deine Geburtstagsblume blüht im Eselsohr“ in der Laufschrift (KC-CLUB-GEBBLUME-LAUFSCHRIFT) · nur App · keine DB-Migration

Frage Hansi 17.12.2026 „Weiß er, dass die Blume im Eselsohr ist?“ – bisher nur eine kurze Meldung nach dem Säen. Wunsch: „Laufschrift bauen“.
- Nur beim Geburtstagskind selbst: gelbe Meldung „🌸 Deine Geburtstagsblume blüht im Eselsohr“ mit Knopf **🌸 Ansehen** → Eselsohr öffnet direkt beim 🎂-Reiter.
- Bis 7 Tage nach dem Säen und nur, bis die Blume im Eselsohr angesehen wurde (gemerkt je Gerät); ✕ blendet für heute aus. Steht vorn wie die Geburtstage (id „geb:…“).
- Ist das Eselsohr ausgeschaltet, kommt kein Hinweis. Hilfe: „Deine Geburtstagsblume im Eselsohr“.

**Tests:** `tests/gebblume-laufschrift.test.mjs`. Rückweg: 4.75.0.

## 4.75.0 – 2026-12-17 – 🎨 Knöpfe in Nachrichten gut lesbar (KC-CLUB-SPRUNGKNOPF-KONTRAST) · nur App · keine DB-Migration

Fund Hansi 17.12.2026 (Bildschirmfoto Chat mit Klaus): „Kontrast stimmt nicht“ – der Knopf „💌 Deine Geburtstagskarte öffnen ›“ hatte in der eigenen (orangen)
Blase weiße Schrift auf hellem Grund (`.knopf` setzt nur den Hintergrund, die Schrift erbte Weiß aus der Blase). Jetzt haben alle Sprungknöpfe in Nachrichten
(`.na-sprung`) feste Farben: weißer Grund, weinrote Schrift und Rand (KC-CD) – in eigener und fremder Blase und im Dunkelmodus lesbar.

**Tests:** `tests/sprungknopf-kontrast.test.mjs`. Rückweg: 4.74.0.

## 4.74.0 – 2026-12-17 – 📖 Bedienungsanleitung Version 11, Karteikarten 4.8, Film „Der Kopf der Club-App“ neu (KC-CLUB-ANLEITUNG-V11) · nur App · keine DB-Migration

Wunsch Hansi 16.12.2026 („Bau die fehlenden Sachen auch noch“ – Nachtrag zu KC-CLUB-HILFE-4660; weiter gilt: nirgends Admin erwähnen).
- **Bedienungsanleitung V11** (`dokumente/Koecheclub-App_Anleitung_V11.pdf`, 83 Seiten, ersetzt V10 in „Dokumente“; V10 bleibt als Datei): alle Bilder mit der
  heutigen App neu aufgenommen (Beispieldaten), neuer **Teil 23 „Neu in Version 11“** – Register mit Symbolen, Erinnerung an den Dienst mit Kochjacke, Kommen und
  Gehen, Tauschbörse, Erstattung in einem Schritt, Kontoauszug, Parkausweis, Geburtstagskarte mit Danke, Garten, Streifenhörnchen, Club-Küche, Advent.
  Im Text kommt das Wort Admin nicht mehr vor (die Gruppen-Rolle heißt im Programm so).
- **Werkzeug `tools/anleitung`:** fester Tag (04.11.2026) für Browser-Uhr und Beispieldaten – die Bilder hängen nicht mehr vom Kalender ab (Advents-Schmuck);
  neue Start-Angebote (Film „Der Kopf“, „Warum diese App?“) gelten in den Beispieldaten als erledigt; `fotos11.mjs` für Teil 23.
- **Karteikarten Bilderrechner-Training V4.8** (85 Karten, Stand Kasse 16.12.2026) ersetzen V4.6 in „Dokumente“ (V4.6 bleibt als Datei).
- **Film „Der Kopf der Club-App“** mit der heutigen App neu erzeugt (3:29 Min., `?v=4`); Sprechertext unverändert.
- Nicht geändert: Kurzanleitung (3 Schritte) und Merkblatt „Die App hilft dir“ – geprüft, Inhalt stimmt weiter; keine Quelle im Repository.

**Tests:** `tests/app-vertrag.test.mjs` angepasst (V11, Karteikarten 4.8). Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.73.0.

## 4.73.0 – 2026-12-17 – 🎂 Geburtstage vorn in der Laufschrift mit 💬 Gratulieren (KC-CLUB-GEBURTSTAG-LAUFSCHRIFT) · nur App · keine DB-Migration

Wunsch Hansi 17.12.2026: „Heute wichtig steht zu weit unten. Das sieht man nicht sofort. Nimm es auch in die Laufschrift mit dem Gratulieren-Button“
und „Nur beim Geburtstagskind selber nicht in die Laufschrift“. Die Meldung „🎂 … hat heute Geburtstag“ gab es schon, aber weiß (unterste Stufe) – sie fiel hinter
die höchstens 7 Meldungen im Laufband und kam kaum dran.
- Stufe gelb statt weiß; Geburtstage fallen nie hinter die 7 und stehen gleich nach den roten Meldungen (nach dem Adventstürchen).
- Knopf **💬 Gratulieren** (Chat mit vorbereitetem Glückwunsch, wie bisher). Das Geburtstagskind sieht sich selbst nicht. ✕ blendet für heute aus.
- Läuft auch bei ausgeschalteter Info-Leiste (wie Adventstürchen und gemeinsame Karte). „Heute wichtig“ bleibt unverändert. Hilfe: „Geburtstage in der Laufschrift“.

**Tests:** `tests/geburtstag-laufschrift.test.mjs`. Rückweg: 4.72.0.

## 4.72.0 – 2026-12-17 – 🎂 Geburtstags-Zettel ab 0 Uhr an der Pinnwand (KC-CLUB-GEBURTSTAG-ZETTEL-0UHR) · nur Server · keine DB-Migration

Fund Hansi 17.12.2026: „Warum wird heute in der App nix angezeigt, dass Klaus Geburtstag hat“ – der Geburtstags-Zettel (KC-CLUB-GEBURTSTAG-PINNWAND, 2.134.0)
hing erst, wenn das Geburtstagskind selbst die App öffnete; Klaus war noch nicht drin. Wunsch: „Zettel um 0 Uhr automatisch aufhängen“.
- Neuer Stundenlauf `gebZettelLauf` (0–12 Uhr stündlich, danach Ruhe; Notaus beachtet): für jedes aktive Mitglied mit freigegebenem Geburtstag (`kc_club_freigaben`
  geburtstag = erlaubt) hängt um 00:04 Uhr der Zettel „🎂 Heute hat unser Clubmitglied … Geburtstag!“ – gleicher Kern `geburtstagZettel` → `clubZettelAushaengen`
  mit derselben Sperre (einmal je Mitglied und Jahr), also nie doppelt neben dem Aufhängen beim Öffnen. Abnehmen am Folgetag wie bisher.

**Tests:** `tests/geburtstag-zettel-0uhr.test.mjs`. Rückweg: Server 4.71.0.

## 4.71.0 – 2026-12-16 – 🧾 Kontoauszug einfach oder erweitert (KC-CLUB-KONTOAUSZUG-EINFACH) · nur App · keine DB-Migration

Wunsch Hansi 16.12.2026: „Der ganze Aufbau ist zu kompliziert für die Mitglieder mit zu vielen Zahlen und Vergleichen … in der Club-App unter Mein Stundenkonto
anbieten: einfache Version und erweiterte Version. Dann können die User wählen.“
- **Mein Stundenkonto** hat jetzt zwei Knöpfe: **🧾 Kontoauszug einfach** und **🔍 Kontoauszug erweitert**. Im Druckfenster lässt sich die Ansicht auch umschalten.
- **Einfach** (A4 hoch, eine Seite): drei Kacheln (Stunden insgesamt, Tage dabei, km eingereicht), ein Säulendiagramm „So viele Stunden an welchem Tag“,
  die Liste „Deine Einsätze“ (Tag, was, von–bis, Stunden) mit Summe und ein Danke-Satz. Keine Wunsch-/Soll-/Buchungsvergleiche.
  Gleiche Zahlen wie der erweiterte Auszug (Ist geprüft aus DP2); ⏳ noch nicht geprüfte Einsätze stehen grau da und zählen nicht in die Summe.
- **Erweitert**: der bisherige Kontoauszug wie in DP2 – unverändert. Drucken, PDF, Senden und Ablegen gehen bei beiden wie bisher.

**Tests:** `tests/kontoauszug.test.mjs` erweitert. Rückweg: App 4.70.0.

## 4.70.0 – 2026-12-16 – 📷 Die letzten zwei Blumenfotos: Königin der Nacht und Schwarze Tulpe (KC-CLUB-BLUMEN-FOTOS) · nur App

Nachtrag zu 4.69.0: Hansi hat die beiden Fotos selbst bei Wikimedia Commons geladen (der Server-Abruf war gesperrt). Jetzt haben alle 12 Geburtstagsblumen
ein echtes Foto: Königin der Nacht (Nachtkrabb, CC BY-SA 4.0), Schwarze Tulpe ‚Queen of Night‘ (Retired electrician, CC0). Rückweg: App 4.69.0.

## 4.69.0 – 2026-12-16 – 📷 Echte Fotos der seltenen Blumen (KC-CLUB-BLUMEN-FOTOS) · nur App · keine DB-Migration

Wunsch Hansi 16.12.2026: „Gibt es echte Fotos von den seltenen Blumen? … im Eselsohr ein Button ‚echtes Foto ansehen‘“ – „Fest in der App unter Fotos, nur für mich
und Fotos besorgen, damit das morgen bei Klaus schon klappt.“
- **10 von 12** Geburtstagsblumen bekommen ein echtes Foto von Wikimedia Commons (Königin der Nacht und Schwarze Tulpe folgen – Download bei Wikimedia gesperrt; Knopf erscheint nur, wenn ein Foto da ist) (freie Lizenzen, Fotograf und Lizenz laut Dateiseite) fest in der App: `lib/blumen/<art>.jpg`
  (verkleinert auf 900 px, 60–150 KB, nur beim Antippen geladen). Unter jedem Foto „📷 Foto: <Fotograf> · <Lizenz> · Wikimedia Commons“ (Link zur Dateiseite).
- **Admin:** unter Fotos → Alben die Kachel „🌸 Seltene Blumen 🔒“ (nur `ICH.admin`) mit allen Fotos. Nichts davon im gemeinsamen Club-Fotoalbum.
- **Geburtstagskind:** „📷 Echtes Foto“ an der eigenen Geburtstagsblume im Eselsohr (🎂-Reiter) und an der Pflanze in „🌱 Mein Garten“. Hilfe ergänzt.

**Tests:** `tests/blumen-fotos.test.mjs`. Rückweg: App 4.68.0.

## 4.68.0 – 2026-12-16 – 🍽️ Restaurant-Besuch 16.01.2027: Termin in der Laufschrift, eigene Speisekarte ab drei Tage vorher (KC-CLUB-RESTAURANT-ESSEN, KC-CLUB-RESTAURANT-LAUFBAND) · nur App · keine DB-Migration

Wunsch Hansi 16.12.2026 (Foto der handgeschriebenen Liste „Essen am 16.01.2027“): „Die gewählten Essen den Mitgliedern zuordnen … in die App einbauen und den
Mitgliedern an dem Tag des Restaurant-Besuchs nochmals anzeigen.“
- **Vom 13. bis 16.01.2027** (ab drei Tage vorher, Berliner Zeit) zeigt die App beim ersten Start einmal das Fenster **„Deine Speisekarte für Samstag“**
  (am Vortag „für morgen Abend“, am Tag selbst „für heute Abend“): oben das Logo von Panhoffs Tenne, dann „Hallo <Vorname>, am Samstag, 16.01., um 18 Uhr gehen wir
  ins Restaurant **Panhoffs Tenne**. Du hast gewählt:“ und die eigene Wahl wie auf einer Speisekarte (Vorspeise / Hauptgang / Nachtisch, Name und
  Beschreibung), zum Schluss „Wir wünschen dir einen guten Appetit und einen angenehmen Abend.“
- **Von selbst nur einmal je Gerät** – wer sie am 13. gesehen hat, bekommt sie am 14.–16. nicht noch einmal. **Wieder aufrufen:** in denselben Tagen steht
  auf der Startseite (bei „Wichtig“) die Zeile **„🍽️ Deine Speisekarte für Samstag – Panhoffs Tenne“**; antippen öffnet die Karte, so oft man will.
- **Laufschrift (KC-CLUB-RESTAURANT-LAUFBAND):** bis einschließlich 16.01.2027 steht im Info-Laufband „🍽️ Essen gehen in Panhoffs Tenne – Sa. 16.01., 18 Uhr, Stockum“ (am Vortag „Morgen Abend: …“, am Tag „Heute Abend: …“). Antippen öffnet die eigene Speisekarte – jederzeit,
  auch Wochen vorher. Wer nicht auf der Liste steht, liest „Für dich ist bisher kein Essen vorbestellt … sag bitte gleich Bescheid“. Gäste sehen die Meldung nicht.
- Bezeichnungen und Beschreibungen wörtlich aus der Speisekarte des Restaurants (Oktober 2026, PDF von Hansi), z. B. „Bäckchen“ = Irisches Ochsenbäckchen,
  „Madagascar“ = Madagaskar-Pfännchen, „Eis m. heißen Kirschen“ = Heiß auf Eis mit heißen Kirschen. Abweichende Beilagen von der Liste stehen dabei
  (Kutter-Pfännchen mit Bratkartoffeln, Rumpsteak mit Bratkartoffeln bzw. Kroketten).
- Zuordnung über den Vornamen aus der App (Winnie = Willfried, Chrissi = Christina). 16 Mitglieder stehen in der Liste (`RE_ESSEN` in app.js);
  wer nicht darin steht, bekommt kein Fenster. Leere Gänge werden weggelassen.
- Merker je Gerät (`kc_club_restaurant_essen`), kein Server. Wartet wie die Weihnachtskarte, bis die Startseite frei ist. Eintrag in „Was kann die App?“.
- Logo: `bilder/panhoffs-tenne-logo.webp` (aus der Speisekarte des Restaurants, 640 px).
- Nachtrag 16.12. (zweites Foto von Hansi, verdeckte Namen): Schweinefiletgeschnetzeltes mit Rösti = Steven, Rumpsteak mit Kroketten = Leon.

**Tests:** `tests/restaurant-essen.test.mjs`. Rückweg: App 4.67.0.

## 4.67.0 – 2026-12-16 – 🎂 Geburtstagsblume ein Jahr lang im Eselsohr (KC-CLUB-ESELSOHR-GEBURTSTAGSBLUME) · nur App · keine DB-Migration

Wunsch Hansi 16.12.2026: „Baue noch ein, dass man seine Geburtstagsblume im Eselsohr immer ansehen kann, ein Jahr lang, etwas größer und schöner als im Garten.
Mit Schild und Schleife.“
- Auf der Rückseite des Kopfes (Eselsohr) erscheint vorn der Reiter **🎂 Geburtstagsblume**, solange die eigene Geburtstagsblume (KC-CLUB-GEBURTSTAGSBLUME, Feld `geb`)
  höchstens 365 Tage alt ist; danach verschwindet er von selbst. Daten aus dem Garten-Zwischenspeicher – keine Abfrage.
- Groß gezeichnet (wie im Garten, in der aktuellen Wachstumsstufe), oben eine große goldene Schleife, funkelnde ✨ (nicht bei „ohne Animationen“), darunter ein
  Holzschild mit Pfosten: „🎂 Geburtstagsblume · <Blume> · für <Vorname> · Geburtstag <Datum>“, Beschreibung und Stand; unten „hier noch N Tage zu sehen“ und
  „🌱 Im Garten ansehen“. Der Reiter erscheint sofort nach dem Säen (Reiterleiste wird beim Wechsel neu gebaut). Hinweis nach dem Säen und Hilfe ergänzt.

**Tests:** `tests/eselsohr-geburtstagsblume.test.mjs`. Rückweg: App 4.66.0.

## 4.66.0 – 2026-12-16 – 📖 Hilfe, Twinkey, Lupe und Erklär-Videos passend zu 3.69.0–4.65.0 (KC-CLUB-HILFE-4660) · nur App · keine DB-Migration

Wunsch Hansi 16.12.2026: „Es gibt sehr viele Änderungen in der Club App … Prüfe alle Änderungen und passe alle Beschreibungen an, sämtliche Handbücher, Videos,
Kurzanleitungen, Lupe, Twinkey usw. Alles muss auf den neuesten Stand gebracht werden. Aber nirgends etwas von Admin erwähnen und schreiben.“
Geprüft: alle Versionen 3.69.0–4.65.0 (CHANGELOG, Code); jede genannte Beschriftung gegen das Programm abgeglichen (Test).
- **Falsch, korrigiert:** Geburtstags-Vogel („kommt, wenn jemand aus dem Club Geburtstag hat“ → nur beim Geburtstagskind; Video „Effekte & Wetter“ und Hinweis in den
  Einstellungen) · Mein Garten „eine von 20 Pflanzen“ → 21 · Weihnachtskarte versprach einen Schalter, den Mitglieder nicht haben · Erstattung: Antrag geht an Kassenwart
  **und** Clubsprecher, eine Position braucht kein „Position hinzufügen“ · Dienst-Erinnerung (jetzt Vorabend ab 17 Uhr **und** Morgengruß, als Push) · Pläne
  Weihnachtsmarkt (1 Blatt / 2 Blätter breit, nur einen Tag drucken) · Schilder-Video nutzte eine Vorlage, die es nicht mehr gibt (`bar` → `wm_bar`) · Kassen live
  (Tag-/Kassenwahl, Filter, Umsatz mit Pfand/Helfer/Personal, Auslastung).
- **Ergänzt:** Register mit Symbolen (Zahl nur am gewählten Register), „Zurück“ (große Fenster, zweimal zum Beenden), Morgengruß mit Kochjacke (Sa/So rot, sonst weiß)
  und Fenster am Diensttag, Ist-Zeiten (zwei Fragen, Notiz, km erfassen), Mein Dienst (Tauschbörse), Dienst an-/abmelden (Uhrzeit eintippen, nachtragen, ändern),
  Mitgliedsausweis ohne Netz, Zeit ohne Einsatz („Wofür?“), Sammel-Mail mit Anhängen, Parkausweis/Anlieferschein, Adventskalender (Fenster beim Öffnen),
  gemeinsame Karte, Schilder (Format & Symbol), Druckordner (Eigene Datei), Geburtstags-Vogel (Karte, Samentütchen), Club-Garten (Beet Geburtstagsblumen).
- **Neue Hilfen:** Dienst tauschen: die Tauschbörse (Freigabe) · Schon Feierabend? Wenn das Gehen noch fehlt (Freigabe) · Deine Karte vom Club: ansehen und Danke sagen ·
  Club-Küche: Magazin lesen und mitmachen (Freigabe) · Clubleitung: Mitgliederliste mit Kennzeichen, Anfahrt zum Markt in echten km.
- **„Nirgends Admin“ (Wunsch Hansi):** In allen Hilfen, Twinkey-Antworten und Video-Texten für Mitglieder und Clubleitung kommt das Wort nicht mehr vor (u. a. Buchungsliste,
  Aktentasche, Sitzungs-Aufgaben, Eingangskorb, Sicherheits-Check, Mein Ordner, Notfallkontakt, Installations-Videos, Rätsel). Verwaltungs-Werkzeuge (Meldungen ankreuzen,
  Weiteres Gerät, Wer ist am Stand?, Finanzbericht, Kassen-Karten) werden nicht erklärt. **Bewusst geblieben:** die Rolle „👑 Gruppen-Admin“ einer Chat-Gruppe (heißt im
  Programm so – eine Umbenennung wäre eine Programmänderung) und die älteren, nur für diese Rolle sichtbaren Einträge samt eigenem Video (Vertrag: nichts Freigegebenes
  entfernen; Mitglieder sehen sie nie). „Kassen live“ und „Aufbau-Check“ bleiben als Hilfen bestehen, beschreiben den Weg aber über „Zeig mir wo“.
- **Twinkey:** 18 neue Fragen, 5 Antworten berichtigt; passende Videos zu den neuen Hilfen. **Lupe:** 20 neue Treffer (auch per 🎤), Freigaben und Clubleitung nur mit
  Recht; Stichwort „Anlieferschein“. **„?“ je Bereich:** Dienstplan und Erstattung zeigen die neuen Hilfen.
- **Erklär-Videos (nur zeigen, nichts einstellen):** neue Fassungen von Mein Dienst (Erinnerung mit Kochjacke, Tauschbörse), Erstattung, Benachrichtigungen, Oberfläche,
  Effekte & Wetter, Archiv, Privatsphäre, Rätsel, Installieren, Link & Code, Büro im Alltag.

**Tests:** `tests/hilfe-4660.test.mjs` (CI). Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 4.65.0.

## 4.65.0 – 2026-12-16 – 🐦 Vogel nennt auch das Samentütchen (KC-CLUB-GBV-SAMENTUETE) · nur App · keine DB-Migration

Wunsch Hansi 16.12.2026 („Bringt der Vogel alles morgen, die Karte, das Samentütchen usw.“ – „Ja, Vogeltext erweitern“): Ist die Geburtstagskarte da und das
Geburtstagsgeschenk (KC-CLUB-GEBURTSTAGSBLUME) noch nicht gesät, sagt der Vogel „💌 Deine Geburtstagskarte vom Club ist da – und 🎁 ein Samentütchen für eine
ganz seltene Blume!“. Der Knopf öffnet wie bisher die Karte, dort stehen „🙏 Danke an alle sagen“ und „🎁 Dein Geburtstagsgeschenk“. Schon gesät → Text wie bisher.

**Tests:** `tests/gbv-karte.test.mjs` erweitert. Rückweg: App 4.64.0.

## 4.64.0 – 2026-12-16 – 🎂 Geburtstagsgeschenk: eine seltene Blume für „Mein Garten“ (KC-CLUB-GEBURTSTAGSBLUME) · App + Server · keine DB-Migration

Wunsch Hansi 16.12.2026: „Klaus soll wählen, welches Geburtstagsgeschenk er möchte … ein Samentütchen für eine ganz seltene Blume, die er in seinem Garten säen kann“ –
„Passt so, bau es ein für alle Geburtstage, und noch mehr seltene Blumen dazu. Und Frist 5 Tage zum Aussäen. Die Blume muss immer als Geburtstagsblume erkennbar sein.“
- **12 seltene Blumen** (nur als Geschenk, nie im normalen Samentütchen): Edelweiß, Blauer Himalaya-Mohn, Frauenschuh, Schachbrettblume, Enzian, Königin der Nacht,
  Schwarze Tulpe, Lotusblume, Paradiesvogelblume, Schokoladen-Kosmee, Passionsblume, Jadewein – je mit eigener Zeichnung und kurzer Beschreibung, 6 Wochen bis zur Blüte.
- **Für alle Geburtstage, Frist 5 Tage:** Am Geburtstag und bis zu 5 Tage danach (gleiche Rechnung wie beim Geburtstags-Vogel, `gbvTageNach`) eine Blume je Geburtstag;
  Geburtsdatum direkt aus `kc_core_people` (auch nicht freigegebene Geburtstage – nur das Geburtstagskind sieht sein Geschenk). Kostet kein Samentütchen.
  Neue Aktion `garten_geschenk_saeen` (auch Aushilfen, Garten-Paket); `garten_*` liefert `geschenk` {tag, rest, genommen} mit. Protokoll `garten_geburtstag_gesaet` (Art, Tag).
- **Angebot:** Knopf „🎁 Dein Geburtstagsgeschenk“ auf der eigenen Geburtstagskarte; ohne Karte bringt der Vogel das Geschenk („🎂 Aussuchen“); goldener Knopf oben in
  „🌱 Mein Garten“; einmal am Tag ein Start-Hinweis mit Restfrist („nur noch heute“).
- **Immer erkennbar:** goldenes Band mit Schleife und 🎂 am Topf (jede Stufe), goldener Rahmen, Zeile „🎂 Geburtstagsblume <Jahr>“ (Pflanze trägt `geb` = Geburtstag);
  im Club-Garten eigenes Beet „🎂 Geburtstagsblumen“. Hilfe-Eintrag „Geburtstagsgeschenk: eine seltene Blume für deinen Garten“.

**Tests:** `tests/geburtstagsblume.test.mjs`; `garten`, `gbv-karte`, `hoernchen` angepasst. Rückweg: App/Server 4.63.0 (gesäte Geburtstagsblumen bleiben als Daten liegen).

## 4.63.0 – 2026-12-16 – 💌 Geburtstagskarte um 0 Uhr automatisch + 🙏 „Danke an alle“ (KC-CLUB-GK-AUTO, KC-CLUB-GK-DANKE) · App + Server · keine DB-Migration

Wunsch Hansi 16.12.2026: „Bau das automatische Versenden um 0 Uhr ein und in die Karte sofort einen Button Danke – wenn der geklickt wird, soll sofort ein Dank an
die Mitglieder verschickt werden. Mit einem Spruch … Manchmal Vorschlag.“
- **Automatisch um 0 Uhr (KC-CLUB-GK-AUTO):** Eine gemeinsame **Geburtstagskarte**, die am Geburtstag noch offen ist, geht im Stundenlauf um 00:04 Uhr raus
  (spätere Läufe desselben Tages holen nach). Erst „gesendet“ markieren (nur wenn noch offen – nie doppelt neben dem Knopf), dann eine Nachricht im Namen des
  Starters ins Zweiergespräch: „🎂 Alles Gute zum Geburtstag, Klaus! 💌 Deine Geburtstagskarte vom Köcheclub ist da – N haben unterschrieben.“ mit dem Knopf
  „💌 Deine Geburtstagskarte öffnen“ (Sprung `#zu=gebkarte`). Das Bild zeichnet die App des Geburtstagskinds (wie beim Vogel). Klappt die Nachricht nicht → Karte wieder offen.
  Der Knopf „💌 Jetzt an … schicken“ bleibt unverändert (mit Bild im Chat).
- **Danke (KC-CLUB-GK-DANKE):** In „💌 Deine Karte vom Köcheclub“ (Vogel, Knopf) statt „Danke! 😊“ (schloss nur) jetzt **„🙏 Danke an alle sagen“**: Vorschlag aus 10 Sprüchen
  (zufällig, „🔀 Anderer Vorschlag“, änderbar, höchstens 300 Zeichen) → geht als Nachricht ins Zweiergespräch mit jedem, der unterschrieben hat. Einmal je Karte,
  danach „✅ Dein Dank ist verschickt“. Protokoll `gk_danke` nur Karte und Zahlen. Auch Aushilfen dürfen sich bedanken.

**Tests:** `tests/gk-auto-danke.test.mjs`, `tests/gk-erinnern.test.mjs` angepasst. Rückweg: App/Server 4.62.0.

## 4.62.0 – 2026-12-16 – 🧑‍🍳 Gemeinsame Karte: Aushilfen können unterschreiben (KC-CLUB-GK-AUSHILFE) · App + Server · keine DB-Migration

Fund Hansi 16.12.2026 (WhatsApp von Leon): „Ich hatte schon mehrmals drauf geklickt zum Gratulieren, aber jedes Mal steht dort, dass ich nur eine Aushilfe bin.“
Ursache: Aushilfen werden beim App-Start nach der gemeinsamen Karte gefragt (`gkOffenFuer` und der `gk_*`-Abschnitt lassen Aushilfen zu), aber
`gk_gemeinsam_liste` und `gk_unterschreiben` fehlten im Aushilfen-Paket von `ZUGANG_AKTIONEN` (App und Server) → „🔒 Das ist für Aushilfen nicht freigeschaltet.“
- Beide Aktionen stehen jetzt im Aushilfen-Paket (App und Server gleich). Starten, verschicken, verlängern, erinnern bleibt bei Mitgliedern/Leitung.
- Einmalig per Hand (Auftrag Hansi 16.12.2026): Leon und Ruth (beide Aushilfe) auf die offene Geburtstagskarte eingetragen; Protokoll `gk_unterschrift_nachgetragen` (nur Karte und Zahl).

**Tests:** `tests/gk-aushilfe.test.mjs`. Rückweg: App/Server 4.61.0.

## 4.61.0 – 2026-12-16 – 🔔 Gemeinsame Karte: erinnern und Frist verlängern (KC-CLUB-GK-ERINNERN) · App + Server · keine DB-Migration

Wunsch Hansi 16.12.2026: „Die Karte ist geschlossen. Schalte sie noch frei bis heute 22.00 Uhr und bau die Erinnerung für die ein, die noch nicht unterschrieben haben.“
- **🔔 Die N erinnern, die noch fehlen** (nur wer die Karte gestartet hat): Push + E-Mail genau an die Mitglieder aus „Fehlt noch“ – nie an das Geburtstagskind,
  nur vor Fristende, nach Bestätigung, höchstens einmal je Stunde. Protokoll `gk_erinnert` nur mit Karte, Zahl und Versand.
- **⏰ Frist verlängern / wieder öffnen** (Starter oder Admin, wie Verschicken): Datum und Uhrzeit (deutsche Zeit), in 10 Minuten bis 90 Tage. Ist die Frist um,
  steht im Fenster „⌛ Die Frist zum Unterschreiben ist abgelaufen“.
- Einmalig per Hand (16.12.2026, Auftrag Hansi): die offene Geburtstagskarte (Frist 15.12., 23:59 Uhr) bis 16.12., 22:00 Uhr verlängert (nur Spalte `bis`).

**Tests:** `tests/gk-erinnern.test.mjs`. Rückweg: App/Server 4.60.0.

## 4.60.0 – 2026-12-16 – 🕓 Gemeinsame Karte: „Fehlt noch“-Liste für den Starter (KC-CLUB-GK-FEHLT-NOCH) · App + Server · keine DB-Migration

Wunsch Hansi 16.12.2026: „Wer fehlt noch auf der Karte für Klaus?“ – „Fehlt-noch-Liste nur für den Starter.“
- Im Fenster der gemeinsamen Karte steht unter den Unterschriften **„🕓 Fehlt noch: N“** (aufklappbar, mit Namen) – sind alle dabei: „✅ Alle aktiven Mitglieder haben unterschrieben“.
  Im Karten-Fenster des Mitglieds zusätzlich „· N fehlen noch“.
- **Nur wer die Karte gestartet hat** bekommt die Liste vom Server – nicht Admin, nicht die übrige Clubleitung, nie das Geburtstagskind.
- Gezählt werden die aktiven Mitglieder ohne das Geburtstagskind. Fehlversuche werden weiterhin nicht erfasst; nichts wird gespeichert oder gesendet.

**Tests:** `tests/gk-fehlt-noch.test.mjs`. Rückweg: App/Server 4.59.0 bzw. 4.57.0.

## 4.59.0 – 2026-12-15 – 🎄 Weihnachtskarte an Heiligabend, 1. und 2. Weihnachtstag (KC-CLUB-WEIHNACHTSKARTE) · nur App · keine DB-Migration

Wunsch Hansi 15.12.2026: „Wenn jemand an Heiligabend oder am 1. und 2. Weihnachtstag die App öffnet, eine Weihnachtskarte mit persönlichem Text und
persönlicher Ansprache“. Texte von Hansi freigegeben (ohne „Darauf bin ich stolz“, ohne Einsatz-Zahlen), neutrale Anrede („Frohe Weihnachten, <Vorname>!“
bzw. „Schöne Feiertage, <Vorname>!“), Unterschrift nur „Hansi“.
- 24./25./26.12. (Berliner Zeit) beim ersten Start des Tages einmal die Karte des Tages; Merker je Gerät und Tag (`kc_club_weihnachtskarte`), kein Server.
- Wartet wie der Advents-Gruß, bis die Startseite frei ist (Chat/Fenster offen → beim Zurückkehren zur Startseite).
- Club-Design: weinroter Kopf mit Kochmütze, Tagessymbol 🎄/🌟/❄️ und leise fallendem Schnee (steht bei „Bewegung reduzieren“ still); dunkles Thema lesbar.
- Abschaltbar zusammen mit den Advents-Meldungen (`meldungAn("a_advent")`). Nur der Vorname wird verwendet. Eintrag in „Was kann die App?“.

## 4.58.0 – 2026-12-15 – 🧹 Fehlerbericht ohne Schein-Fehler: keine „Startzeit“ nach Stunden im Hintergrund, Programmteile laden bei Netzaussetzer selbst neu (KC-CLUB-START-PAUSE-NICHT-MESSEN, KC-CLUB-TEIL-NEU-VERSUCHEN) · nur App · keine DB-Migration

Fund Hansi 15.12.2026 beim Durchsehen des Fehlerberichts („beides abstellen und einspielen“):
- **„Messung ungültig“ (start_melden, 2×):** Die App lag vor dem Fertigwerden 4 bzw. 4½ Std. im Hintergrund; die gemessene „Startzeit“ war
  unsinnig lang, der Server lehnte sie ab (Grenze 600 s) und sie stand als Fehler im Bericht. Jetzt: ab 600 s wird weder gemeldet noch im
  Startzeit-Protokoll gespeichert (`START_MESS_MAX_MS`, gleich der Server-Grenze). Spur „geöffnet“ und App-Info laufen unverändert weiter.
- **„script nicht geladen: hilfe.js / rueckseite.js / kundenpreisliste.js“ (3×):** kurze Netzaussetzer nach vielen Stunden offener App.
  `teilLaden()` versucht es jetzt **zweimal** selbst neu (nach 1,5 s und 4 s, nur mit Netz), bevor das Mitglied „gleich noch einmal tippen“ soll.
  Der allgemeine Lade-Wächter in index.html meldet Programmteile (`teile/*.js`) nicht mehr selbst – endgültiges Scheitern meldet `teilLaden()`
  wie bisher als „Programmteil nicht geladen“. Bilder, Stile und andere Skripte werden weiter gemeldet.

## 4.54.0 – 2026-12-13 – 🧾 Kassen live: „Meldungen warten auf dem Mini-PC“ als veraltet markiert, wenn der Mini-PC still ist (KC-CLUB-KASSEN-RUECKSTAND-VERALTET) · nur App · keine DB-Migration

Fund Hansi 12.12.2026, 21:28: Der Mini-PC am Weihnachtsmarkt meldete sich seit 17:51:53 nicht mehr (❌ richtig angezeigt), die Zeile
„Meldungen warten auf dem Mini-PC – 1 noch nicht hochgeladen“ stand trotzdem ✅ grün. Die Zahl stammt aus der letzten Meldung des Mini-PCs und war 3½ Std. alt.
13.12. „einbauen und Bündel mitnehmen“ (zusammen mit dem Stempel-Wächter im Kassen-Programm, Kasse #193).
- Meldet sich der Mini-PC länger als 5 Min. nicht, ist die Zeile gelb und zeigt „⚠️ Stand 17:51, veraltet“ (Regel 11: veraltete Messdaten sichtbar markieren, unbekannt nie grün).
- Sonst unverändert: bis 50 wartende Meldungen grün, darüber gelb.
- Bündel geprüft: keine offenen Pull Requests anderer Sitzungen.

**Tests:** `tests/kassen-live.test.mjs` prüft frisch/grün, großer Rückstand/gelb, Mini-PC still/gelb mit Uhrzeit.

## 4.53.0 – 2026-12-13 – 🎂 Büro: eigener Geburtstag bleibt verborgen (KC-CLUB-BUERO-FESTE-OHNE-SELBST) · nur Server · keine DB-Migration

Wunsch Hansi 13.12.2026 (Bildschirmfoto Büro, „1 Glückwunsch“): „Diesen Geburtstagsgruß darf Klaus nicht sehen.“ Ursache: `buero_feste` zeigte jedem
im Büro auch den **eigenen** Geburtstag (sogar ohne Freigabe) – das Geburtstagskind sah die Erinnerung und die Überraschung war dahin.
- Das Büro zeigt den eigenen Geburtstag und das eigene Club-Jubiläum nie mehr: Schreibtisch „Glückwunsch“, Bildschirm, „🎉 Heute“, Geburtstage & Jubiläen,
  Freud & Leid. Alle anderen Geburtstage/Jubiläen und die Freigabe-Regeln bleiben unverändert.
- Außerhalb des Büros (Startseite, eigener Geburtstagsgruß/-vogel) ändert sich nichts.

**Tests:** `tests/buero-feste-ohne-selbst.test.mjs`, `tests/app-vertrag.test.mjs` (Test 178 angepasst). Rückweg: Server 4.52.0.

## 4.52.0 – 2026-12-12 – 👤 Nachricht an Mitglieder: auch an sich selbst (KC-KASSE-MITGLIEDER-NACHRICHT-SELBST) · nur Server · keine DB-Migration

Fund Hansi 12.12.2026 (Bildschirmfoto 17:20): „Kassen live → An Mitglieder“, nur sich selbst angekreuzt → „Bitte Empfänger auswählen.“
Ursache: die Empfänger werden mit den Chat-Regeln aufgelöst, und die nehmen den Absender immer heraus. An der Kasse meldet er sich aber selbst an.
- Der Absender bekommt die Nachricht jetzt, wenn er sich selbst angekreuzt hat oder zu einem gewählten Amt, der Clubleitung oder der
  gewählten Gruppe gehört. „Heute im Dienst“ schloss ihn schon vorher nicht aus. Chat und Terminanfragen bleiben unverändert.

**Tests:** `tests/kassen-live.test.mjs` (Absender selbst gewählt, über Amt/Clubleitung/Gruppe; Chat-Regel unverändert). Rückweg: Server 4.51.0.

## 4.51.0 – 2026-12-12 – 📈 Kassen-Statistik: Auslastung neben der Antwortzeit (KICC-F-118, KC-CLUB-KASSEN-AUSLASTUNG) · App + Server · DB-Migration im Repo Kasse

Wunsch Hansi 12.12.2026 nach dem Markttag 11.12.: Spitzen von 90 s um 12 Uhr und 105 s um 17 Uhr – im Hauptbetrieb 18–19 Uhr dagegen unter 2,2 s bei bis zu
67 Buchungen je Stunde und Kasse. War es die Auslastung oder die Technik? Reiter **„📈 Statistik“** in Kassen live zeigt jetzt zusätzlich:
- **Buchungen je 5 Minuten** als Balken im selben Zeitdiagramm wie die Antwortzeit (je Kasse, alle Kassen gleich skaliert). Nur die Anzahl – keine Beträge, Artikel oder Namen.
- **🐢 Langsame Momente:** Liste aller Fenster mit Spitzen-Antwortzeit ab 3 s oder mit Zeit „weg“ – Uhrzeit, Kasse, Spitze, weg, Zahl der Buchungen, Betrieb viel/wenig.
- **Tages-Fazit als Ampel** oben: 🟢 „schnell auch bei Stoßbetrieb“ · 🟡 „langsam bei viel Betrieb → Auslastung“ · 🔴 „langsam ohne viel Betrieb → WLAN oder Mini-PC prüfen“ ·
  ⚪ unbekannt. „Viel Betrieb“ misst sich am eigenen Tag: ab halb so vielen Buchungen wie im stärksten Fenster (alle Kassen), mindestens 3 je 5 Min.
  Unbekannt ist nie grün (Regel 11): ohne Buchungszahl (Mini-PC noch nicht aktualisiert, ältere Tage) oder ohne Antwortzeit steht ⚪ „keine Aussage“ da.
- **Quelle:** Die Buchungszahl zählt der Mini-PC (Repo Kasse, `kassen-statistik.js`) nach Bon-Zeit; die Stand-Brücke lädt sie mit hoch (Spalte `buchungen` in
  `kc_kassen_statistik_fenster`, Migration `20261212_kc_kassen_statistik_buchungen.sql` im Repo Kasse). Fehlt die Spalte noch, liest der Server ohne sie –
  die Statistik bleibt sichtbar, die Buchungszahl ist dann „unbekannt“.
- Der geteilte Zeichenblock (`kstBuchZahl` … `kstFazitHtml`) steht direkt hinter `kstTageHtml` und wird in den PC-Manager kopiert (Gleichheitstest im Repo Kasse).

**Tests:** `tests/kassen-live.test.mjs` (Beispiel 11.12. nachgestellt: zwei langsame Momente bei wenig Betrieb → 🔴; nur bei viel Betrieb → 🟡; schnell → 🟢;
ohne Buchungszahl/Antwortzeit → ⚪, nie grün; Balken je Fenster; Server liest `buchungen` mit Rückfall). Rückweg: App/Server 4.50.0 (Spalte kann bleiben).
## 4.49.0 – 2026-12-11 – 👤 Nachricht an Mitglieder – erscheint, wenn sie sich an der Kasse anmelden (KC-KASSE-MITGLIEDER-NACHRICHT) · App + Server · keine DB-Migration

Wunsch Hansi 11.12.2026: „Baue ein in die Kasse, dass ich Mitgliedern eine Nachricht senden kann, wenn sie sich an der Kasse anmelden. Nachricht auf Kasse
geht schon, aber jetzt noch speziell an Mitglieder einzeln, alle, Gruppen usw. … Nachricht aus PC-Manager und Club App.“ Konzept: Kasse `KONZEPT_MITGLIEDER_NACHRICHT.md`.
- **Kassen live → „💬 Nachricht an die Kassen und an Mitglieder“** (nur Admin + Kassenwart wie bisher): Wahl „🖥️ An die Kasse – sofort“ (unverändert) oder
  „👤 An Mitglieder – beim Anmelden an der Kasse“ mit 👥 Alle, die sich anmelden · 🏛️ Clubleitung (Vorstand-Kennzeichen) · 🎖️ Ämter · 📅 Heute im Dienst (DP2-Plan) · eigene Gruppe
  (nur als Teilnehmer, nur die Mitgliederliste) · einzelne Personen (Suche). „Wartet“: nur heute / 1 / 3 / 7 / 14 Tage, danach verschwindet sie still.
- **Server `kassen_nachricht`** nimmt optional `an` an, löst die Empfänger wie der Chat-Versand auf (`empfaengerAufloesen`, `zielPersonen`) und schickt der Kasse
  **nur Mitgliedsnummern** (`an:{nr:[KC-…]}` bzw. `an:{alle:true}`), Absender als Rolle („Kassenwart“/„Clubleitung“), nie Namen. Persönliche Nachrichten gehen an
  alle gekoppelten Kassen (der Empfänger kann sich an jeder anmelden). Wer keine Mitgliedsnummer hat, wird gezählt und gemeldet; keiner → 409 statt still nichts.
- **Datenschutz:** persönliche Nachrichten stehen **ohne Text** im Protokoll (`kc_club_audit`) und in „Kassen live“ – dort nur „persönlich an N Mitglieder“ bzw. „gelesen · für <Pseudonym>“.
- Braucht die Kasse ab `kc-kassen-nachricht.js` 1.1.0 (Repo Kasse). **Reihenfolge: Kasse zuerst einspielen** – eine ältere Kasse (1.0.0) kennt das Feld `an`
  nicht und würde die persönliche Nachricht sofort wie eine Nachricht an die Kasse zeigen, egal wer angemeldet ist.

**Tests:** `tests/kassen-live.test.mjs` (Empfänger, nur Nummern, Protokoll ohne Text, Ablauf, Oberfläche). Rückweg: App/Server 4.48.0.
## 4.48.0 – 2026-12-11 – 🐿️ Streifenhörnchen füttern (KC-CLUB-HOERNCHEN) · App + Server · DB-Migration `20261211_kc_club_hoernchen.sql` · erst nur für Hansi (Test) · gebündelt mit „IT eingerichtet“ (KC-CLUB-GRUND-IT)

Wunsch Hansi 11.12.2026: „Bei 30 Besuchen oder als Belohnung bekommt man 3 Walnüsse geschenkt. Dann die Frage, ob man damit ein Streifenhörnchen füttern
möchte … ein ganz süßes Hörnchen … dreht sich nach vorne und sagt: Hast du was zu essen für mich?“ Konzept `docs/KONZEPT_STREIFENHOERNCHEN.md`, Bild nach Hansis Vorlage.
- **Nüsse:** je 30 „Tage dabei“ (Antwort 1), je besondere Tat (dieselben wie im Garten) und als Geschenk der Clubleitung (Antwort 3) je 3 Walnüsse.
  Wer schon lange dabei ist, bekommt zum Start einmal 3 – nicht alle verpassten.
- **Ablauf:** Karte „Für dich gibt es 3 Walnüsse … Möchtest du damit ein Streifenhörnchen füttern?“ → nach 5–20 s (Antwort 4) läuft das Hörnchen durchs Kopfbild,
  bleibt stehen, dreht sich um: „Hast du was zu essen für mich?“ → antippen öffnet die Bühne (Antwort 2: beides) → die Nüsse fliegen in seine Hand, es knabbert
  (Knabber-Geräusch im Browser erzeugt, nur mit Ton an – Antwort 5), Herzchen, „Mmmh, danke! Bis bald!“. Bei „Später“ bleiben die Nüsse im Vorrat:
  neue Kachel **🐿️ Streifenhörnchen** (Meins). Clubleitung: „🎁 Nüsse verschenken“. Geht ein anderes Fenster auf, verschwindet das Hörnchen und kommt danach wieder.
- **Sparsam:** keine neue Tabelle und keine eigene Start-Abfrage – die Tage zählt „Mein Garten“ (`garten_tag`, einmal am Tag), die Antwort bringt die Nüsse mit.
  Drei Zähler an `kc_club_garten` (nur additive Spalten, RLS/Rechte/Spiegel unverändert). Neues Teil `teile/hoernchen.js` wird nur bei neuen Nüssen oder beim Öffnen geladen.
- **⚙️ → ✨ Effekte → 🐿️ Das Streifenhörnchen** (Wunsch Hansi 11.12.: „als Vorschau auch unter Effekte zu sehen und einschaltbar“): „🐿️ Hörnchen ansehen“
  zeigt Lauf und Bühne mit Spiel-Nüssen (kein Server-Aufruf, Vorrat bleibt); Häkchen aus → es kommt nicht mehr von selbst, die Nüsse bleiben in der Kachel. Zeile nur sichtbar, wenn freigegeben.
- **Freigabe** `hoernchen` (Standard nur Admin). Ohne eingespielte Migration gibt es einfach kein Hörnchen – sonst ändert sich nichts.

**Tests:** neu `tests/hoernchen.test.mjs` (Nuss-Rechnung, eine Tageszählung, füttern nur mit 3, verschenken nur Clubleitung, Freigabe, sparsam, Entscheidungen 1–5);
alle Tests und Klick-Rundgang grün; Browser-Lauf abgeschirmt (Karte → Kopfbild → Bühne → Füttern → Vorrat leer → Verschenken). Rückweg: App/Server 4.47.0 (Spalten können bleiben).

### Außerdem in 4.48.0 (gebündelt): 🧑‍🍳 Neuer Grund „IT eingerichtet“ für Zeitbuchungen (KC-CLUB-GRUND-IT) · Server · keine DB-Migration

Wunsch Hansi 11.12.2026: „Bau als Grund noch IT eingerichtet ein bei Gründen für Zeitbuchungen. Weil ich das oft zusätzlich mache.“
- **Dienst anmelden/abmelden** (Gründe beim Kommen/Gehen und beim Nachtragen) und **Ist-Zeit bestätigen** („Andere Zeiten“) bieten jetzt
  „IT eingerichtet“ als Grund zum Antippen. Die Listen kommen vom Server, die App zeigt sie ohne eigene Änderung an.
- Nur ein weiterer Text in der Auswahl; Datenbank (Grund höchstens 120 Zeichen) und DP2 brauchen keine Änderung.

**Tests:** `tests/dienst-stempel.test.mjs` (Grund vorhanden, passt in die Datenbank). Rückweg: Server 4.47.0.

## 4.47.0 – 2026-12-11 – 🧑‍🍳 Dienst anmelden: „Kommen vergessen“ speichert wieder (KC-CLUB-DS-NACHTRAG-SPALTEN) · Server · keine DB-Migration

Fund Hansi 11.12.2026 (Bildschirmfoto 19:52): beim Gehen ohne Anmeldung („Kommen vergessen“ – Kommen und Gehen in einem Zug) kam immer
„Die Buchung konnte nicht gespeichert werden – bitte gleich noch einmal.“ Im Stempelbuch gab es keine einzige so nachgetragene Buchung.
- **Ursache:** Beide Zeilen gehen in einem `insert`. Fehlt einer Zeile eine Spalte, setzt die Datenbank-Bibliothek sie für diese Zeile auf NULL –
  dem Gehen fehlte `nachgetragen` (NOT NULL, Vorgabe false), die Datenbank lehnte ab.
- **Behoben an der Quelle:** Kommen und Gehen tragen dieselben Spalten (`nachgetragen` true/false, `pause_min` null/Wert). Sonst unverändert.

**Tests:** neu `tests/ds-nachtrag-spalten.test.mjs` (beide Zeilen gleiche Spalten; schlägt auf 4.46.0 fehl). Rückweg: Server 4.46.0.

## 4.46.0 – 2026-12-11 – ↩️ Zurück-Taste schließt Vorschau, Anruf-Schirm, Kamera & Co. statt die App zu verlassen (KC-CLUB-VOLLFENSTER-ZURUECK) · nur App · keine DB-Migration

Fund Hansi 10.12.2026: „Kontoauszug angesehen … dann raus aus Club-App. Da muss eine Sperre, dass man die App nicht verlassen kann, auch nicht mit Rücktaste.“
Ursache: Die Druckvorschau (Kontoauszug, Stundenkonto-Liste, Protokolle, Dienstplan …) ist ein ganzseitiges Fenster ohne `.blatt` – sie war nicht im
Zurück-System (KC-CLUB-FENSTER-VERLAUF, 3.94.0) angemeldet. „Zurück“ blätterte darum unsichtbar unter der offenen Vorschau durch die Ansichten bis zum
Anfang, das nächste „Zurück“ schloss die App.
- **Neu:** Ganzseitige Fenster mit `data-vollfenster="<Schließen-Funktion>"` zählen für Handy-Zurück, Wischen, ‹, Escape und den Fenster-Verlauf wie jedes
  andere Fenster – über dieselbe eine Zurück-Steuerung (kein zweiter Mechanismus). Die Druckvorschau ist so markiert: „Zurück“ schließt nur die Vorschau,
  man bleibt in der Ansicht (z. B. Mein Stundenkonto).
- **Alle Stellen geprüft (Wunsch Hansi „Prüfe alle Stellen in der App auf diesen Fehler“):** 20 ganzseitige Ebenen ohne `.blatt` im Browser durchgespielt.
  Denselben Fehler hatten 8 – alle jetzt markiert, „Zurück“ macht dasselbe wie ihr eigener Schließen-Knopf:
  🖨️ Druck-/Kontoauszug-Vorschau · 📞 Anruf-Schirm (wird verkleinert, das Gespräch läuft weiter – vorher konnte Zurück aus der App und damit aus dem Gespräch führen) ·
  📷 App-Kamera · 👁️ Einmal-Foto (Zurück = ✕, das Foto ist danach weg) · 📺 Live-Bild beim Zuschauen (Zurück = Zuschauen beenden) · 🌹 Rose · ☕ Büro-Pause · 📰 Heft-PDF.
- Schon vorher richtig (nachgemessen): Film, Dienstwünsche, Suche, Fotobetrachter, Blättern, Rundgang, alle normalen Fenster (`.blatt`) und Rückfragen.
- Bewusst **ohne** Schließen per Zurück: App-PIN/Sichtschutz (Zurück darf nicht entsperren), Schlafmodus, Wartungs-/Störungsschirm beim Start,
  kurze Animationen (Konfetti, Garten-Film, Kopf-Szenen).
- Automatische Hinweise und das Selbst-Update warten jetzt auch, solange eines dieser Vollfenster offen ist (`FENSTER_OFFEN`) – z. B. kein Update mitten im Anruf.
- Unverändert: Auf der Startseite fragt die App weiter „Zum Beenden nochmal auf ‚Zurück‘ tippen“. Ganz sperren lässt sich das Verlassen technisch nicht –
  Android/Chrome erlaubt keiner Web-App, das Schließen dauerhaft zu verhindern.

**Tests:** `tests/fenster-verlauf.test.mjs` (Vertrag), `tests/fenster-verlauf.browser.mjs` Schritt 7 (Auswahl → Vorschau → Zurück schließt nur die Vorschau,
✕ räumt den Eintrag weg) und Schritt 8 (alle 7 übrigen Vollfenster) – gegen 4.45.0 23 Funde, jetzt grün. Rückweg: App 4.45.0.

## 4.45.0 – 2026-12-10 – 💬 Nachricht an die Kassen – senden und „gelesen“ sehen (KC-KASSE-NACHRICHT) · App + Server · keine DB-Migration

Wunsch Hansi 10.12.2026: „Dass ich eine Meldung an die Kassen senden kann, z. B. ‚bitte an Abmelden denken‘ mit Bestätigungsbutton. Oder ‚PC runterfahren
heute Abend‘ usw.“ und „Kann ich auch aus der Club App senden an die Kasse?“ (Antwort: nur Admin + Kassenwart).
- **Senden:** Kassen live → „💬 Nachricht an die Kassen“ (Vorlagen, eigener Text bis 200 Zeichen, eine oder alle gekoppelten Kassen). Neue Aktion
  `kassen_nachricht`: Rechte zuerst (Admin oder Amt Kassenwart, nie Tischgast); der Server baut ausschließlich den Befehl `nachricht:{id,text,um}` und legt
  ihn als Auftrag `/remote-command/queue` für den Stand ab – nie einen anderen Fernbefehl aus Eingaben; höchstens 30 Nachrichten je 10 Minuten; protokolliert.
  Tippen wird vom Neuzeichnen alle 20 s nicht unterbrochen.
- **Auflistung:** 💬 gesendet · 👀 an der Kasse angezeigt · ✅ gelesen (mit Text, maskiert), Filter-Chip „💬 Nachricht“. „Nicht möglich“ bleibt auffällig.
- Wirkt an der Kasse erst mit dem Kasse-Update (kc-kassen-nachricht.js, Fernbefehl 1.3.0, PR Kasse #178); vorher kommt die Nachricht an der Kasse nicht an.

## 4.44.0 – 2026-12-10 – 🧑‍🍳 Diensttafel: vorgestelltes Gehen zählt sofort (KC-CLUB-DIENST-TAFEL-GEHEN-VORGESTELLT) · nur App · keine DB-Migration

Fund Hansi 10.12.2026 (Bildschirmfoto 21:03): Alle hatten sich um 20:53–20:56 an Kasse 1 ausgestempelt, die Uhr dabei aber auf 21:30 gestellt. Die Tafel
wertete ein Gehen erst ab seiner Uhrzeit – bis 21:30 standen Anne, Leon, Christina usw. als „nur Plan – nicht gestempelt“ da, obwohl Kommen und Gehen gebucht waren.
- **Ein gebuchtes Gehen zählt sofort:** die Person steht unter „Schon gegangen“; liegt das Gehen in der Zukunft, steht dabei
  „gegangen – Gehen auf 21:30 vorgestellt“ (sichtbar statt still, Vertrag Punkt 11). Ein vorhandenes Kommen erscheint nie mehr als „nicht gestempelt“.
- Die Kasse bleibt unverändert (Uhr vorstellen ist weiter möglich, der Vermerk „Von Hand auf … gestellt“ steht an der Buchung).

**Tests:** `tests/dienst-tafel.test.mjs` (vorgestelltes Gehen → gegangen mit Hinweis; normales Gehen ohne Hinweis). Rückweg: App 4.43.0.

## 4.43.0 – 2026-12-10 – 💰 Kassen live: Weg des Wechselgelds in der Auflistung (KC-CLUB-KASSEN-WECHSELGELD-WEG) + 🎭 Club-Küche Heft 1: Bastelecke „jecke Berliner“ · App + Server · keine DB-Migration

**Bündel** (Hansi 10.12.2026 „spiele direkt ein“): Wechselgeld-Weg (Zweig claude/wechselgeld-meldungen) + Bastelecke Heft 1 (Zweig magazin-bastel-berliner).

### 🎭 Club-Küche Heft 1: Bastelecke „Helau und Alaaf: jecke Berliner mit Partyhütchen“ (KC-CLUB-MAGAZIN-BASTELECKE)
Hansi 10.12.2026: „Findest du noch einen besseren Basteltrick für Karneval“ – danach Bild geschickt (Berliner mit Partyhütchen und Augen).
- Ersetzt die Pappteller-Maske: Material, 7 Schritte (Hütchen aus Fotokarton, Krepp-Rüsche, Pompon; Berliner mit Puderzucker und Zuckeraugen), Kasten „⚠️ Wichtig“:
  Wackelaugen sind nicht essbar, Hütchen vor dem Essen abnehmen. Bild `magazin/hobby/nr01-jecke-berliner.webp` (126 KB, „Bild: KI-generiert“); Bastelecke zeigt jetzt `bild`.
- Vorwort Heft 1: „… zeigt die Bastelecke, wie aus Berlinern mit Partyhütchen eine jecke Bande wird.“

### 💰 Kassen live: Weg des Wechselgelds

Wunsch Hansi 10.12.2026: „Eigentlich sollte man in der Auflistung auch das Bestätigen von Wechselgeld sehen können bzw. auch den Empfang von Wechselgeld.
In der Club App und auch im Live Monitor.“ (Auswahl: alle drei Schritte, im nächsten Bündel)
- Neue Meldungen in der Kassen-Auflistung (kommen vom Mini-PC über die Stand-Brücke, Kasse-Stand ab Live-Monitor 0.7.4 / Kassen-Modul 1.3.0):
  📤 Wechselgeld an die Kasse geschickt · 📥 Wechselgeld-Fenster an der Kasse erschienen · ⏸ auf „Später“ gesetzt · ✅ Wechselgeld bestätigt – je mit dem
  Anteil dieser Kasse (bei geteilter Geldkassette) und „Nachschub“, wenn es kein Anfangsbestand ist.
- Neuer Filter-Chip „💰 Wechselgeld“. Wechselgeld zählt nie als Umsatz oder Verkauf.
- Auffällig (neue Unterart): Wechselgeld wurde vor mehr als 30 Minuten an eine Kasse geschickt und diese Kasse hat (für dieselbe Übergabe) noch nicht bestätigt.
  Fehlt die Meldung „bestätigt“, zählt auch die Bestätigungsliste des Mini-PCs (4.36.0).
- Server: klEreignis gibt bei Wechselgeld-Meldungen Betrag, Art und Übergabe-Kennung (ohne Kassen-Endung) weiter; sonst unverändert.

## 4.40.0 – 2026-12-10 – 🖨️ Finanzbericht drucken, als PDF speichern, senden, ablegen – und jeden Markttag einzeln ansehen (KC-CLUB-WM-FINANZEN-DRUCK) · nur App · keine DB-Migration

Wunsch Hansi 10.12.2026: „Baue den Bericht noch zum Ausdruck, PDF, speichern, versenden, teilen etc., wie in den anderen Berichten, und nach Einzeltagen
wählbar, damit man sich jeden Tag ansehen kann.“
- **Einzeltage:** über dem Bericht „📅 Alle Tage“ und je Markttag ein Knopf; mit ◀ Vortag / Folgetag ▶ blättern. Ein Tag zeigt dieselben Abschnitte nur mit
  seinen Zahlen (Kennzahlen inkl. Kassette gezählt, Umsatz je Kasse, Gezählt gegen Soll, Wechselgeld-Sendungen, Einnahmen je Kasse, ohne Bon). Die Auswahl
  bleibt beim automatischen Neuladen (alle 2 Min.) erhalten.
- **Ausdruck:** Knopf „🖨️ Drucken · PDF · Senden“ → Auswahl „Welcher Tag?“ (vorbelegt mit dem angezeigten Tag), Diagramme und Erklärung an/aus → zentrale
  Druckvorschau wie bei den anderen Berichten: 🖨️ Drucken · 📄 PDF speichern/teilen · 💬 In der Club-App senden · 🗄️ In meinem Ordner ablegen
  (Register Finanzen/Weihnachtsmarkt/Einkauf & Kasse, sonst das erste). A4 quer, Kopf/Fuß über cdKopf/cdFuss (KC-CLUB-CD), Diagrammfarben aus KC_CD
  (Weinrot, Gold, Grau), kein eigenes Logo. Vorläufige Zahlen und Schätzungen bleiben auch im Ausdruck markiert (Fuß „vorläufig“, „≈“).
- Server unverändert (nutzt „wm_finanzen“ aus 4.39.0, nur lesend).
- Test: tests/wm-finanzen.test.mjs erweitert (Tagessicht, Druckart, CD-Farben, nur gewählter Tag im Ausdruck).

## 4.39.0 – 2026-12-10 – 💶 Finanzbericht Weihnachtsmarkt im Büro, live mit Diagrammen (KC-CLUB-WM-FINANZEN) · App + Server · keine DB-Migration

Wunsch Hansi 10.12.2026: „Bau den Bericht mit den neuesten Zahlen auf. Wechselgeld von gestern, Einnahmen von gestern, und was du an Zahlen zur Verfügung hast.
Baue in das Büro in den Ordner Weihnachtsmarkt 2026 ein Register Finanzen den Finanzbericht ein, der sich automatisch an die neuesten Zahlen anpasst.“ –
„umbauen“ nach dem PDF „Kassenbericht Weihnachtsmarkt 2026“ vom 08.12. (Club-Design, Diagramme), „sofort einspielen, aber auf Bündel achten“.
- **Wo:** Büro → 🎄 Weihnachtsmarkt → 2026 → **Finanzen** (ab 2026 je Jahr). Das Register ist nur angezeigt, nicht im Ordner gespeichert – Ordner bearbeiten
  oder Register löschen ändern daran nichts; „Register löschen“ wird dort nicht angeboten.
- **Wer:** nur Admin und Personen mit Kassen-live-Freigabe (Clubleitung/Clubsprecher/Kassenwart, einzeln freigeschaltet) – der Server prüft dieselbe Freigabe.
- **Inhalt (wie das PDF, aber live):** weinrotes Kopfband mit Kochmütze, Kennzahlen (Wechselgeld, Umsatz, Trinkgeld, Personalverkauf, auf Konto, Einnahmen
  ohne Bon geschätzt), „Gestern“ (Einnahmen, Wechselgeld, Kassette, Trinkgeld/Entnahmen; heute gesendetes Wechselgeld), **Säulendiagramm Umsatz je Markttag
  und Kasse**, Gezählt gegen Soll, 1 · Wechselgeld je Sendung mit Uhrzeit, Art, Aufteilung und Empfangsbestätigung je Kasse, 2 · Einnahmen je Tag und Kasse
  (Bons, Umsatz, bar, Konto, Personal mit Anzahl, Helfer, Trinkgeld, Entnahmen), 3 · **Einnahmen ohne Bon (geschätzt) mit Balkendiagramm** und Rechnung je Tag.
- **Rechnung:** alle fertigen Abschlüsse eines Tages zusammen (Zwischenabschlüsse eingeschlossen, Leerabschlüsse ohne Bons weg, gleiche closingId einmal).
  Buchungen ohne Abschluss bzw. nach dem letzten Abschluss vorläufig aus den Live-Buchungen der letzten 7 Tage; „vorläufig“ nur heute und gestern, danach
  „ohne Abschluss“. Zählung gegen Soll: Abgleich des Money Butlers, sonst selbst gerechnet (markiert). Ohne Bon = Überschuss − Wechselgeld, das in keinem
  Abschluss steht, − Bargeld gebuchter Verkäufe ohne Abschluss; unsichere Werte mit „≈“.
- **Live:** beim Öffnen und alle 2 Min. neu, solange das Register offen ist und die App nicht ruht, plus „↻ Neu laden“.
- **Regel 11:** Fehlendes ist „–“/„unbekannt“, nie 0; „*“ = nicht für alle Kassen bekannt; Quellenstände älter als 30 Min. sind markiert. Keine Bediener-Namen.
- Server: neue Aktion `wm_finanzen` (nur lesen). App: Teil `teile/wmfinanzen.js` (nachgeladen). Test `tests/wm-finanzen.test.mjs`.

## 4.38.0 – 2026-12-10 – 🎨 Neues Thema „Graffiti“ im Kopf der Startseite (KC-CLUB-GRAFFITI) · nur App · keine DB-Migration

Wunsch Hansi 10.12.2026: „Es kommen ein paar Graffiti-Sprayer und sprühen alles farbig an. Einer sprüht den Namen des Users, teilweise auch mit Leitern,
einer seilt sich von oben ab. Dann kommt die Polizei mit Blaulicht, die Täter hauen ab und lassen die Sprühdosen fallen. Dann kommt ein Stadt-Pritschenwagen
in Orange mit gelbem Blinklicht, die Männer haben Hochdruckreiniger und machen das Graffiti weg. Dann beginnt alles von vorne.“
Entscheidungen Hansi: Aufschrift **„Stadt Werne“**, der **Name wird mit weggewaschen**, nur als Thema wählbar – **nicht automatisch**.
- **Ablauf (100 s, dann von vorn):** graue Mauer am Abend mit Laterne → 4 Sprayer mit Kapuze (von hinten, gesichtslos) schütteln die Dosen → Kringel und Pfeil
  unten links, Regenbogen von der **Stehleiter**, Krone vom **Seil** (abgeseilt von der Mauerkrone), **Vorname** in bunten Blasenbuchstaben (ohne Vornamen „Köcheclub“)
  → 40 s **Blaulicht**, Polizeiwagen: alle flüchten, die **Dosen fallen** und rollen, die Leiter kippt; die Polizisten laufen hinterher, zucken die Schultern,
  einer nimmt eine Dose mit, der andere schreibt etwas auf → 63 s **Pritschenwagen „Stadt Werne“** mit **gelber Rundumleuchte**: Leitkegel, Dosen und Leiter
  einsammeln, **Hochdruckreiniger** wäscht Bahn für Bahn, bunte Tropfen und Pfützen – zuletzt der Name („Schön … aber weg!“, Daumen hoch) → die Wand blitzt.
- **Wählen:** ⚙️ → 🎨 Darstellung → 🎭 Themen → 🎨 Graffiti · Vorschau: ⚙️ → ✨ Effekte → 🎨 Graffiti. Hilfe-Eintrag und Frage in der Hilfe-Suche.
- Keine Gewalt, keine echten Schriftzüge oder Zeichen (nur „Stadt Werne“ als Schrift, kein Wappen). Sparsam wie die anderen Szenen: nur Formen, keine Zusatz-Leinwand,
  höchstens 90 Sprüh-/Wasserpunkte und 60 Tropfen; schwache Handys weniger Sprühnebel. Ton (Dose klackern, Zischen, kurzes Martinshorn, Hochdruckreiniger) leise und nur
  bei ⚙️ Ton an, außerhalb der Ruhezeit. Nichts wird gespeichert oder gesendet.

**Tests:** neu `tests/graffiti.test.mjs` (Verdrahtung, nie automatisch, ganzer Ablauf mit 5 Namen/Größen durchgerechnet: Sprayer kommen und gehen, Leiter steht/liegt/auf
der Pritsche, Dosen fallen und werden eingesammelt, Name zuletzt gewaschen, Ende nach 100 s, Obergrenzen). `tests/app-vertrag.test.mjs`, `disco` und `see` lassen „graffiti“ am
Listenende zu. Browser: `tools/hilfe/graffiti-browser.mjs` (abgeschirmt, Bilder zu 10 Zeitpunkten, Vorschau im Kopf ohne Fehler). Rückweg: App 4.37.0.

## 4.37.0 – 2026-12-09 – 🕓 „Du bist seit … eingebucht – schon Feierabend?“ (KC-CLUB-GEHEN-FEHLT) · App + Server · keine DB-Migration

Wunsch Hansi 09.12.2026: Frank, Ruth und Manfred hatten Feierabend, aber kein Gehen gebucht. Die Rückfrage zur Ist-Zeit kam erst 30 Min. vor bzw. 15 Min.
nach dem geplanten Dienstende – geplant ist bis höchstens 23 Uhr, der Markt schließt aber je nach Abend früher. Wer früher ging, sah bis dahin nichts.
- **Neuer Zustand „eingebucht“:** Wer seit mindestens 1 Std. eingebucht ist (Kasse oder Planer) und kein Gehen hat, sieht schon vor dem Dienstende auf der
  Startseite „🕓 Du bist seit 16:25 eingebucht – Schon Feierabend?“. Im Blatt: **✅ Jetzt gegangen (21:45)** (abgerundet, nie in der Zukunft),
  **✏️ Andere Uhrzeit** (Auswahl im 5-Minuten-Raster, Kommen fest) oder **🙋 Bin noch da** (Karte bis 30 Min. vor dem Dienstende aus, nur dieses Gerät).
  „Wie geplant“ geht vor dem Ende nicht (das Ende läge in der Zukunft).
- **Gespeichert wie bisher** in der Rückmeldung je Dienst (DP2 liest sie dort); mehr als 15 Min. Abweichung vom Plan bestätigt der Planer, Bescheid an
  Clubsprecher, Kassenwart und Admin wie bisher. Kassenstempel bleiben unangetastet (Rangfolge Planer > Kasse > App > Selbstangabe).
- **Gehen an der Kasse gebucht, aber noch nicht übertragen** (Abgleich mit dem Spiegel wie auf der Diensttafel): kein „Gehen fehlt“, sondern
  „⏳ Dein Gehen um … ist gebucht, aber noch nicht übertragen – du musst nichts tun“.
- **Zweimal Kommen** (z. B. an zwei Kassen, wie am 09.12. bei Anne): Hinweis „Du hast 2× Kommen gebucht … den Rest bereinigt der Planer“.
- **Push „🕓 Schon Feierabend?“** einmal je Dienst – nicht zu einer festen Uhrzeit, sondern wenn am Stand Feierabend ist: ab 19 Uhr seit 45 Min. kein Verkauf
  mehr (letzter Verkauf aus `kc_stand_ereignis`; der Tagesabschluss taugt nicht, er wird oft erst am nächsten Morgen gemacht). Nicht, wenn das Gehen in der
  Kasse wartet oder der Kassen-Abgleich nicht lesbar ist (im Zweifel nicht fragen). Danach greift die bisherige Erinnerung (9–20 Uhr).
- Kleinigkeit an der Quelle: ein Kassen-Kommen mit krummer Minute (z. B. 17:03) wird im Blatt aufs 5-Minuten-Raster gesetzt – der Server nimmt nur das an.

**Tests:** neu `tests/gehen-fehlt.test.mjs` (Zustand vor dem Ende, erst nach 1 Std., erledigt/abgeschlossen, zweimal Kommen, Feierabend nach letztem Verkauf,
nur einmal, Gehen in der Kasse, Knöpfe, Raster). Rückweg: App + Server 4.36.0.

## 4.36.0 – 2026-12-09 – 💰 Kassen live: bestätigtes Wechselgeld je Kasse (KC-CLUB-KASSEN-WECHSELGELD) · App + Server · keine DB-Migration

Wunsch Hansi 09.12.2026 (Bildschirmfoto Kassen live): „In der Auflistung in Club App steht noch nix von Wechselgeld.“ Das Wechselgeld (2 × 535,50 €) war an
beiden Kassen bestätigt, die Club App kannte die Bestätigungen aber nicht – die Anzeige gab es bisher nur im PC-Manager-Live-Monitor (KC-PCM-WECHSELGELD-LIVE).
- **Neue Zeile in jeder Kassen-Kachel:** „💰 Wechselgeld ✓ 535,50 € (21:42)“, bei mehreren Übergaben „(2×, zuletzt …)“; die Gesamt-Kachel zeigt die Summe.
  Noch nichts bestätigt → „Wechselgeld noch nicht bestätigt“. Spiegel nicht da → „Wechselgeld: unbekannt“, nie „nicht bestätigt“ (Vertrag Punkt 11).
- **Quelle:** der Spiegel `/cash-transfer-confirmations`, den der Mini-PC ohnehin in die Cloud schreibt – in **derselben** Spiegel-Abfrage wie Abschlüsse und
  Entnahmen (keine zusätzliche Abfrage). Der Server gibt nur Summe, Anzahl und Uhrzeit je Markttag und Kasse weiter (höchstens 14 Tage), gleiche Übergabe-ID zählt einmal.
- Nur lesen: es wird nichts gebucht oder bestätigt.

**Tests:** `tests/kassen-live.test.mjs` (Summe je Kasse und Markttag, doppelte Meldung zählt einmal, Tag ohne Markttag nach deutscher Zeit, nur Zahlen weiter,
14 Tage; Text je Kasse/Gesamt/leer/unbekannt/älterer Server). Alle 317 Tests grün. Rückweg: App + Server 4.35.0.

## 4.35.0 – 2026-12-09 – 🧑‍🍳 Diensttafel: „an der Kasse gestempelt – noch nicht übertragen“ statt „nicht gestempelt“ (KC-CLUB-DIENST-TAFEL-KASSE-OFFEN) · App + Server · keine DB-Migration

Fund Hansi 08.12.2026: Ruth (an der Kasse „Maus“) war am Stand und an der Kasse eingestempelt, die Tafel zeigte „🗓️ nur Plan – nicht gestempelt“.
Die Buchung lag sicher in der Kasse, war aber noch nicht ins Stempelbuch übertragen (Übertragung lief nur bei angemeldetem PC-Manager-Fenster).
- **Neue Gruppe „⏳ an der Kasse gestempelt, noch nicht übertragen“:** Der Server gleicht die Zeiterfassungs-Liste, die der Mini-PC ohnehin in die Cloud
  spiegelt, mit dem Stempelbuch ab (über die Kassen-ID). Was die Kasse hat, das Stempelbuch aber noch nicht, steht jetzt mit Uhrzeit da –
  **gelb und hohl, nie grün** (unbestätigt ist nicht OK, Vertrag Punkt 11), zählt noch nicht als „am Stand“. Ein offenes Gehen zeigt einen Hinweis bei der Person.
- Nur lesen: der Server bucht hier nichts. Bei einem Lesefehler gibt es keine Warnung statt einer falschen. An der Kasse stornierte Buchungen zählen nicht.
- Die eigentliche Ursache behebt die Kasse (Manager-Dienst überträgt selbst mit dem Stand-Zugang, KC-STAND-STEMPEL, Kassen-Repo); diese Anzeige bleibt als Sicherung.

**Tests:** `tests/dienst-tafel.test.mjs` (offenes Kommen → eigene Gruppe gelb; Kommen + Gehen offen → nicht da; neueres Kommen im Stempelbuch gewinnt;
offenes Gehen → Hinweis; Server nur lesend, Abgleich über Kassen-ID). Rückweg: App + Server 4.34.0 (App) bzw. 4.33.0 (Server).

## 4.34.0 – 2026-12-08 – 🧾 Kassen live: lesbar in der dunklen Ansicht, nichts mehr seitlich abgeschnitten (KC-CLUB-KASSEN-KONTRAST) · nur App · keine DB-Migration

Fund Hansi 08.12.2026 (Bildschirmfoto, dunkle Ansicht): „Kontrast hier berichtigen. Denn man kann nicht lesen.“
- **Entnahmen/Trinkgeld:** Die Farbe `--textBlau` gab es nirgends – es galt immer das dunkle Ersatzblau `#1e3a8a`, in der dunklen Ansicht dunkelblau auf dunkel.
  Jetzt `--blau` (hell `#1f5f99`, dunkel `#8cbbe8`).
- **Seitlich abgeschnitten:** Bei großer Schrift zwang die Chip-Leiste („Verkauf / Pfand / Personal …“) den ganzen Inhalt auf ihre Breite (Blatt ist ein Grid,
  `min-width:auto`) – Kacheln und Buchungen ragten links/rechts aus dem Bildschirm. Jetzt `#klInhalt{min-width:0}` wie beim Finanzblatt; nur die Chip-Leiste scrollt in sich.
- Aufgeräumt: versehentlich mit 4.32.0 eingecheckte Testseite `seite.html` (nur Testdaten) entfernt.

**Tests:** `tests/kassen-live.test.mjs` (keine undefinierte Farbe, Inhalt schrumpft). Ansicht dunkel mit 150 % Schrift im abgeschirmten Browser nachgestellt. Rückweg: App 4.33.0.

## 4.33.0 – 2026-12-08 – 🧾 Kassen live: „heute nicht im Einsatz“ endet, sobald sich die Kasse meldet (KC-CLUB-KASSEN-RUHEND-ENDET) · App + Server · keine DB-Migration

Fund Hansi 08.12.2026 (Bildschirmfoto 16:23): „Kasse 1 ist im Einsatz“ – Kasse 1 grün, 38 Verkäufe, trotzdem Knopf „↩️ Doch im Einsatz“. Sie war am Morgen als
„heute nicht im Einsatz“ markiert worden; die Markierung blieb bis Mitternacht gespeichert, obwohl die Hilfe sagt „hört auf, sobald sie sich meldet“.
- **Markierung endet von selbst:** Meldet sich eine markierte Kasse **nach** der Markierung, gilt sie wieder als normal überwacht – auch wenn sie später still wird
  (dann rot/gelb wie jede andere, nicht mehr „heute nicht im Einsatz“). Knopf „Doch im Einsatz“ nur noch, solange die Markierung wirklich gilt.
- Server `kassen_live` und `kassen_live_ruhend` geben neu `ruhend_seit` (Zeitpunkt der Markierung je Kasse) mit. Ohne Zeitpunkt (älterer Server) bleibt es wie bisher.

**Tests:** `tests/kassen-live.test.mjs` (markiert + meldet sich → grün ohne Knopf; danach still → normal rot; seit Markierung still → grau mit Knopf). Rückweg: App 4.32.0 + Server 4.31.0.

## 4.32.0 – 2026-12-08 – 🧾 Kassen live: Knopf „heute nicht im Einsatz“ nur bei stillen Kassen und klar als Knopf erkennbar (KC-CLUB-KASSEN-RUHEND-KNOPF) · nur App · keine DB-Migration

Fund Hansi 08.12.2026 (Weihnachtsmarkt, Bildschirmfoto): „Kasse 2 ist aber im Einsatz – warum stimmt das nicht?“ Kasse 2 meldete sich (Lebenszeichen 15:36:52, 8 Verkäufe),
unter ihr stand groß „💤 Heute nicht im Einsatz“. Das war **keine Statusanzeige, sondern der Knopf** zum Markieren – er sah aus wie ein Text und wurde jeder gelben Kasse
angeboten, auch einer, die nur wegen eines frischen „Verbindung weg“ gelb war.
- **Knopf nur, wenn er wirkt:** angeboten nur für gekoppelte Kassen, die seit über 2 Min. kein Lebenszeichen haben (genau dann greift die Markierung). Eine Kasse, die sich
  gerade meldet, bekommt ihn nicht mehr; ihr Gelb (z. B. Abbruch vor wenigen Minuten) bleibt wie bisher sichtbar.
- **Sieht aus wie ein Knopf:** weiße Fläche, Rahmen, normale Größe, Text „💤 Als „heute nicht im Einsatz“ markieren“. Lange Zeilen unter der Kasse brechen um.
- Markierung, Server (`kassen_live_ruhend`) und „↩️ Doch im Einsatz“ unverändert.

**Tests:** `tests/kassen-live.test.mjs` – still und rot → Knopf; gelb wegen frischem Abbruch, meldet sich → kein Knopf; nicht gekoppelt → kein Knopf. Rückweg: App 4.31.0.

## 4.31.0 – 2026-12-08 – 🎄 Adventskalender: Dankeschön an jedem Tag sicher sichtbar (KC-CLUB-ADVENT-BELOHNUNG-JEDERTAG) + nicht vergebene Gadgets bleiben im Topf (KC-CLUB-ADVENT-GADGET-NACHLOS) · App + Server · keine DB-Migration

Hansi 08.12.2026: „ja, absichern“ und „wenn Belohnungen verlost wurden und keiner hat sie bis jetzt bekommen, weil keiner mitgemacht hat, sollen die weiter zur Verfügung stehen“.
- **Dankeschön-Karte (🏆 Belohnung) an jedem Tag:** Bisher wurde sie nur in Süßigkeiten-Türchen mit Foto geladen. Stand in `kc_club_konfig` „advent_belohnung“ ein
  Basteln-/Spruch-/Geschichte-Tag oder 16/18/22, hätte niemand seine Belohnung gesehen. Jetzt lädt jedes Türchen im Dezember die eigene Belohnung (eine Abfrage je Tag, wie bisher).
  Dazu: eine späte Server-Antwort landet nie mehr im inzwischen geöffneten anderen Türchen (`akInhalt.dataset.n`). Aktuell eingetragen: Tag 6 (lief schon richtig).
- **Gadget-Verlosung – Übriges wandert weiter:** Wird ein Gadget nicht vergeben (niemand hat mitgemacht bzw. nur schon Gewonnene), kommt es beim **nächsten Verlosungstag**
  (3. → 10. → 13. → 17.) **zusätzlich in den Topf** und wird direkt nach dem Gadget des Tages unter dessen Teilnehmenden verlost – weiter „niemand gewinnt zweimal“.
  Bleibt es wieder übrig, wandert es weiter. Nach dem 17.12. steht es in Hansis Liste als „noch übrig“.
  - Türchen des Verlosungstags: „🎁 Heute zusätzlich im Topf: … (vom 3.12., noch nicht vergeben)“, nach dem Zug „🎉 Nachverlost – …: Name“.
  - Türchen des alten Tags: „nicht vergeben – es bleibt im Topf und wird am 10. Dezember noch einmal mit verlost“, später „Gewonnen hat … · Nachverlost am 10. Dezember“.
  - Gewinner bekommt die gewohnte Glückwunsch-Nachricht von Hansi mit dem richtigen Gadget. Hansis Liste „Wer bekommt was“ zeigt „noch übrig – wird am …12. mit verlost“ bzw. „(nachverlost am …12.)“.
  - Technik: Zeile in `kc_club_advent_gadget_gewinn` behält ihren Tag, `person_id` wird nur nachgetragen, solange sie leer ist (`.is("person_id", null)`);
    welcher Tag nachverlost hat, steht in `kc_club_konfig` „advent_gadget_nachlos“. Läuft nur in dem Abruf, der den Tag gezogen hat (einmal je Tag).
  - Stand 08.12.: Das Ladekabel vom 3.12. ist vergeben (4 Teilnehmende) – derzeit liegt nichts im Topf.

**Tests:** neu `tests/advent-gadget-nachlos.test.mjs` (nächster Verlosungstag, Topf, nur solange frei, ein Gewinn je Person, Texte, Belohnung an jedem Tag). Alle Tests grün.
Rückweg: App + Server 4.30.0 (Schlüssel „advent_gadget_nachlos“ kann bleiben, er wird dann nicht mehr gelesen).

## 4.30.0 – 2026-12-07 – 💶 Kassen live: Entnahmen und Trinkgeld je Kasse schon vor dem Tagesabschluss (KC-CLUB-KASSEN-BARGELD) · App + Server · keine DB-Migration

Wunsch Hansi 07.12.2026: „Kannst du die Werte wie Entnahme, Trinkgeld etc. auch mit anzeigen, dann brauche ich nicht auf den Tagesabschluss warten.“
- **Kassen-Kacheln:** je Kasse „💶 Entnahmen 50,50 € (2×) · Trinkgeld 28,50 €“, in der Gesamt-Kachel die Summe aller Kassen. Gilt für den gewählten Tag/Zeitraum
  (Markttag 06:00–06:00 wie am Mini-PC). Ohne Meldungen „Entnahmen keine · Trinkgeld keins“; bei Zeiträumen über 14 Tage der Hinweis „nur letzte 14 Tage“.
- **Quelle:** Spiegel `/bargeld/tagesstand` der Stand-Brücke (Repo Kasse, KC-PCM-BARGELD-TAGESSTAND) – Summen aus den Trinkgeld-/Entnahme-Meldungen, die seit
  26.11. sicher am Mini-PC ankommen. Der Server gibt nur Summen und Anzahl weiter (keine Notizen, Gründe, Namen), höchstens 14 Tage, in **derselben** Spiegel-Abfrage
  wie Kassen-Übersicht und Abschlüsse. Nur lesen.
- **Regel 11:** Fehlt der Spiegel (Mini-PC noch ohne Update – Update-Sperre bis 14.12.), steht „💶 Entnahmen/Trinkgeld: unbekannt“ – nie „keine“.

**Tests:** `tests/kassen-live.test.mjs` Block „kassen-bargeld“ (nur Summen, Unsinn → 0, 14 Tage, unbekannt ≠ keine, Kachel- und Gesamttext). Rückweg: App + Server 4.29.0.

## 4.29.0 – 2026-12-07 – Bündel: 📒 Kassen live: Tagesabschluss je Kasse (KC-CLUB-KASSEN-ABSCHLUSS) + 🎁 Geburtstags-Vogel nur fürs Geburtstagskind (KC-CLUB-GBV-NUR-KIND) · App + Server · keine DB-Migration

Wunsch Hansi 07.12.2026: „Tagesabschluss an Kasse 1 usw. durchgeführt – in der Auflistung anzeigen“ (auch im Live-Monitor am Stand-PC und zu Hause, Repo Kasse).
- **Kassen-Kacheln:** je Kasse „📒 Tagesabschluss ✓ 20:20 (Bediener)“ oder „📒 Tagesabschluss noch nicht gemacht“; Gesamt: „📒 1 von 2 Kassen abgeschlossen“.
  Bei mehreren Tagen „📒 n Tagesabschlüsse“. Zugeordnet nach dem **Markttag des Abschlusses** (ein Abschluss nach Mitternacht zählt zum Vortag).
- **Buchungen und Meldungen:** jeder fertige Abschluss steht als Meldung „📒 Tagesabschluss gemacht“ in der Liste, neuer Filter-Chip „📒 Abschluss“.
- **Regel 11:** Fehlt der Spiegel `/abschluesse/liste`, steht „Tagesabschluss: unbekannt“ – nie „nicht gemacht“.
- Server `kassen_live`: liest den Spiegel in **derselben** Abfrage wie die Kassen-Übersicht (`in("pfad", …)`) und gibt je Abschluss nur Kasse, Markttag, Uhrzeit und
  Bediener weiter – **keine Beträge**. Beim Folgeabruf nur, wenn die App es verlangt (höchstens jede Minute). Nur lesen.

**Tests:** `tests/kassen-live.test.mjs` erweitert (Spiegel → Abschlüsse, nur fertige, keine Beträge, unbekannt ≠ nicht gemacht, Markttag-Zuordnung, Einsortieren in die Liste).

### Im Bündel 4.29.0: 🎁 Geburtstags-Vogel nur noch für das Geburtstagskind, bis 5 Tage danach (KC-CLUB-GBV-NUR-KIND) · App + Server

Wunsch Hansi 07.12.2026: „Den Vogel mit dem Happy Birthday und Geburtstagskarte soll nur Klaus sehen bzw. das Geburtstagskind, wenn es an dem Geburtstag oder bis zu
5 Tagen später in die Club-App geht. Die anderen sollen nur einen Hinweis bekommen, dass eine Karte für X da ist und ob sie unterschreiben möchten.“
- **Vogel nur fürs Geburtstagskind:** Der Server liefert in `init` neu `meinGeburtstagTage` (0 = heute … 5, sonst `null`; 29.02. in Nicht-Schaltjahren ab 28.02.).
  Die App zeigt den Vogel nur dann. Ab Tag 1 steht „Alles Gute nachträglich! 🎂“ da. Wie bisher höchstens einmal pro Stunde, abschaltbar unter ✨ Effekte.
- **Karte beim Vogel:** nur noch die schon an das Geburtstagskind **verschickte** Karte („💌 Deine Geburtstagskarte vom Club ist da!“ → „Karte öffnen“).
  `gkMeineKarte` gilt für die 5 Tage und darf bis zu 10 Tage alt sein (auch ein paar Tage vor dem Geburtstag verschickt). Offene Karten bleiben geheim.
- **Alle anderen:** sehen keinen Vogel mehr. Sie bekommen nur den Hinweis „Für X gibt es eine Karte – magst du auch unterschreiben?“ (Start-Frage und Info-Leiste,
  Zeile „💌 Gemeinsame Karte“ in Meldungen ankreuzen). „X hat heute Geburtstag“ in der Info-Leiste und bei den Mitgliedern bleibt.
- Hilfe-Texte angepasst. Vorschau unter ✨ Effekte bleibt.

**Tests:** `tests/gbv-karte.test.mjs` prüft, wer den Vogel sieht (andere nie, Geburtstagskind 0–5 Tage) und die Tage-Rechnung (Silvester, 29.02.). Rückweg: App + Server 4.28.0. (Fertig seit 07.12. vormittags, damals als 4.25.0 gebaut, aber nie eingespielt – 4.25.0 ging an KC-DP-STANDBY-PDF.)

## 4.28.0 – 2026-12-07 – 🧑‍🍳 Dienst-Tafel: vergessenes Gehen zählt nicht mehr als „am Stand“ (KC-CLUB-DIENST-TAFEL-GEHEN-FEHLT) · nur App · keine DB-Migration

Fund Hansi 07.12.2026: „Thomas spontan am Stand? Seit 11 Uhr??“ – Kommen am 06.12. 11:00 an der Kasse, Gehen nie gestempelt. Die Tafel zeigte das offene Kommen von gestern
als „✋ spontan seit 11:00“.
- Ein offenes Kommen **von einem früheren Tag** (ohne heutigen Dienst) oder **älter als 12 Std.** heißt jetzt **„Gehen fehlt“**: graues Lämpchen, eigener Hinweis oben
  „⚠️ Gehen nicht gestempelt – zählt nicht als am Stand“, mit Tag und Uhrzeit des Kommens. Nachtragen wie bisher unter „👥 Wer ist im Dienst“.
- „✋ spontan“ steht nur noch, wenn wirklich so gestempelt wurde; sonst „ohne Plan“.
- Kommen-Zeiten von einem anderen Tag stehen mit Datum („seit So., 06.12. 11:00“).

**Tests:** `tests/dienst-tafel.test.mjs` erweitert (Kommen von gestern, älter als 12 Std., heute ohne Plan bleibt grün).

## 4.27.0 – 2026-12-07 – 🧑‍🍳 Wer ist am Stand? Die Dienst-Tafel (KC-CLUB-DIENST-TAFEL) · App + Server · keine DB-Migration

Wunsch Hansi 07.12.2026: „Anwesenheitstableau – wer sich am Stand eingeloggt hat … mit dem Dienstplan abgleichen, Zeitbalken von grün über gelb bis rot, LED in den
3 Farben, grau wenn abwesend, rot wenn über der geplanten Zeit; unterscheiden ob über Stechuhr oder nur per Dienstplan; Laufbalken, wie lange noch bis der Nächste kommt;
nur Admin mit Freigabe für weitere Personen; Vollbild; Prozente gut.“ Konzept: KICC `docs/KONZEPT-CLUB-DIENST-TAFEL.md`.
- Register **Admin → 🧑‍🍳 Wer ist am Stand?** (auch als Knopf im Dienst-Fenster). Je Person ein **Lämpchen** und ein **Zeitbalken**, der bis zum geplanten Dienstende
  fließend von grün über gelb (ab 50 % Rest) nach rot (ab 20 % Rest) abläuft. **Über der geplanten Zeit:** Balken komplett rot, Lämpchen rot und blinkend, „+32 Min. über der Zeit“.
- **Herkunft:** ⏱️ Stechuhr (Kasse) · 📱 App (📍 vor Ort geprüft) · ✍️ nachgetragen · ✋ spontan ohne Plan · **🗓️ nur Plan** = steht im Dienstplan, nicht gestempelt –
  grau und gestrichelt, nie grün; ❗ ab 15 Min. nach Dienstbeginn. Kommen gegen Plan: „pünktlich“ / „+10 Min. später“ / „20 Min. früher“. Diensttausch zählt mit.
- **⏳ Als Nächstes kommt:** Balken, der sich in den 2 Std. vor Dienstbeginn füllt, dazu „noch 28 Min.“ und wen die Person ablöst; bei Anwesenden „↪ Ablöse: Sabine in 28 Min.“.
  Kommt im selben Bereich niemand nach: „⚠️ ab 17:00 im Bereich … niemand eingeplant“ (nicht am Tagesende). „Schon gegangen“ eingeklappt.
- **⛶ Vollbild** fürs Tablet am Stand: große Schrift, dunkel, Bildschirm bleibt an (Wake-Lock, wenn das Gerät es kann).
- **Aktualität:** „Stand 14:32 (vor 1 Min.)“; älter als 5 Min. → „⚠️ veraltet“, Lämpchen blass. Neu zeichnen alle 30 s ohne Abfrage, neu laden höchstens alle 2 Min.
  und nur, solange die Tafel offen und sichtbar ist. Kein Realtime auf dem Stempelbuch.
- **Wer sieht sie:** Admin immer; **🔑 Wer darf die Tafel sehen?** schaltet einzelne Mitglieder frei (kc_club_konfig „dienst_tafel“, protokolliert). Freigeschaltete sehen keine Gründe.
- Server: neue Aktionen `dienst_tafel`, `dienst_tafel_wer`, `dienst_tafel_freigabe` (nur lesen aus kc_dp_stempel + kc_dp_plan_published + Tauschbörse), Start meldet `dienstTafelDarf`.
  Neues Programmteil `teile/diensttafel.js` (nur beim Öffnen). Bestehende Ansicht „👥 Wer ist im Dienst“ unverändert.

**Tests:** neu `tests/dienst-tafel.test.mjs` (Beispieldaten: Einordnen, Grenzen 50 %/20 %, Überzeit, nur Plan nie grün, Ankunfts-Balken, Ablöse/Lücke, veraltet, Freigabe).

## 4.26.0 – 2026-12-07 – 📄 Buchungsliste: Abrechnung je Person (KC-CLUB-ERSTATTUNG-ABRECHNUNG-PERSON) · App + Server · keine DB-Migration

Wunsch Hansi 07.12.2026: „Buchungsliste pro Person – nach Datum die Anträge mit Erstattung und km, unten Gesamtsummen wie Gesamtkilometer, Gesamterstattung, dann noch die
Berechnung wie 38 km × … und den Auszahlungswunsch wie bar oder Überweisung und Quittung oder überwiesen am“.
- Büro → 📒 Buchungsliste → neue Ansicht **„📄 Abrechnung je Person“** (neben „Je Buchung“ und „Je Mitglied“). Ein Mitglied wählen, Jahr, Monat, Kostenart und Stand filtern weiter.
- Je Antrag, nach Datum sortiert: Kopf „Antrag vom … · Wunsch: 💶 bar / 🏦 Überweisung · 💶 bar ausgezahlt am … (Quittung) / 🏦 überwiesen am … / ⏳ offen“.
  Darunter die Positionen mit Datum, Text und Rechnung („38 km × 0,30 € = 11,40 €“) und die Summe des Antrags.
- Unten **Gesamt:** Anzahl Anträge, Gesamtkilometer, km-Rechnung je km-Satz, übrige Auslagen, Gesamterstattung, davon offen / bar / überwiesen, Auszahlungswunsch.
  Kautionen werden extra genannt und zählen wie überall nicht zur Summe.
- **Drucken / PDF** druckt diese Abrechnung (Hochformat). Wurde etwas bar ausgezahlt, kommt ein **Quittungsfeld** mit Betrag, Ort/Datum und Unterschrift dazu.
- Server `erstattung_buchungen` liefert dafür zusätzlich km-Satz, Auszahlungswunsch, Antragsdatum, Kurztext und das Kaution-Kennzeichen. Die übrigen Ansichten bleiben unverändert.

**Tests:** neu `tests/erstattung-abrechnung-person.test.mjs` (mit Beispieldaten: Sortierung, Rechnung, Summen, Kaution, Quittung nur im Druck).

## 4.25.0 – KC-DP-STANDBY-PDF

Bereitschaften aus DP2 werden getrennt über die bestehende Tagesveröffentlichung gelesen. Gesamt-, Einzel- und Admin-Druckansicht übernehmen Datum, Person und Zeit, ohne Dienste, Arbeitsstunden oder Besetzung zu verändern. Ältere DP2-Stände behalten den bisherigen Club-Bereitschaftsstand; eine ausdrücklich leere neue Liste entfernt veraltete Bereitschaft. Keine neue Tabelle, keine Kontaktdaten.

# Änderungen

## 4.88.0 – 2026-12-18 – 🌱 Garten: Samentütchen und Geburtstagsblume als „virtuell“ gekennzeichnet (KC-CLUB-GARTEN-VIRTUELL) · nur App · keine DB-Migration

Wunsch Hansi 18.12.2026: „Wenn Samentütchen in der Club-App vergeben werden, dass dort bei steht (virtuell). Sonst glaubt einer, er bekommt eine echte.“ – „Auch bei Geburtstag Blume.“
- Überall, wo ein Samentütchen oder die seltene Geburtstagsblume angekündigt oder verschenkt wird, steht jetzt „virtuell“ bzw. „in der App“:
  Fenster beim App-Start („dafür gibt es ein virtuelles Samentütchen für deinen Garten in der App“), Erinnerung, Kachel „Mein Garten“, Knopf und Fenster
  „🎁 Dein virtuelles Samentütchen“, „🎂 Dein Geburtstagsgeschenk (virtuell)“ mit „keine echte Blume“, Hinweis im Garten, Geburtstags-Vogel und Geburtstagskarte.
- Garten-Seite: kurzer Satz „🌱 Alles in deinem Garten ist virtuell – Samentütchen und Pflanzen gibt es nur in der App.“
- Hilfe („Mein Garten“, „Geburtstagsgeschenk“) um denselben Hinweis ergänzt.
- Sonst unverändert (Regel 1): Ablauf, Pflanzen, Fristen und Server bleiben wie sie sind.

**Tests:** neuer Test `tests/garten-virtuell.test.mjs`. **Rückweg:** App 4.87.0.

## 4.57.0 – 2026-12-14 – 🍬 Adventskalender: die letzten drei Süßigkeiten mit Foto (KC-CLUB-ADVENT-LETZTE) · App + Server · keine DB-Migration

Hansi 14.12.2026 (3 Fotos): „Hier die letzten Süßigkeiten für die 3 fehlenden Tage“ – erledigt den offenen Punkt aus 3.65.0 („16., 18., 22.: Foto + Name nachtragen“).
- **16.** 🍪 Karamellkeks · **18.** 🥥 Kokos-Praline · **22.** 🍬 Toffee-Küsschen – Fotos von Hansi, zugeschnitten auf 520 × 520 WebP, Hintergrund auf das Beige der übrigen Fotos abgeglichen (`advent/suess-karamellkeks.webp`, `suess-kokos-praline.webp`, `suess-kuesschen-toffee.webp`, je 13–16 KB).
- Die drei Türchen zeigen jetzt Foto und Namen statt „Hansi verrät bald, was es ist“ und haben den Knopf „🎁 Ja, den nehme ich“ (`AK_PREISE` in der App, `ADVENT_PREISE` im Server – gleich gehalten).
- Namen ohne Marke und ohne Farbe wie bei den anderen Süßigkeiten (KC-CLUB-ADVENT-OHNE-FARBE).
- Der Platzhalter-Baustein (`folgt: true`) bleibt erhalten, wird 2026 aber nicht mehr genutzt.

**Tests:** `tests/advent-preise.test.mjs` (App und Server gleich, Fotos vorhanden und klein) und `tests/advent-ohne-farbe.test.mjs` decken die neuen Einträge ab; dazu der neue Test `tests/advent-letzte.test.mjs`.
**Rückweg:** App + Server 4.56.0 bzw. 4.53.0.

## 4.56.0 – 2026-12-14 – 📰 Club-Küche: bessere Heftordnung, helle Clubfarben, fertiges Heft ohne Platzhalter (KC-CLUB-MAGAZIN-AUFBAU / -SAUBER / -FARBEN / -ALLERGENE) · nur App · keine DB-Migration

Wunsch Hansi 14.12.2026 nach dem Profi-Check des Magazins: „Setz die Verbesserungen in der Club-App um – bessere Farbauswahl, bessere Anordnung der Themen usw.“
- **Heftaufbau** wie bei Fachzeitschriften: Clubleben (Rückblick als Aufmacher, Termine) → Küche (Rezept, Backstube, Saison, Tipp, Küchenlatein) → Menschen (Porträt)
  → Unterhaltung (Roman, Bastelecke, Rätsel, Linktipps) → Küchenwitz „zum Schluss“. Inhaltsverzeichnis rechnet Sprünge und Seitenzahlen aus den tatsächlichen Seiten.
- **Neue Rubriken (optional):** 📣 Aus dem Club, 🤝 Spenden & Engagement, 📷 Nachgekocht, 🗂️ Aus dem Archiv – erscheinen nur, wenn ein Heft Inhalt dafür hat;
  im Entwurf sieht der Admin den Platz mit „Beitrag einsenden“.
- **Fertiges Heft ohne Baustellen:** In erschienenen Ausgaben (und bei Mitgliedern) sind Redaktionsplätze, offene Angaben („✍️ __“), leere Fotofelder und
  der Titelfoto-Hinweis ausgeblendet; Rubriken ohne Inhalt fallen weg. Auch im A4-Druck und im A5-Heft stehen offene Angaben nie mehr auf Papier.
  Stattdessen ein Kasten **„Mitmachen“** auf der Seite „Im nächsten Heft“. Der Admin-Entwurf bleibt unverändert mit allen Plätzen.
- **Farben:** Kästen hell in der Clubfarbe (Beige, weinrote Linie) statt Dunkelgrün – ruhiger, passt zu Weinrot/Gold, spart Tinte. Rubrikmarken dunkles Gold
  statt Gold auf Creme (lesbar), Links in Kästen weinrot, „Beitrag einsenden“-Knopf lesbar (vorher dunkel auf dunkel). Preisliste bleibt weinrot.
- **Typografie:** Bastelecke, Saison und Kästen mit derselben Leseschrift und denselben Abständen wie die Rezepte. Fachbegriffe werden in Zitaten nicht mehr erklärt.
- **Rezeptkarte:** Allergene (aus den 14 Hauptallergenen, nur was in den Zutaten steckt, mit Hinweis auf Fertigprodukte) und „🍷 Dazu passt“; Titelfoto-Feld
  (`titelbild`) und Titelthema-Marke über der ersten Schlagzeile.
- **Heft 1:** Rezept des Monats statt Witz auf dem Titel; Allergene für Hähnchen mit Spitzkohl und Feenküsse, Getränketipp zum Rezept.
- **Termine:** Schulferien nur NRW und Nachbarländer (Niedersachsen, Hessen, Rheinland-Pfalz), Feiertage nur die in NRW geltenden (Daten bleiben vollständig).

**Tests:** neu `tests/magazin-aufbau.test.mjs` (Reihenfolge, optionale Rubriken, Seitenzahlen, fertiges Heft/Entwurf, Druck, Farben, Allergene, Ferien);
`tests/magazin-heft.test.mjs` angepasst (offene Angaben im A5-Heft entfernt). Rückweg: App 4.55.0.

## 4.55.0 – 2026-12-13 – 🔗 Club-Küche Heft 1: sechs Linktipps mit QR-Codes (KC-CLUB-MAGAZIN-LINKTIPPS) · nur App · keine DB-Migration

Wunsch Hansi 13.12.2026: „bau die fünf Linktipps mit QR-Codes ein und kurze Begründung, warum der Link interessant sein könnte“, „einen Link zu Too Good To Go … um Lebensmittelretter zu werden“,
„Betriebe in Werne machen mit“, „spiele direkt ein und schaue ob noch andere Bündel auf Einspielen warten“.
- Rubrik Linktipps hat in Heft 1 jetzt Inhalt: Saisonkalender (BZfE), Reste-Rezepte („Zu gut für die Tonne!“), Too Good To Go, Verband der Köche Deutschlands,
  Veranstaltungskalender der Stadt Werne, „Gut essen und trinken“ (DGE, Gesundheit nur als Link). Je Tipp Bereich, Quelle, Begründung, antippbare Adresse und QR-Code.
- QR-Codes fest als SVG in `magazin/links/` (lib/qrcode, Fehlerkorrektur M, Rand 4) – auch für das gedruckte Heft und ohne Netz. Links am 13.12. geprüft
  (Too Good To Go blockt automatische Abrufe, offizielle Adresse). Hinweis: Für die Inhalte der verlinkten Seiten sind deren Betreiber verantwortlich.
- Untertitel der Rubrik ohne „(später)“. Bündel geprüft: keine offenen PRs, alle anderen Zweige bereits in main.

**Tests:** `tests/magazin-nr1.test.mjs` prüft sechs Links mit QR-Datei und Begründung.

## 4.50.0 – 2026-12-12 – 📰 Club-Küche Heft 1: Nachlese ergänzt – Fred aus der Eifel, einige Tage Vorbereitung (KC-CLUB-MAGAZIN-WM-NACHLESE) · nur App · keine DB-Migration

Wunsch Hansi 11.12.2026: „Unser langjähriges Mitglied Fred drückt uns aus der Eifel die Daumen für einen erfolgreichen Weihnachtsmarkt. Und einige Tage vor der Eröffnung liefen die umfangreichen Vorbereitungen“;
12.12. „Einspielen“ (11.12. um 12 Uhr durch Neustart der Sitzung verpasst, 23:50 schon von 4.48.0 belegt).
- Rückblick Weihnachtsmarkt: „Einige Tage vor der Eröffnung …“ statt „Zwei Tage …“; im Absatz zu Karla neu: „Unser langjähriges Mitglied **Fred** drückte uns aus der Eifel die Daumen …“.
- Bündel geprüft: alle anderen Zweige sind bereits in main.

**Tests:** `tests/magazin-nr1.test.mjs` prüft beide Sätze.

## 4.42.0 – 2026-12-10 – 🧑‍🍳 Club-Küche Heft 1: Porträt Hansi, Impressum mit Verantwortlichem und Auflage (KC-CLUB-MAGAZIN-PORTRAET / KC-CLUB-MAGAZIN-IMPRESSUM) · nur App · keine DB-Migration

Wunsch Hansi 10.12.2026: „Bau ein mein Portrait. Wie ich zum Kochen kam … Ein Foto folgt noch“; „nimm hinten verantwortlich für den Inhalt Klaus raus. Schreibe meinen Namen rein“;
„schreibe bei Erstausgabe Auflage 30 Stück hin“; „spiele direkt ein“.
- Rubrik „Mitglied im Porträt“ hat jetzt Heftinhalt: „Frikadellen, Rahmwirsing und ein Anruf von Fred“ – Mutters Sonntagsküche, Koch-AG, Fridbert „Fred“ Köhling,
  Lehre ab 1978 im Haus Pröbsting (Münster-Handorf), Baumhove, Marienhospital Lünen mit Meisterausbildung, seit 1991 im Köcheclub. Zahlenleiste, Kasten „Leibgericht“,
  Foto als sichtbarer Platz „Foto folgt“ (Feld `foto`/`bild` für später).
- Impressum im Magazin: „Verantwortlich für den Inhalt“ = Hans-Joachim Koch (statt Klaus Zander; Impressum der App unverändert). Heft 1: „Auflage – Erstausgabe – 30 Stück“.
- Bündel geprüft: alle anderen Zweige sind bereits in main.

**Tests:** `tests/magazin-nr1.test.mjs` prüft Porträt, Verantwortlichen und Auflage.

## 4.41.0 – 2026-12-10 – 📰 Club-Küche Heft 1: Vorwort angepasst, Weihnachtsmarkt 04.–13.12. (KC-CLUB-MAGAZIN-WM-NACHLESE) · nur App · keine DB-Migration

Wunsch Hansi 10.12.2026 („Änderungen für die erste Ausgabe“, „der richtige Zeitraum ist 04. bis 13.12.26“, „spiele direkt ein“).
- Vorwort: „was Ihr gerade in der Hand haltet bzw. auch in der Club-App findet, ist eine Premiere“; „Zehn Tage Weihnachtsmarkt“ statt elf; viele Hände, die vorbereitet,
  gekocht, gereinigt und den Standdienst gemacht haben – „Und die Nachbereitung nicht zu vergessen!“; Dank „an alle, die dabei waren, auch hinter den Kulissen“.
- Rückblick: Zeitraum 4. bis 13. Dezember 2026 (Vorspann und Zahlenleiste „04.–13.12.“).
- Bündel geprüft: alle anderen Zweige sind bereits in main.

**Tests:** `tests/magazin-nr1.test.mjs` prüft Vorwort und Zeitraum.

## 4.24.0 – 2026-12-07 – 💌 Gemeinsame Karte: Mitglieder sehen sie wieder · Unterschriften rutschen in die nächste Reihe · Geburtstags-Vogel zeigt die Karte (KC-CLUB-GK-MELDUNG, KC-CLUB-GK-ZWEITE-REIHE, KC-CLUB-GBV-KARTE) · App + Server · keine DB-Migration
Wunsch Hansi 07.12.2026: „Die Geburtstagskarte für Mitglieder, die gerade noch z. B. für Klaus aktiv ist, müssen die Mitglieder noch sehen, die noch nicht unterschrieben haben.
Und schau, dass die weiteren Unterschriften in die zweite Zeile rutschen, damit sie nicht zu klein werden.“
- **🔕 Meldungen ankreuzen:** die gemeinsame Karte hat jetzt **eigene Zeilen** (vorher unter „🎂 Geburtstage, Freud und Leid, Karten“, Push/E-Mail aus):
  - 📱 **„💌 Gemeinsame Karte zum Unterschreiben“** – Vorschlag **Push an**, E-Mail aus (einmal beim Start der Karte, nie an die beschenkte Person).
  - 🪟 **„💌 Gemeinsame Karte: Magst du auch unterschreiben?“** – Vorschlag **an**: die Frage beim Öffnen der App (nur wer noch nicht unterschrieben hat, bis unterschrieben
    oder „Nein, danke“) und die Zeile in der Info-Leiste – die läuft jetzt auch durch, wenn die Info-Leiste sonst aus ist (wie der Adventskalender).
  - Neue Zeilen gelten mit ihrem Vorschlag, auch wenn die Tabelle schon gespeichert ist; Hansi kann sie wie jede Zeile abhaken.
- **Karte mit vielen Unterschriften:** bis 6 Gesichter wie bisher. Ab 7 wird das Motiv kleiner und rückt nach oben, Überschrift und Text rücken mit – die weiteren
  Gesichter kommen in eine 2. bzw. 3. Reihe in fast voller Größe (vorher wurden alle in eine Reihe gequetscht und winzig). Erst ab etwa 19 werden sie etwas kleiner.
- **🎁 Geburtstags-Vogel mit Karte** (Wunsch Hansi 07.12.: „im Text noch dabei, dass eine Geburtstagskarte verfügbar ist. Ein Button … und die Karte öffnet sich“):
  unter „Happy Birthday – Alles Gute, Klaus! 🎂“ steht jetzt **„💌 Für Klaus gibt es eine Geburtstagskarte.“** mit Knopf **„Zur Karte – unterschreiben“** (nur, wer noch
  nicht unterschrieben hat; Zeile „💌 Gemeinsame Karte“ in Meldungen ankreuzen). Das **Geburtstagskind** sieht „💌 Deine Geburtstagskarte vom Club ist da!“ mit
  **„Karte öffnen“** – aber erst, wenn die Karte verschickt ist (offene Karten bleiben geheim). Mit Karte bleibt die Anzeige 15 statt 5 Sekunden stehen; nur der Knopf ist antippbar.
  Server: `init` liefert am eigenen Geburtstag `gkMeineKarte` (eine kleine Abfrage, nur an diesem Tag), `gk_gemeinsam_liste` mit `meine: true` die an mich verschickten Karten
  (höchstens 30 Tage), `gkOffen` nennt jetzt auch, für wen die Karte ist.
- **Nachtrag „Meldungen ankreuzen“** (Hansi 07.12.: „Ja Nachtrag“): zwei Start-Fenster kamen trotz Tabelle, weil sie keine Zeile hatten – jetzt eigene Zeilen,
  Vorschlag **aus**: 🏃 „Einladung zur Bewegung“ und 🧩 „Kachel-Vorschlag / Ansicht erweitern“ (die Nutzung wird für später weiter gezählt).
- Die beschenkte Person sieht eine **offene** Karte nirgends (Start-Frage, Liste, Unterschreiben, Push, Info-Leiste, Vogel) – geprüft im Test.
- Tests `tests/meldungen.test.mjs`, `tests/gk-nachfrage.test.mjs` erweitert, neu `tests/gbv-karte.test.mjs`. Rückweg: App + Server 4.23.0.

## 4.23.0 – 2026-12-07 – 📨 Antragsmail nachschicken im Büro-Eingangskorb (KC-CLUB-ERSTATTUNG-NACHSENDEN) · App + Server · keine DB-Migration

Wunsch Hansi 07.12.2026 („Check noch mal alles, damit die Anträge auch angekommen sind“): 4 Erstattungsanträge vom 06./07.12. liegen im Eingangskorb, die Antragsmail
an Kassenwart/Clubsprecher ging wegen der Meldungen-Tabelle aber nicht raus (behoben in 4.22.0). Bisher gab es keinen Weg, sie nachzuschicken.
- **Büro → 📥 Eingangskorb → Erstattung:** Fehlt die Mail, steht dort „⚠️ Die Antragsmail ist nicht rausgegangen“. Der Admin sieht den Knopf **📨 Antragsmail nachschicken**.
  Die Mail ist dieselbe wie beim Einreichen, mit Belegen und Kopie an den Antragsteller.
- Server-Aktion `erstattung_mail_nachsenden`: nur Admin, nur offene Anträge, abgelehnt, wenn die Mail schon rausging (kein Doppel). Als Pflicht-Mail wie in 4.22.0.
  Ergebnis in `versand` (mit `nachgesendet_von/_am`), Protokoll `erstattung_mail_nachgesendet`.
- Empfänger und Mailtext stehen jetzt in **einer** Funktion `erstattungAntragMail()`, die Einreichen und Nachsenden gemeinsam nutzen.

**Tests:** `tests/erstattung-pflichtmail.test.mjs` erweitert; `tests/app-vertrag.test.mjs` (BCC-Prüfung) zeigt auf die gemeinsame Funktion.

## 4.22.0 – 2026-12-07 – 💶 Erstattungsantrag geht wieder per Mail raus – trotz Meldungen-Tabelle (KC-CLUB-ERSTATTUNG-PFLICHTMAIL) · App + Server · keine DB-Migration

Fund 07.12.2026 (Bildschirmfoto von Frank): „Die Mail konnte nicht verschickt werden – bitte später nochmal versuchen oder Hansi Bescheid geben.“ Ursache: Seit dem
Einschalten der Meldungen-Tabelle (4.17.0, 06.12. abends) ist die Zeile „💶 Kasse und Abrechnung“ aus – damit wurde auch die **Antragsmail an Kassenwart/Clubsprecher**
verschluckt (`ausgeschaltet`), und der Server meldete einen Fehler, obwohl der Antrag schon gespeichert war. Folge: 4 Anträge ohne Mail, einer davon doppelt eingereicht.
Entscheidung Hansi: „Antrag immer mailen“.
- **Pflicht-Mail:** `routerSenden(…, { pflicht: true })` überspringt nur die Meldungen-Tabelle. Der Erstattungsantrag selbst (`club-erstattung:…`, auch Sammel-Abrechnung)
  ist der Vorgang, keine Meldung. Stumm-Sperre und „keine Benachrichtigungen“ gelten weiter. Eingangskorb-Push und Bestätigung bleiben an der Tabelle.
- **Kein Fehler mehr nach dem Speichern:** Klappt die Mail trotzdem nicht, antwortet der Server `ok` mit `mailOffen` (Protokoll `erstattung_mail_offen`). Die App leert den
  Entwurf und sagt „gespeichert, liegt im Büro-Eingangskorb – bitte NICHT noch einmal senden“. So entsteht kein Doppel-Antrag mit doppelt gebuchten Stunden mehr.
- **Nebenbei gefunden:** `auszahlung` und `bemerkung` standen beim Senden versehentlich im Kommentar. „Bar“ und die Bemerkung kamen deshalb nie beim Server an (immer
  „Überweisung“). Sie gehen jetzt wieder mit.

**Tests:** neu `tests/erstattung-pflichtmail.test.mjs`; `tests/app-vertrag.test.mjs` (BCC-Prüfung) nimmt die neue Option an.

## 4.21.0 – 2026-12-07 – 📰 Club-Küche Heft 1: Rückblick Weihnachtsmarkt 2026 (KC-CLUB-MAGAZIN-WM-NACHLESE) · nur App · keine DB-Migration

Wunsch Hansi 07.12.2026: Stichpunkte zum Weihnachtsmarkt → Text für die Nachschau, „Baue den Text schon mal in das Magazin Clubküche ein in die erste Ausgabe“, „Einspielen, aber Bündel prüfen“.
- Rubrik Rückblick in Heft 1 (Januar 2027): „Zwei Hütten, eine Tonne Grünkohl und ganz viel Herz“ – Dank an alle Helfenden (Namen fett), Hinweis „nur kleine Auszüge“ kursiv,
  Bilderrechner, Bilanz, Schlusswort. Eckdaten: 02.–14.12., 1 Tonne Grünkohl, 260 Liter Sauerkraut, 1.800 Mettendchen; „Helfende“ bleibt sichtbarer Platzhalter.
- Absätze im Rückblick erlauben jetzt **fett** und *kursiv* (`magInline`). Weitere Punkte von Hansi folgen.
- Bündel geprüft: alle anderen Zweige sind bereits in main.

**Tests:** `tests/magazin-nr1.test.mjs` prüft den neuen Text samt fett/kursiv.

## 4.20.0 – 2026-12-06 – 🚗 Anfahrt zum Markt: echte km statt Luftlinie eintragen (KC-CLUB-ANFAHRT-ECHT) · App + Server · keine DB-Migration

Wunsch Hansi 06.12.2026: bei Thomas Hess „was richtig ist und nicht Luftlinie“ – 18 km Anfahrt (hin und zurück 36 km). Bisher wurde „Anfahrt zum Markt“ nur aus der
Postleitzahl geschätzt (Luftlinie × 1,3); eintragen ließ sich nichts.
- **Clubleitung trägt die echte Strecke ein:** Mitglied öffnen → Zeile „🚗 Anfahrt zum Markt Werne“ → **✏️ km** → km für **einen Weg** eingeben. Leer lassen = wieder schätzen.
  Gespeichert in `kc_club_person_einstellung` (Schlüssel `anfahrt_km`, mit wer/wann), Protokoll `anfahrt_km_gesetzt`. Nur Clubsprecher, Kassenwart, Admin (`nurVorstand`).
- Eingetragen heißt es „**18 km Fahrt (eingetragen)**“ statt „ca. … km Fahrt (Luftlinie … km)“ – in der Mitglied-Ansicht, in „Meine Daten“ und in der Büro-Liste „Anfahrt“
  (sortiert jetzt nach Fahrt-km, damit eingetragene km mitzählen).
- **Dienstplan** nimmt dieselbe Zahl: Ausnahme je Person im Plan (`anfahrtKm`) → eingetragene echte km → Schätzung aus der PLZ. Ohne Eintrag ändert sich nichts.
- Getrennt davon bleibt das **Fahrtprofil** (km hin und zurück für die Fahrtkosten-Abrechnung) – das stellt weiterhin jedes Mitglied selbst ein.

**Tests:** neu `tests/anfahrt-echt.test.mjs` (Rechnung, Anzeige, Rechte, Protokoll, gleiche Quelle für Anzeige und Dienstplan); `tests/app-vertrag.test.mjs` an die neue Anzeige angepasst.

## 4.19.0 – 2026-12-06 – 🧾 Kassen live: Filter nach Art, Bediener und Zahlweg · Helfer/Personal mit eigener Summe · Auffällig mit Unterarten (KC-CLUB-KASSEN-ARTFILTER) · App + Server · keine DB-Migration

Wunsch Hansi 06.12.2026 (Bildschirmfoto „Buchungen und Meldungen“): „Baue hier noch weitere Filter ein. Nach Meldungen wie Helfer, Personal, Pseudonym, Pfand usw.“ –
„Helfer und Personal bitte mit eigener Summe“, Auffällig mit Unterarten: „ja“. Konzept: KICC `docs/KONZEPT-BUCHUNGSFILTER.md`.
- **Art-Chips** statt „Alle · Verkäufe · Auffällig“: Alle · 🧾 Verkauf · ♻️ Pfand · 🤝 Helfer · 🧑‍🍳 Personal · ↩️ Storno · 🕒 Kommen/Gehen · 📡 Technik · ❓ Unbekannt · ⚠️ Auffällig –
  mit Anzahl, mehrere gleichzeitig (ODER), eine wischbare Zeile; Chips ohne Treffer sind ausgeblendet. **„Verkauf“ zeigt jetzt nur echte Verkäufe** (ohne Helfer, Personal, Pfand, Storno).
- **Bediener (Pseudonym) und Zahlweg** als Auswahl neben Zeitraum und Kasse – erkannt aus den geladenen Meldungen, keine feste Liste. Kasse oder Bediener in einer Zeile antippen setzt den Filter.
- Bei aktivem Filter: „Σ gezeigt: n Buchungen · Betrag“ (als Auszug markiert, wenn nicht alle Meldungen geladen sind) und „✕ Filter zurücksetzen“.
- **Helfer und Personal mit eigener Summe** in jeder Kassen-Kachel und in Gesamt („davon 9× Helfer 40,50 €“). Umsatz und Verkäufe zählen wie bisher – keine bekannte Zahl ändert sich.
  Server und App zählen mit derselben Regel (`klZaehlen`); der Server gibt dafür den Buchungstyp mit.
- **Auffällig mit Unterarten** (zweite Chip-Zeile): die bisherigen Gründe unverändert (Storno/Reklamation, Verbindung weg, Abschluss fehlt, Fehlermeldung, unbekannte Art) und neu
  💶 ab 100 €, ♻️ Pfand gehäuft (≥ 5 an einer Kasse in 10 Min.), 🧑‍🍳 Helfer/Personal gehäuft (≥ 3 je Bediener in 30 Min.). Schwellen an einer Stelle (`KL_AUFF_GRENZEN`).
- Gefiltert wird nur in der App aus den schon geladenen Daten – keine zusätzliche Abfrage.

**Tests:** `tests/kassen-live.test.mjs` erweitert (Art-Zuordnung, ODER/UND, Zahlweg, Helfer-/Personal-Summen auch mit älteren Server-Summen, Schwellen der neuen Unterarten, bisherige Auffällig-Regel gleich).

## 4.18.0 – 2026-12-06 – 🧑‍🍳 Dienstgruß als eigene Zeile in „Meldungen ankreuzen“ (KC-CLUB-MELDUNGEN-DIENSTGRUSS) · Server · keine DB-Migration

Hansi 06.12.2026 nach dem Einschalten der Tabelle: „Ja, Dienstgruß als eigene Zeile bauen und einspielen“ – der Dienstgruß steckte in „🗓️ Dienstplan und Dienste“
zusammen mit Planänderung, Dienst-Tausch, Dienstwünschen, Vertretung und Stempel; die Zeile war aus, also kam auch kein Dienstgruß.
- Neue Zeile **🧑‍🍳 Dienstgruß** (Vorabend-Hinweis `club-dienst`, Morgengruß aus dem Sollplan `club-dp-gruss`, Kochjacke + Wetter `club-dienst-gruss`).
  Vorschlag **📱 Push an, ✉️ E-Mail aus** – gilt sofort, weil die Zeile neu ist (noch kein Haken gespeichert). Wer kein Push hat, bekommt ihn damit nicht.
- „🗓️ Dienstplan und Dienste“ ohne diese drei, sonst unverändert (aus).
- Die App braucht keine Änderung (Tabelle kommt vom Server); Version trotzdem gemeinsam erhöht (Versionsvertrag).

**Tests:** `tests/meldungen.test.mjs` erweitert (Zuordnung der drei Kennungen, Vorschlag).

## 4.17.0 – 2026-12-06 – 🔕 Meldungen ankreuzen: eine Tabelle für alle Push, E-Mails und Start-Fenster (KC-CLUB-MELDUNGEN) · App + Server + Termine · keine DB-Migration

Wunsch Hansi 06.12.2026: „Ich stehe massiv in der Kritik, weil in der Club-App zu viele Meldungen angezeigt werden, zu viele Push, zu viele E-Mails usw.
Schalte alles aus, was geht, keine Hilfe anbieten, keine Hinweise. Nur die Gruß-Nachricht und Adventskalender melden, sonst nix.“ –
„Bau alles mit einer Liste oder Tabelle, wo ich ankreuzen kann, welche Meldungen eingeschaltet werden sollen.“
Konzept: KICC `docs/KONZEPT-CLUB-APP-STILL.md`.

- **Admin → 🛠️ → 🔕 Meldungen ankreuzen:** oben ein Hauptschalter („Tabelle AN – nur Angehaktes meldet sich“ / „AUS – alles wie bisher“),
  darunter **26 Zeilen Push/E-Mail** (Spalten 📱 Push und ✉️ E-Mail) und **14 Zeilen Fenster in der App** (Spalte 🪟). „↩️ Vorschlag einsetzen“, „💾 Speichern“.
- **Vorschlag** = Wunsch Hansi: 📣 Gruß-Nachricht (Startnachricht) und 🕯️ Adventskalender an; dazu, was sonst nicht funktioniert oder der Sicherheit dient
  (🚨 Notfall, 📞 Anruf/Anklopfen, 🔑 Anmelde-Link/Code/neues Gerät, 🛠️ Technik nur an den Admin, ⏰ selbst gestellte Erinnerungen, 💬 persönliche Nachricht nur als Push,
  🏎️ Express). Alles andere aus: Gruppen-Chats, Sammel-E-Mail, Erinnerungen, Termine, Dienste, Aufgaben, Protokolle, Pinnwand, Tipp des Tages, Hilfe-Angebote,
  „Neu in Version“, Rückfragen beim Öffnen, Info-Leiste (läuft dann nur noch mit dem Adventskalender).
- **Nach dem Einspielen ist die Tabelle AUS** – nichts ändert sich, bis Hansi sie einschaltet.
- **Server:** Registry `supabase/functions/kc-club/meldungen.js` (jede Versand-Kennung → eine Zeile; Unbekanntes → „❔ Alles andere“, aus). Prüfung an der
  einen Stelle, durch die jeder Push und jede Mail geht (`routerSendenRoh`, vor der Sammel-E-Mail). „Nur Push“ nimmt die vorhandene Regel `club_pinnwand_push`
  (nur Push, Vorlage kc_club_v1), „nur E-Mail“ die `_mail`-Regel der Familie; Kopien (CC/BCC) fallen ohne ✉️ weg. Nachsenden durch den Admin bleibt ausdrücklich.
  Wahl in `kc_club_konfig` „meldungen“ (keine Migration), 60 s im Speicher; nicht lesbar → letzter Stand, sonst wie bisher (in der Tabelle „⚠️ nicht lesbar“).
  Nicht Gesendetes wird je Zeile nur gezählt (ohne Inhalt, ohne Empfänger – Regel 19).
- **Chat:** Versand sagt jetzt `kcGruppe` – so trennt die Tabelle persönliche Nachrichten (auch @Erwähnung) von Gruppen-Nachrichten.
- **Termine (`kc-termine`):** gleiche Tabelle, Zeilen „📅 Treffen und Termine“ bzw. „🛠️ Admin“ (an, sobald Push oder E-Mail angehakt ist).
- **App:** `meldungAn(id)` am Anfang jedes Start-Fensters (Gruß, Advent, Begrüßung, Notfall/Express, „Warst du das?“, Ungelesen, Tipp des Tages, Rundgang/Filme/Einweisung/
  Unterstützung/Einrichtung/Ansicht/Feedback, Neu in Version, Pinnwand, Rückfragen, Push wieder einschalten, Spiel/Garten/Geburtstag, Info-Leiste).
  Gilt auch für den Admin. Rückmeldungen auf eigenes Tippen bleiben.

**Tests:** neu `tests/meldungen.test.mjs` – jede Versand-Kennung im Server hat eine Zeile (neue Kennung ohne Zeile → rot), keine Zeile nennt eine Kennung, die es nicht gibt,
Entscheidung je Weg (an/aus/nur Push/nur Mail/Kopien/Sammel-E-Mail), Vorschläge = Wunsch Hansi, Vorschläge in kc-termine gleich, jede Fenster-Zeile hat ihre Sperre in der App.

## 4.16.0 – 2026-12-05 – 🗓️ Dienstplan drucken: jeder Tag passt aufs Blatt (PC, Android, iPhone) · nur einen Tag drucken · App

### 🗓️ Dienstplan-Blätter: gemessen statt gestreckt (KC-CLUB-DP-BLATT-GEMESSEN)
Nur App · keine DB-Migration · keine Server-Änderung
Fund Hansi 05.12. (Bildschirmfoto Druckvorschau): „ich will den Samstag drucken, aber auf eigene Seite – hier ist das PDF verschoben“ –
auf Blatt 1 (Fr 04.12. + Sa 05.12.) lag Leon über der Fußzeile, Bedarf/Ampel waren abgeschnitten. „Auch auf iPhone muss es passen! Bitte genau prüfen!“
- **Ursache 1:** Das Dienstplan-Blatt („plan“) war eine flex-Spalte, die Tabelle wurde auf die Blatthöhe gezogen. Als flex-Element bekommt eine Tabelle im Druck
  (Chrome, Safari) eine kleinere Box als ihre Zeilen; die Prüfung „passt das Blatt?“ (3.80.0) maß ohne flex und sah den Überlauf nicht (nachgestellt: 20,6 mm zu viel).
  Jetzt normaler Fluss, die Fußzeile steht fest unten im Blatt; das Füllen bis unten macht `dpdBlaetterEinpassen` gemessen über die Zeilenhöhe (`--zh` bis 1,8).
- **Ursache 2:** Der Messrahmen (und PDF/iPhone-Teilen) übernimmt nur `#druck`-Regeln, nicht `* { box-sizing: border-box }` der App – Zellen mit Innenabstand waren
  dort höher als im Druck. Jetzt gilt die Regel auch für `#druck .dpd`.
- Die Prüfung misst im echten Layout (kein Umschalten auf `display: block` mehr) und zählt jede Tabellenzeile mit.

### 📄 Übersichtsblätter nicht mehr abgeschnitten (KC-CLUB-DP-BLATT-GANZ-SICHTBAR)
Beim genauen Prüfen gefunden (Testdaten mit 20 Markttagen): „Regelzeit und Besetzung“ verlor die Fußzeile, „Hier fehlen noch Helfer“ die letzten Tage.
Blätter ohne Tagesraster werden jetzt gemessen verkleinert (`transform: scale`, bis 60 %; misst in allen Browsern gleich). Passt es auch dann nicht,
läuft das Blatt in voller Größe auf die nächste Seite weiter (`dpd-lang`) statt Zeilen abzuschneiden.

### 📅 Nur einen Tag drucken (KC-CLUB-DP-EIN-TAG)
Dienstplan und Wunschplan („alle Tage“): neues Feld **„📅 Nur einen Tag drucken“**. Leer = wie bisher alle Tage; mit Datum kommt nur dieser Tag auf ein eigenes Blatt
(ohne Übersichts- und Auswertungsblätter, Überschrift „… · Sa 05.12.“, Stunden „ges.“ weiter über alle Tage). Datum ohne Markttag → Hinweis, nichts wird gedruckt.

**Tests:** neu `tests/dp-blatt-gemessen.browser.mjs` (Android, iPhone-Bildschirm/Kennung, PC × alle Tage, sehr volle Tage, 2 Blätter breit, große Schrift, Wunschplan,
nur ein Tag): jede Zeile über der Fußzeile, Fußzeile im Blatt, Browser-PDF und App-PDF mit so vielen Seiten wie Blätter. Gegen 4.14.0/4.15.0 rot (Sa 05.12. 20,6 mm über der Fußzeile),
jetzt grün. `tests/dp-blatt-gemessen.test.mjs` (Vertrag, offline). Hinweis: iPhone ist in Chromium nachgestellt (Bildschirm, Kennung, Pixeldichte) – Safari selbst läuft hier nicht.
## 4.15.0 – 2026-12-05 – 🖨️ Mitgliederliste füllt die A4-Seite, größere Schrift (KC-CLUB-ML-GROSS) · nur App · keine DB-Migration
Wunsch Hansi 05.12.2026: „Die Schrift ist zu klein. Nutze die komplette A4 aus, um alles etwas größer und leserlicher darzustellen.“
Seit 3.75.0/3.87.0 (eine Seite) war die Schrift fest 3,1 mm (≈ 9 pt, „Alle Daten“, „KFZ“) bzw. 3,5 mm (≈ 10 pt) – oft blieb die halbe Seite leer.
- **Seite füllen:** Beim Drucken misst die App (unsichtbar, wie beim Dienstplan-Blatt) und vergrößert Schrift, Zeilenabstand und Spaltenbreiten gemeinsam,
  bis Kopf + Liste + Fuß die Seite füllen – höchstens 5 mm (≈ 14 pt), **immer auf einer Seite**, gemessen mit 12 mm Druckerrand + 4 mm Reserve.
  Passt schon die alte Schrift nicht (sehr viele Mitglieder), bleibt sie wie bisher. Bei breiten Listen probiert die App auch eine zweizeilige Anschrift
  (Straße / PLZ Ort) und nimmt, was die größere Schrift ergibt.
- **Leichter zu lesen:** jede zweite Zeile hellbeige, Kopfzeile weinrot, kräftigere Trennlinien, Telefonnummern und Kennzeichen sauber untereinander.
- Mit 17 Mitgliedern (erfundene Daten, üblich lang): Übersicht/Telefon/Adressen/Anfahrt 3,5 → 5 mm, Unterschriften/Abhaken → 4,3 mm, Alle Daten/KFZ 3,1 → 3,7 mm.
- Tests: `tests/ml-eine-seite.browser.mjs` prüft jetzt alle 8 Listenarten mit 10 und 12 mm Rand (eine Seite, Schrift größer); `tests/ml-kfz.test.mjs` angepasst.
- Rückweg: App 4.14.0.

## 4.14.0 – 2026-12-05 – Bündel: 🧾 Kassen live Standby + 📈 Statistik · ⌨️ Dienst-Uhrzeit eintippen · 📒 Stempelbuch Veranstaltung ergänzen · App + Server

### 🧾 Kassen live: Standby grau, „heute nicht im Einsatz“, 📈 Statistik (KC-CLUB-KASSEN-STANDBY / -RUHEND / -STATISTIK)
App + Server · keine DB-Migration in der Club-App (Migration im Repo Kasse)
Fund Hansi 05.12. am Weihnachtsmarkt (Bildschirmfotos): „Warum sind die Kassen gelb, die Buchungen laufen doch, und warum geht zwischendurch die Verbindung immer verloren?“
Kasse 1/2 standen den ganzen Tag gelb (5×/1× „Verbindung weg heute“), Kasse 3 rot („1 Problem“), obwohl sie nicht aufgestellt war.
- **Gelb wegen „Verbindung weg“ nur noch, wenn der letzte Abbruch höchstens 15 Min. her ist.** Die Zahl für heute bleibt stehen, mit Uhrzeit des letzten Abbruchs
  (`klZaehlen` merkt `wegZuletzt`, gleich in Server und App).
- **🌙 Standby:** Ursache der Abbrüche war der Bildschirm-Timeout der Tablets (Android hält den Browser an, keine Lebenszeichen). Die neue Kasse meldet „Bildschirm aus“
  (`screen_off`) und der Mini-PC danach „Bildschirm wieder an“ (`screen_on`) statt „Verbindung verloren/wieder da“ (Repo Kasse, KASSE-STANDBY, gleicher Arbeitszweig).
  In der Ampel steht die Kasse dann **grau (ℹ️)** „Bildschirm aus seit HH:MM (Standby)“ statt gelb/rot; nicht auffällig.
- **💤 Heute nicht im Einsatz:** Knopf an gelben/roten Kassen. Die Kasse steht grau statt rot, solange sie sich nicht meldet; gilt nur für heute (deutsche Zeit),
  „↩️ Doch im Einsatz“ nimmt es zurück. Server-Aktion `kassen_live_ruhend` (gleiche Freigabe wie Kassen live, protokolliert), Club-Einstellung `kassen_live_ruhend`, keine Migration.
- Grau ist nie „OK“ (Regel 11): eigenes Symbol ℹ️, Kopfzeile nennt „N× grau“.
- **📈 Statistik (KC-CLUB-KASSEN-STATISTIK):** neuer Reiter in Kassen live (gleiche Freigabe). Je Kasse und Tag: Überblick-Tabelle (Verfügbarkeit %, verbunden/Standby/weg,
  Antwortzeit typisch/langsamste, Akku min.), Tagesleiste (grün verbunden, grau Standby, rot weg, „keine Daten“, Striche = Buchungen), Antwortzeit-Kurve
  (logarithmisch, Hilfslinien 200 ms / 1 s / 3 s), Balken „Verbindung weg“ gegen „Bildschirm dunkel“, Akku-Kurve (30 % / 15 %), Markttage im Vergleich.
  Selbst gezeichnetes SVG, keine Bibliothek; Tag wählbar (‹ ›, Datum). Server-Aktion `kassen_statistik` (nur lesen; von den Buchungen nur Kasse + Uhrzeit).
  Quelle: 5-Minuten-Fenster des Mini-PCs (Repo Kasse KASSE-STATISTIK Stufe 1+2, Migration `20261205_kc_kassen_statistik.sql` dort). Ohne Migration steht
  „noch nicht eingerichtet“. Im Statistik-Reiter keine Live-Abrufe alle 20 s, die Statistik selbst höchstens alle 5 Min.
  Festlegung Hansi 05.12.: Sicht wie Kassen live, Fenster 90 Tage / Tagessummen Saison, Akku ja, gelb ≥ 1 s, rot ≥ 3 s.
- Test `tests/kassen-live.test.mjs` erweitert. Rückweg: App + Server 4.13.0.
- **Am Stand trotzdem empfohlen:** Bildschirm-Timeout der Kassen-Tablets auf die längste Zeit stellen, Tablets am Strom lassen.

### ⌨️ Dienst beginnen/beenden: Uhrzeit eintippen (KC-CLUB-DS-EINTIPPEN) · nur App
Wunsch Hansi 05.12.2026 (Bildschirmfoto „Gegangen um 14:40“): „Hier muss auch manuelle Eingabe möglich sein. Ich war heute von 10.00 bis 10.30 vor Ort.
Das kann ich hier nicht eintragen in diesem Fenster.“
- Unter jeder Uhr im Blatt „Dienst beginnen/beenden“ (Kommen, Gehen, Nachtragen) steht jetzt „⌨️ oder Uhrzeit eintippen“ mit einem Uhrzeit-Feld
  (am Handy öffnet sich die Uhrzeit-Auswahl). Die Knöpfe −1 Std./−5/+5/+1 Std., „Jetzt“ und „Wie geplant“ bleiben unverändert.
- Gleicher Tag wie die angezeigte Zeit, minutengenau. Eine Zeit in der Zukunft wird auf jetzt begrenzt (wie bei den Knöpfen), mit Hinweis.
- Auch im Fenster „✏️ Kommen/Gehen ändern“ (eigene Buchung korrigieren) kann die Uhrzeit eingetippt werden.
- Die Regeln prüft weiter der Server (Gehen nach Kommen, höchstens 12 Std., Grund ab 15 Min. Abweichung).
- Englisch: „or type the time“. Test: `tests/dienst-stempel.test.mjs`.

### 📒 Stempelbuch: fehlende Veranstaltung beim Nachtragen ergänzen (PR #284)
Befund 05.12.: Ein Nachtrag aus der App am nächsten Morgen (KC-0013, Gehen 04.12. 22:00) bekam keine event_id und fehlte im DP2-Istplan.
- Trigger `kc_dp_stempel_event_ergaenzen` ergänzt vor dem Einfügen fehlende event_id/member_no; vorhandene Werte bleiben.
- Migration `20261205_kc_dp_stempel_event_ergaenzen.sql` war schon am 05.12. eingespielt (wiederholbar). Test `tests/dienst-stempel-event.test.mjs`.

## 4.13.0 – 2026-12-05 – 🧾 Kassen live: nach Tag und Kasse filtern (KC-CLUB-KASSEN-FILTER) · App + Server · keine DB-Migration
Wunsch Hansi 05.12.2026 (Bildschirmfoto Kassen live): „Nach Datum filtern, nach Kasse filtern. Aber nicht zu viel Platz verschwenden. Die Beträge müssen nach Filter anzeigen.
Aber auch nach alles anzeigen usw.“
- Eine schmale Zeile mit zwei Auswahlfeldern über den Beträgen: **📅 Zeitraum** (Heute · Gestern · die 5 Tage davor einzeln · Letzte 7 Tage · Letzte 30 Tage · Alle Tage ·
  „Anderer Tag …“ mit Kalender) und **🧾 Kasse** (Alle Kassen · Kasse 1 · Kasse 2 …). Vorgabe beim Öffnen wie bisher: Heute, alle Kassen.
- Die **Beträge folgen dem Filter**: Kacheln, Gesamt (bei einer Kasse nur deren Kachel), Pfand, Anzahl „Auffällig“ und die Liste. Überschrift sagt, was gilt
  („💶 Gestern (04.12.2026) · Kasse 2“, „29.11.–05.12.2026“, „Alle Tage (bis …)“). Bei mehreren Tagen steht in der Liste das Datum über der Uhrzeit.
- Server `kassen_live`: neuer, freiwilliger Wert `zeitraum` (`heute` | `gestern` | `7` | `30` | `alle` | `JJJJ-MM-TT`, nie in der Zukunft; alles andere = heute).
  Summen und Liste nur aus diesem Zeitraum (deutsche Tage); Antwort enthält `zeitraum`, `summe_voll`, `liste_voll`. Folgeabrufe unverändert (nur Neues); die App zählt
  Neues nur, wenn es in den gewählten Zeitraum fällt. Die Kasse filtert die App aus denselben Daten (keine zusätzliche Abfrage).
- Regel 11: Die App zeigt den Zeitraum an, den der Server wirklich geliefert hat (älterer Server → „Heute“). Reichen die Summen-Seiten nicht (sehr langer Zeitraum),
  steht „⚠️ Summen unvollständig“ da. Die Ampel oben zeigt immer den Zustand **jetzt**; „Verbindung weg heute“ nur bei Zeitraum Heute.
- Geändert: „Heute“ zeigt in der Liste nur noch Meldungen von heute (vorher die letzten 400, auch von gestern) – dafür gibt es jetzt „Gestern“.
- Test `tests/kassen-live.test.mjs` erweitert. Rückweg: App + Server 4.12.0.

## 4.12.0 – 2026-12-05 – 🧾 Kontoauszug in „Mein Stundenkonto“ – wie in DP2 (KICC-F-115 / KC-CLUB-KONTOAUSZUG) · App + Server · DB-Migration
Wunsch Hansi 05.12.2026: „In Club App bei Mein Stundenkonto muss ein Button Kontoauszug hin und dann als PDF anzeigen und drucken und weiterleiten und in Ordner ablegen.
Schau in dp3, wie der Auszug aufgebaut ist.“ Entscheidungen: Wunsch-Spalte ja · Auszug eines Mitglieds in dessen Ordner · DP2 im selben Zug (Build 340) · Grafikseite an.
Konzept: KICC `docs/KONZEPT-CLUB-KONTOAUSZUG.md`.
- **Meins → ⏱️ Mein Stundenkonto → 🧾 Kontoauszug**: Auswahl Von/Bis (übernimmt den Filter), Veranstaltung, Spalten (alle Abweichungen / kompakt), Tage (mit Eintrag / alle),
  Grafikseite (an). Vorschau A4 quer im Aufbau des DP2-Kontoauszugs: je Tag Wunsch · Soll · Ist geprüft · Ist aus Buchungen · Δ W→S · Δ S→I · Δ W→I · Tageszeit,
  Marker (korrigiert, Buchung fehlt, nicht da, Rückmeldung offen …), 12 Tage je Blatt, Summenblock wie DP2, Grafikseite (Säulen je Tag, Gesamt, Tagesverlauf).
- Aus der Vorschau wie überall: 🖨️ Drucken · 📄 PDF speichern / teilen (WhatsApp, Mail …) · 💬 In der Club-App senden · 🗄️ ablegen.
  Eigener Auszug → „In meinem Ordner ablegen“. Auszug eines anderen Mitglieds (Clubleitung/Planer) → „Im Ordner von ‹Vorname› ablegen“: kommt über den
  Eingangskorb (Kern KC-CLUB-EINGANGSKORB) in den Ordner des Mitglieds, das ihn übernimmt; protokolliert (`kontoauszug_abgelegt`), Mitglied bekommt Bescheid.
- Eine Wahrheit: die Zahlen kommen fertig aus DP2 (neue Tabelle `kc_dp_konto_tage_published`, Vertrag `KC_DP_KONTO_V2`, Migration `20261205_kc_dp_konto_tage_published.sql`,
  geschrieben von DP2 Build 340 über `kc_dp_konto_tage_publish`, nur Planungsrollen, im Prüfregister). Die App addiert nur.
  Solange DP2 noch keine Tageszeilen gemeldet hat: Rückfall auf die Ist-Zeilen (V1) + Soll, Wunsch/Buchungen sichtbar „folgt mit DP2-Update“.
  Tage, die DP2 noch nicht kennt (Kasse-Stechuhr, gemeldete Stunden), stehen als „⏳ noch nicht von DP2 geprüft“ und zählen nicht in die Summe. Stand DP2 älter als 7 Tage: orange.
- Server: Aktionen `kontoauszug` (Rechte wie `stundenkonto`, Ansehen anderer protokolliert) und `kontoauszug_ablegen` (nur Clubleitung/Planer, nur PDF).
  Der Eingangskorb ist dafür als gemeinsamer Kern `archivEingangLegen` herausgelöst; `archiv_eingang_senden` verhält sich unverändert.
- Keine Freitext-Gründe und keine Stimmung im Auszug (DP2 sendet sie nicht). Kein fremder Dienst, keine neue Bibliothek.
- Stundenkonto: der bisherige Knopf heißt jetzt „📄 Liste als PDF / Drucken“ (gleiche Funktion). Test `tests/kontoauszug.test.mjs`.

## 4.11.0 – 2026-12-05 – 🪪 Ausweis-QR frischt sich von selbst auf (KC-CLUB-AUSWEIS-AUFFRISCHEN) · nur App · keine DB-Migration
Fund 04./05.12.: Bei einigen Mitgliedern wurde der Handy-QR an der Kasse nicht erkannt. Am 03.12. wurden die Nummern KC-0013 … KC-0017 zentral korrigiert
(sie waren vertauscht). Die App merkt sich den Ausweis-QR, erneuert ihn aber nur beim Öffnen von „Mein Ausweis“ **mit** Netz. Am Stand fehlt oft das Netz, dann
zeigte sie die alte Nummer. Kasse, Stechuhr-Liste, Bediener-Liste und Club-App stimmen am 05.12. für alle 17 aktiven Mitglieder überein (geprüft).
- Startet die App mit Netz, frischt sie den gemerkten Ausweis im Hintergrund auf (8 s nach dem Start, nicht im Startweg). Sparsam: nur wenn schon ein Ausweis gemerkt ist,
  höchstens alle 6 Std., eine Abfrage `mein_ausweis`. Gemerkte Stände von vor 4.11.0 (ohne Prüfzeit) werden beim ersten Start einmal geprüft. Damit sind die
  betroffenen Handys nach dem nächsten Start mit Netz wieder richtig.
- Liefert der Server keine Nummer mehr, wird der gemerkte Ausweis gelöscht (nie ein alter oder geratener QR). Ohne Netz oder bei Fehlern bleibt der alte Stand, der nächste Start versucht es wieder.
- Ohne Netz steht jetzt **deutlich** (gelber Kasten) da, von wann der gemerkte Stand ist, und was zu tun ist, wenn sich die Nummer geändert hat (Regel 11: veraltete Daten sichtbar markieren).
  Vorher stand das nur klein gedruckt da.
- Test `tests/ausweis-auffrischen.test.mjs` (neu, in der CI).
- Rückweg: App 4.10.0.

## 4.10.0 – 2026-12-04 – 🔋 Kassen live: Akkustand der Tablets (KC-CLUB-KASSEN-AKKU) · App + Server 4.10.0 · keine DB-Migration
Anlass: Am 04.12. ging Kasse 1 um 17:43 aus, vermutlich war der Akku leer.
- In der Ampel von **🧾 Kassen live** steht je Kasse der Akkustand: „🔋 Akku 64 % · lädt nicht“, „⚡ Akku 40 % · lädt“. Lädt das Tablet **nicht**:
  **unter 30 % gelb** („bald laden“), **unter 15 % rot** („sofort laden!“). Die schlechtere Farbe aus Verbindung und Akku gilt.
- Liefert das Tablet keinen Akkustand, steht ausdrücklich „🔋 Akku unbekannt (Grund)“ da, nie ein Prozentwert und nie grün durch den Akku (Regel 11).
  Ein Akkuwert älter als 3 Min. ist als „⚠️ Stand HH:MM, veraltet“ markiert.
- Quelle: Lebenszeichen der Kasse → Mini-PC → Spiegel `/kassen-verbindungen` (Repo Kasse, gleicher Arbeitszweig). Server `kassen_live` gibt den Akku geprüft weiter
  (`klAkku`) und liefert die Kassen-Übersicht jetzt auch beim Folgeabruf mit, sonst bliebe der Akkustand vom Öffnen stehen. Das ist eine kleine Spiegelzeile mehr je 20 s, nur solange das Fenster offen ist.
- **Wichtig:** Safari auf dem iPad hat keine Batterie-Schnittstelle, und Chrome gibt sie nur auf https-Seiten heraus. Die Tablets öffnen die Kasse über http://Mini-PC.
  Dort steht also „unbekannt“, bis die Kasse den Akku auf anderem Weg bekommt.
- Älterer Mini-PC/ältere Kasse: „Akku unbekannt (… meldet ihn noch nicht)“. Test `tests/kassen-live.test.mjs` erweitert.
- Rückweg: App + Server 4.9.0.

## 4.9.0 – 2026-12-04 – 🧾 Kassen live: Pfand ist kein Storno, Geräte nicht verwechselt (KC-CLUB-KASSEN-LIVE-PFAND) · App + Server 4.9.0 · keine DB-Migration
Fund Hansi 04.12. abends (Bildschirmfoto): „Warum werden Pfandrückgaben als Storno bezeichnet? Warum sind keine einzelnen Buchungen Kasse 1 zu sehen?“
- Art einer Buchung jetzt wie die Kasse sie führt (`klSorte`): `reversal` = **Storno (Gegenbon)**, `refund` = **Reklamation**, negativer Betrag/Auszahlung = **♻️ Pfandrückgabe**,
  sonst Verkauf. Vorher zählte jede Auszahlung als Storno (heute 67 Pfandrückgaben, kein echter Storno). Pfand steht je Kasse getrennt (Anzahl, Summe) und nicht im Umsatz;
  Pfand ist nicht „auffällig“, Storno und Reklamation schon.
- Zahlwege lesbar („bar“, „bar ausgezahlt“, „Pfand als Trinkgeld“ … statt `cash-button-direct`).
- Zwei Geräte hießen „Kasse 1“: die Kasse `KASSE-01` und ein Gerät, das sich „Kasse 1“ nennt (nur Kommen/Gehen und Verbindungsabbrüche). Jetzt heißen nur `KASSE-NN` „Kasse N“,
  andere Geräte stehen als „Gerät „…““; Umsatz-Kacheln nur für Geräte mit Buchungen.
- Je Kasse „letzte Buchung HH:MM“; seit mehr als 30 Min. nichts → Kachel gelb gestrichelt mit „seit … Min. nichts“ (Kasse 1 hatte ab 17:12 nichts mehr gebucht).
- Beim Öffnen die letzten 400 statt 150 Meldungen (Kasse 1 war bei viel Betrieb an Kasse 2 aus der Liste gerutscht).
- Server liefert zusätzlich `sorte`/`typ`; `storno` bleibt für App 4.8.0 (jetzt nur echte Stornos). Test `tests/kassen-live.test.mjs` erweitert.
- Rückweg: App + Server 4.8.0.

## 4.8.0 – 2026-12-04 – 🧾 Kassen live im Register Admin (KC-CLUB-KASSEN-LIVE) · App + Server 4.8.0 · keine DB-Migration
Wunsch Hansi 04.12.: „Buchungen in der Club-App anzeigen – nur Clubleitung, Admin, Kassenwart, aber einzeln freigebbar, im Register Admin. Am wichtigsten zur Überwachung,
ob alles läuft – an den Buchungen Fehler sehen und eingreifen.“
- Neue Kachel **🧾 Kassen live** im Register Admin (Teil `teile/kassenlive.js`): Ampel oben (Mini-PC meldet sich, je Kasse gekoppelt + Lebenszeichen, Verbindungsabbrüche heute),
  Umsatz heute je Kasse und gesamt (Verkäufe, Storno), darunter alle Buchungen und Meldungen wie im Live-Monitor des PC-Managers (Verkauf, Storno/Auszahlung, Kommen/Gehen,
  Ausverkauft, Verbindung verloren/wieder da, Kasse gestartet, Abschluss); Filter „⚠️ Auffällig“. Neu alle 20 s, nur solange das Fenster offen und die App sichtbar ist;
  ältere Anzeige ist als „veraltet“ markiert und nie grün (Regel 11).
- Server: `kassen_live` liest nur aus der Stand-Brücke (`kc_stand`, `kc_stand_ereignis`, `kc_stand_spiegel` /kassen-verbindungen) – erster Abruf Tagessummen + letzte 150 Ereignisse,
  danach nur Neues (`nach`). An die App gehen Betrag, Zahlart, Anzahl, Bediener (Pseudonym), Bon – keine Artikelliste, kein Gerät. Kasse und Mini-PC bleiben unverändert.
- Rechte: Admin immer. Clubleitung, Clubsprecher (auch Stellv.) und Kassenwart nur, wenn der Admin sie **einzeln** freischaltet (unten im Fenster; `kassen_live_rechte`,
  `kassen_live_freigabe`, gespeichert in `kc_club_konfig` „kassen_live“, protokolliert). Freigeschaltete sehen das Register Admin – dort nur diese Kachel
  (alle anderen Admin-Kacheln bleiben nur für den Admin). Vertragstest 321 entsprechend angepasst.
- Hilfe „Kassen live: Läuft am Stand alles?“ (Clubleitung).
- Test: `tests/kassen-live.test.mjs` (neu, in der CI).
- Browser-Rundgang: das Advents-Fenster „Heute wartet Türchen n“ gilt im Rundgang als gesehen (Fund 04.12. abends: sein „Später“-Knopf lag über der Leiste unten → Rundgang rot, auch für 4.6.0/4.7.0; nur der Test geändert).
- Rückweg: App + Server 4.7.0 (keine Datenbank-Änderung; der Konfig-Eintrag „kassen_live“ stört 4.7.0 nicht).
## 4.7.0 – 2026-12-04 – ✂️ Dienst-Tausch: nur einen Teil übernehmen (KC-CLUB-DIENST-TAUSCH-TEIL)
Hansi 04.12.: „Christina kann nur einen Teil der Stunden übernehmen“ (Winny, Mi 09.12. 13–18 Uhr) – „die Änderung in der App soll gebaut und eingespielt werden“. Konzept: docs/KONZEPT_DIENST_TAUSCH_TEIL.md.
- App: Gesuchte Dienste haben „✂️ Nur einen Teil“ – Von/Bis in Viertelstunden auswählen (mindestens 2 Std., nicht der ganze Dienst). Teil-Angebote zeigen „✂️ Teil“.
- Server: teilt das Angebot – das gewählte Stück wird übernommen (wartet wie bisher auf den Planer), die Restzeit wird sofort ein neues Angebot „sucht noch Ersatz“ mit Mitteilung an alle. Klappt das Anlegen des Rests nicht, wird nichts geändert.
- Restzeit darf kürzer als 2 Std. sein (wird dann nur ganz übernommen); die Pause liegt beim längsten Stück; ein Rest, den niemand nimmt, bleibt im Sollplan beim Abgeber.
- Planer bekommen 24 Std. vor Beginn einen Hinweis, wenn ein Angebot noch offen ist („⚠️ Dienst noch nicht übernommen“, einmal je Angebot, stündlicher Lauf).
- „Mein Dienst“, Dienstwunsch und Stunden rechnen Teil-Übernahmen ein: der Abgeber behält nur die Reststücke, der Übernehmer bekommt sein Stück (Kennung wie DP3 `<Dienst>-T<Tausch>`), nach dem Teilen in DP3 nichts doppelt.
- Datenbank (Migration 20261204_kc_dp_dienst_tausch_teil.sql): Spalten teil, teil_von, erinnert_am; eindeutig je Stück (dienst_ref, von_person, start_zeit); DP3-Liste liefert teil/teil_von. Probelauf tools/db-test/121.
- Tests: tests/dienst-tausch-teil.test.mjs (neu), tests/dw-tausch.test.mjs.

## 4.6.0 – 2026-12-04 – Bündel: 🗄️ Nachtsicherung wieder vollständig (KC-CLUB-TECHNIK-MESSWERTE, KC-DB-BACKUP-GROSSE-EINZELN) · 💶 Erstattung: falscher Tag zum Einsatz und Zeit ohne Einsatz (KC-CLUB-ERSTATTUNG-EINSATZ-DATUM, KC-CLUB-ERSTATTUNG-OHNE-EINSATZ) · App + Server 4.6.0 · DB-Migration
Eingespielt auf Hansis Wort „jetzt einspielen und Bündel beachten“ (04.12., ~09:10) – beide fertigen 4.6.0-Stände zu EINER Version gebündelt.

### 🗄️ Nachtsicherung
Fund Tagesprüfung 04.12.: Die Nachtsicherung war unvollständig (323/327) – die großen Tabellen passten nicht mehr in den Sicherungs-Dienst (WORKER_RESOURCE_LIMIT). Freigabe Hansi „ja umsetzen“ / „eigene Tabelle umsetzen“.
- Datenbank: Das Nachholen schickt große Tabellen einzeln an den Sicherungs-Dienst (Migration 20261204_kc_db_backup_grosse_einzeln.sql).
- Datenbank: Neue Tabelle kc_club_technik_messwerte für „egress_messung“ und „waechter_stand“ (keine Personen, keine Inhalte), 60 Tage; die vorhandenen Zeilen wurden verschoben, nichts gelöscht. Das Protokoll schrumpft von 20 auf rund 7 MB.
- Server: schreibt und liest diese Messwerte in der neuen Tabelle; der Wartungslauf räumt sie nach 60 Tagen auf.
- Tests: tests/app-vertrag.test.mjs, tests/egress-messung.test.mjs.

### 💶 Erstattung
Fund 04.12. (Frank, „Moin, mache ich was falsch?“): Antrag über 11,40 € · 2,5 Std. ließ sich nicht senden – zweimal „Das Datum gehört nicht zu diesem Einsatz.“
(Fahrt am 03.12., Zeit am Einsatz „Elektroinstallation EDV an der Bude“ vom 30.11.). Die Meldung kam erst vom Server und sagte nicht, was zu tun ist. Hansi: „Ja, einbauen“.
- Das Formular prüft jetzt selbst wie der Server (`shEinsatzPruefen`, nur Einsatz mit festem Termin und Datum): Hinweis unter der Zeit, sobald Datum oder „Wofür?“ nicht zusammenpassen;
  „Hinzufügen“ nimmt so eine Position nicht an; „Senden“ prüft auch schon gemerkte Positionen (Entwurf) und sagt „Position 1: Der Einsatz „…“ war am 30.11. – dein Datum ist der 03.12. Tippe dort auf ✏️ Ändern …“.
- Server: das Angebot der Einsätze für das Formular (`ersStundenAngebot`) meldet zusätzlich `fest` (Termin FEST). Ohne diese Angabe (älterer Server) prüft das Formular nicht – dann wie bisher nur der Server.
- Markttage prüft weiter nur der Server.
- ➕ Zeit ohne angelegten Einsatz (Hansi 04.12.: „kannst du das so bauen selber was eintragen?“): Bei „Wofür?“ stehen jetzt unten dieselben vier Möglichkeiten wie in Twinkey – „➕ Ohne Einsatz: Hütte / Stand / Zu Hause / Einkauf / Transport / Sonstiges“ (Kennungen `SH_OHNE_EINSATZ`).
  Diese Zeit wird nicht sofort gebucht, sondern als normale Sonderstunden-Meldung an den Planer geschickt (`source club_app`, `gemeldet`, mit `erstattung_id`) – DP2 bestätigt/lehnt ab wie bei Twinkey. Die Fahrt/Auslage geht wie immer an den Kassenwart.
  Vorschau, Rückfrage, Erfolgsmeldung, Mail und „Meine Anträge“ (⏳ … Std. beim Planer) sagen das. Lehnt der Kassenwart den Antrag ab, wird auch diese Zeit zurückgezogen. Das Kennzeichen `ohne` setzt nur der Server.
  Der Schalter „⏱️ Zeit fürs Stundenkonto mitmelden?“ erscheint damit auch, wenn gerade kein Einsatz angelegt ist (nicht bei Dienstplan-Ausnahme).
- Test: `tests/erstattung-einsatz-datum.test.mjs` (neu); `tests/app-vertrag.test.mjs` (Regel Zeit aus der Erstattung) und `tests/erstattung-stunden.test.mjs` erweitert (Ohne Einsatz: Meldung an Planer, Doppelschutz, Rücknahme; Auswahlfeld hat `onchange`).
- Rückweg (beide Teile): App + Server 4.5.0; die Datenbank-Änderungen der Nachtsicherung bleiben.

## 4.5.0 – 2026-12-04 – 🔁 Dienst-Tausch auch im Dienstwunsch und im Dienstplan (KC-CLUB-DW-TAUSCH, KC-CLUB-DIENST-TAUSCH-DP) · 🟢 Online-Ansage nur bei sichtbarer App (KC-CLUB-ONLINE-PUSH-SICHTBAR) · App + Server 4.5.0 · DB-Migration
Hansi 04.12.: „prüfe, ob das wirklich gebaut ist, auch in Zusammenarbeit mit dp2“ → zwei Lücken gefunden, „beide Lücken beheben“.
- 🔁 „Mein Dienstplan“ im Dienstwunsch (DP2-Twinkey) rechnet bestätigte Tausche jetzt ein wie „Mein Dienst“ (KC-CLUB-DP2-EIN-STAND): abgegebene Dienste weg, übernommene dazu – nur Übergaben dieser Veranstaltung (Server `dienstwunsch_laden`, `dwSchichtenMitTausch`).
- 🗓️ DP2/DP3 übernimmt bestätigte Tausche selbst (Auftrag B2, `docs/CODEX_AUFTRAG_DIENST_TAUSCH.md`, DP3 Build 335): neue Lese-Funktion `kc_dp_dienst_tausch_liste` (auth.uid() + aktive DP-Mitgliedschaft; Planer alle, sonst eigene; nie Probe-Angebote; nur lesen) mit Prüfregister-Eintrag.
- Kein doppelter Dienst: Steht eine bestätigte Übergabe schon im veröffentlichten Plan beim Übernehmer (von DP3 umgeschrieben), rechnet die Club-App sie nicht noch einmal dazu (`dtPlanZeilen`). Der Auftrag hatte das falsch angenommen – Punkt 3 dort ist berichtigt.
- Migration `supabase/migrations/20261204_kc_dp_dienst_tausch_liste.sql` – einspielen mit „Datenbank einspielen“, Testdatei `tools/db-test/119_dienst_tausch_liste_test.sql`, erwartet `tools/db-test/119_erwartet.txt`, Nachprüfung `select to_regprocedure('public.kc_dp_dienst_tausch_liste(text,date,date)') is not null`. Probelauf lokal (PostgreSQL 16) grün, auch zweimal hintereinander eingespielt.
- Reihenfolge: erst beide Migrationen (`…_liste.sql`, dann `…_entscheiden.sql`), dann Server 4.5.0, dann DP3 Build 335 (ohne Migration meldet DP3 beim Abholen nur einen Fehler, sonst nichts).
- 📄 Hinweis im Einzelplan berichtigt (Fund Hansi 04.12.: „Ich finde den Button Tauschbörse nicht“): eine Kachel „Dienst-Tausch-Börse“ gibt es nicht (nur ein Sprungziel in Nachrichten) – jetzt „🗓️ Mein Dienst (einfache Ansicht: „Mein Dienstplan“) → Kasten „Sollplan“ → 🔁 Tauschbörse“. App 4.5.0.
- 🟢 „ist jetzt online“-Ansage nur noch, wenn die App wirklich sichtbar offen ist (KC-CLUB-ONLINE-PUSH-SICHTBAR, Fund Hansi 04.12.: Ansage „Willfried am Tablet ist jetzt online“, in der App aber nicht online): Die Ansage hing an jeder Anfrage nach ≥ 10 Min. Pause, auch an Hintergrund-Anfragen (Mitteilung angetippt, App nur kurz offen). Die Online-Liste blendet aber aus, wer „weg“ gemeldet hat und seitdem nicht wieder sichtbar war. Jetzt gilt für beide dieselbe Regel: steht „weg“, sagt die Anmeldung nichts an; angesagt wird beim ersten sichtbaren Lebenszeichen (`onlineSeitMerken`, nur nach ≥ 10 Min.). Ohne „weg“ (alte App) wie bisher; doppelt geht nichts raus (Merke je 10-Minuten-Fenster). Nur Server.
- 🔁 Dienst-Tausch, Wunsch Hansi 04.12. „alle drei bauen und heute einspielen“:
  - **In DP3 bestätigen/ablehnen** (KC-CLUB-DIENST-TAUSCH-DP3-ENTSCHEIDEN): neue Funktion `kc_dp_dienst_tausch_entscheiden` (auth.uid() + aktive DP-Planerrolle; gleiche Regeln wie die Club-App; nie Probe). Die Datenbank markiert die Zeile (`entschieden_quelle = 'dp3'`, `gemeldet_am` leer); der Minuten-Zeitplan weckt den Server nur dann, `dtDp3MeldenLauf` schickt genau einmal dieselben Mitteilungen. Migration `supabase/migrations/20261204_kc_dp_dienst_tausch_entscheiden.sql`, Test `tools/db-test/120_dienst_tausch_entscheiden_test.sql` / `120_erwartet.txt`.
  - **Alle erfahren die Bestätigung** (KC-CLUB-DIENST-TAUSCH-ALLE): „🔁 Christina übernimmt einen Dienst – Mi 09.12. …: Christina statt Winny“ an alle anderen aktiven Mitglieder.
  - **„Bitte bestätigen“ an alle Planer** (KC-CLUB-DIENST-TAUSCH-PLANER): Admins + aktive Mitglieder mit Amt „Dienstplan“/„Planer“ (wie `dtPlaner`), statt nur Admins.
  - Mitteilungen an EINER Stelle (`dtMelden`) für Club-App und DP3. Test `tests/dienst-tausch-melden.test.mjs` (neu).
- Test: `tests/dw-tausch.test.mjs`, `tests/online-push-sichtbar.test.mjs`, `tests/dienst-tausch-melden.test.mjs` (neu); angepasst (nur Aufrufform): `app-vertrag`, `leitung-sparsam`, `online-jede-anfrage`.
- Rückweg: App + Server 4.4.0; DB `drop function public.kc_dp_dienst_tausch_liste(text, date, date);`

## 4.4.0 – 2026-12-04 – 🩺 Kein Fehlalarm mehr beim Neuladen nach einem Update (KC-CLUB-MISCHSTAND-KEIN-ALARM) · App + Server 4.4.0
Fund 03.12.: Alarm-Mail „Programmfehler KC-F-001“ bei einem Mitglied (Mac/Safari, App 4.2.0) – „Seite und Programm passen nicht zusammen – wird neu geladen“. Hansi 04.12.: „Jetzt einspielen“.
- Das war kein Programmfehler, sondern der Mischstand-Schutz (Regel 16): nach einem Update passte kurz die alte Seite nicht zum neuen Programm, die App hat sich richtig einmal neu geladen.
- Server: dieser genaue Text ist im Fehlerprotokoll nur noch „Info“ und löst keine Alarm-Mail mehr aus (auch von älteren App-Ständen).
- App: hilft das Neuladen nicht, meldet sie „… – Neuladen hat nicht geholfen“ – das bleibt schwer und löst weiter Alarm aus.
- Test: tests/app-vertrag.test.mjs (Block 228).
- Rückweg: App + Server 4.6.0.

## 4.3.0 – 2026-12-03 – 🧚 60 neue Fee-Sprüche · 🥠 60 neue Glückskeks-Sprüche · keine Wiederholungen (KC-CLUB-SPRUCH-OHNE-WDH) · 📖 Roman: „Wer spielt mit?“ (KC-CLUB-MAGAZIN-ROMAN-FIGUREN) · 🔑 Abgemeldetes Gerät wird erkannt (KC-CLUB-GERAET-ABGEMELDET-ALT) · App 4.3.0 · DB-Migration · 📊 Interne Preisliste groß
Hansi 03.12.: „Mache noch weitere aufmunternde und motivierende Sprüche für die Fee und weitere typische für die Glückskekse. Damit man keine Wiederholungen bekommt.“
- 🧚 Die Fee hat jetzt 100 statt 40 aufmunternde Sprüche, 🥠 die Glückskekse 100 statt 40 typische Glückskeks-Sprüche.
- Die Fee wiederholt sich nicht mehr: Wie beim Glückskeks kommt auf jedem Gerät jeder Spruch erst einmal dran, bevor einer wiederkommt (gemerkt werden nur Nummern, Schlüssel `kc_club_fee_gehabt`). Gemeinsamer Helfer `spruchOhneWdh` für Fee und Keks.
- Neue Sprüche stehen hinten an – die alten Nummern bleiben, damit die „Wege“ (`feeBlatt:<nr>`) und die schon gezogenen Kekse weiter stimmen.
- Test: `tests/spruch-ohne-wdh.test.mjs` (neu), `tests/spur-fee.test.mjs` angepasst.
- 📖 Roman „Hinter dem Pass“ im Magazin (Hansi 03.12.: „die Personen kurz vorstellen … die in jeder Folge neu dazukommen“, „auch die Kästen, wer dabei ist“): Kasten mit Kurzporträts beim ersten Auftritt – Heft 1 „Wer spielt mit?“ (Lena 20, Bertram schon in Folge 1), danach „Neu in dieser Folge“ nur, wenn jemand neu dazukommt (u. a. Mira, Mike, Verena, Martin Schuster, Leon, Ralle, Kommissarin Brandt); Heft 13 zusätzlich „Wer ist noch dabei?“. Nichts verraten, was erst später herauskommt. Gleiche Texte wie Hörbuch und A4-PDF. Test in `magazin-roman`.
- 🔑 Abgemeldetes Gerät wird erkannt (KC-CLUB-GERAET-ABGEMELDET-ALT, Fund 03.12., Fall Dieter – Hansi: „ja, bau das zum nächsten Termin“): Dieter hatte am 02.12. auf die Frage „Warst du das?“ zu seinem eigenen PC „Nein“ getippt; die App hat daraufhin alle anderen Geräte abgemeldet. Der PC versuchte es danach 21-mal – als „unbekannt“, ohne Hinweis und ohne Knopf „Neuen Link per Mail“. Ursache: Zusätzliche Geräte-Zugänge (3.77.0) werden beim Abmelden gelöscht, ihr Fingerabdruck kam aber nicht in die Liste der alten Links (`kc_club_zugang_alt`).
  - Neu: Datenbank-Trigger auf `kc_club_zugang_geraete` merkt jeden gelöschten oder abgeschalteten Geräte-Zugang – Haupt-Zugang noch aktiv → „alter Link“ (Zugangs-Hilfe mit Mail-Knopf und 6-stelligem Code, Fremdzugriff ordnet sicher zu), Zugang ganz abgeschaltet → „pausiert“.
  - Server, App und Anmelde-Pfad unverändert. Ein Fehler beim Merken blockiert nie das Abmelden.
  - Migration `supabase/migrations/20261203_kc_club_zugang_geraete_alt.sql` – einspielen mit „Datenbank einspielen“, Testdatei `tools/db-test/118_geraet_abgemeldet_alt_test.sql`, erwartet `tools/db-test/118_erwartet.txt`, Nachprüfung `select exists (select 1 from pg_trigger where tgname = 'kc_club_zugang_geraete_alt_merken')`.
  - Test: `tests/geraet-abgemeldet-alt.test.mjs` (neu); Probelauf lokal (PostgreSQL 16) grün, auch zweimal hintereinander eingespielt.
  - Rückweg DB: `drop trigger if exists kc_club_zugang_geraete_alt_merken on public.kc_club_zugang_geraete; drop function if exists public.kc_club_zugang_geraete_alt_merken();`
- Rückweg: App 4.2.0.

Hansi 03.12.: „Die kann man nicht gut lesen, alles zu klein. Mache alles größer, dafür Kopf und Fußzeile kleiner.“ – über vier Entwürfe abgestimmt, „passt“.
- Druckordner → Interne Preisliste: Kopf und Fuß schmal, Tabelle so groß wie möglich (Grundschrift wird beim Drucken eingepasst, mit 14 Artikeln ca. 24,5 statt 15,5 px), Artikelspalte genau so breit wie der längste Name (Zahlen rücken nach links), feste Spaltenbreiten, sichtbare Spaltenlinien, Anzahl 1–10 mittig über den Spalten, ohne den Satz „Preise in € · Getränke inkl. Pfand“.
- Kurze Namen nur in dieser Liste: „Kartoffeln / Creme“, „Sauerkraut + Mettwurst“ (Kasse, Bon, Etiketten unverändert).
- 📊 Test `druckordner` ergänzt (KC-CLUB-MPL-GROSS, aus Zweig interne-preisliste-gross).

## 4.2.0 – 2026-12-03 – 📝 Notizen zur Dienst-Bewertung für die Clubleitung (KC-CLUB-IST-NOTIZ-LEITUNG) · App + Server 4.2.0
Hansi 03.12.: „Ja“ – die Clubleitung soll die freiwilligen Notizen der Mitglieder sehen.
- In „📋 Zeitänderungen (30 Tage)“ (Clubsprecher, Kassenwart, Admin) gibt es den neuen Abschnitt „📝 Notizen der Mitglieder“: Name, Tag, Bereich, Gesicht und Notiz.
- Am Notizfeld steht jetzt ehrlich „(freiwillig – sieht auch die Clubleitung)“.
- Test: tests/app-vertrag.test.mjs.

## 4.1.0 – 2026-12-02 – 📖 Roman: „In dieser Folge“ in allen 24 Heften · 📧 Dienstplan-Änderung mit BCC an den Admin · 🔧 Technik-Symbol neu · 🕶️ Admin-Register pulsiert bei Inkognito · App + Server 4.1.0
Hansi: „Baue jeweils am Anfang der Kapitel was bisher geschah ein und Ausblick, was kommt in der neuen Folge.“ – „alles einspielen zum nächsten Termin“.
- Jedes Roman-Kapitel „Hinter dem Pass“ im Magazin zeigt nach „Was bisher geschah“ jetzt auch einen Kasten „In dieser Folge“ (gleiche Texte wie im Hörbuch und in den A4-PDFs).
- Heft 12 (Ende Staffel 1) endet mit dem Hinweis „Die Geschichte geht weiter: Staffel 2 – „Was der Mühlbach weiß““.
- Nur Anzeige im Magazin-Teil (`teile/magazin.js`, CSS); Manuskript und zeitgesteuerte Veröffentlichung unverändert. Test in `magazin-roman`.
- 📧 Dienstplan-Änderung per Mail jetzt mit Blindkopie (BCC) an den Admin (KC-CLUB-DP-AENDERUNG-BCC, Hansi 02.12.: „Ja, BCC an mich einbauen“) – nur wenn das Mitglied kein Push hat; Push-Empfänger bekommen wie bisher die Sammel-Push „Neuer Dienstplan aus DP2“.
- 🔧 Technik-Register: Maulschlüssel und Schraubendreher (orangefarbener Griff mit Rillen) sauber gekreuzt (KC-CLUB-REGISTER-SYMBOLE, Hansi 02.12.: „Das Werkzeug im Knopf sieht nicht gut aus“).
- 🕶️ Inkognito: das Admin-Register pulsiert mit gelb-rotem Rahmen im Takt der Brille – wie Kopf, Status und Fußzeile (KC-CLUB-INKO-ADMIN-REGISTER, Hansi 02.12.: „mein Admin-Knopf soll mitpulsieren, wenn ich inkognito bin“). Test `app-vertrag` ergänzt.
- Bündel: Hansi 02.12. 21:19 „Ja einspielen, aber noch Bündel anfragen“ – Zweige `roman-ausblick-app` (enthält `dp-aenderung-bcc`) und `register-symbole-3` zu einer Version.
- Rückweg: App + Server 4.0.0.

## 4.0.0 – 2026-12-02 – 👨‍🍳 Kochjacke im Morgengruß: Samstag und Sonntag rot, sonst weiß (KC-CLUB-DP-JACKE) · App + Server 4.0.0
Hansi 02.12.: „Es gibt immer Morgenmeldung zum Dienst, und da muss am Samstag und Sonntag hin in den Text: Heute bitte in roter Kochjacke, sofern vorhanden. Nur Samstag und Sonntag. Die anderen Tage in weiß.“
- Morgengruß (Push/Mail am Diensttag): an Markttagen eine Zeile „👨‍🍳 Heute bitte in roter Kochjacke, sofern vorhanden.“ (Sa/So) bzw. „👨‍🍳 Heute bitte in weißer Kochjacke.“ (Mo–Fr). Aufbau/Nachbereitung und reine Bereitschaft ohne Zeile.
- Vorabend-Erinnerung gleich: „👨‍🍳 Morgen bitte in roter Kochjacke, sofern vorhanden.“ bzw. „… in weißer Kochjacke.“
- Regel geändert: bisher Freitag, Samstag, Sonntag rot – jetzt **nur Samstag und Sonntag** (gilt auch im Dienst-Fenster der App, dort „Samstag und Sonntag rot – die übrigen Tage weiß“).
- Rückweg: App 3.99.0 / Server 3.96.0.

## 3.99.0 – 2026-12-02 – 🗂️ Druckordner reagiert wieder · ＋ Eigene Datei (KC-CLUB-DRUCKORDNER-RUECK-FIX, KC-CLUB-DRUCKORDNER-EIGENE) · nur App
Fund Hansi 02.12.: „Der reagiert aber nicht und meldet: Da hat was nicht geklappt.“ Dazu: „Noch eine Plus-Taste, damit man selber was zufügen kann.“
- Ursache: Der Schalter „↩️ Rückseite: Tagesabschluss-Karte“ (nur Admin, sobald Kassen-Codes da sind) sieht aus wie eine Auswahlzeile, hat aber keinen Haken. Beim Aufbau brach die Seite dort ab – alle Knöpfe darunter (Kassen-Karten, Büro-Ordner, „🖨️ Alles drucken“, „💾 Speichern“) blieben ohne Funktion. Jetzt werden nur echte Auswahlzeilen verdrahtet.
- Neu: „＋ Eigene Datei“ beim Büro-Ordner „Weihnachtsmarkt“. PDF oder Bild wählen – es wird dort abgelegt (Register „2026 › Sonstiges“), erscheint sofort in der Liste und ist 1 × angehakt.
- Geprüft im Browser mit Testdaten: alte Fassung bricht mit „Cannot set properties of null (setting 'onchange')“ ab (wie im Fehlerprotokoll), neue Fassung: Haken, ＋/−, Rückseiten-Schalter, Alles drucken und ＋ Eigene Datei funktionieren.

## 3.98.0 – 2026-12-02 – 🚗 Startseite: „km für deinen Dienst erfassen?“ (KC-CLUB-IST-KM-KARTE) · nur App
Hansi 02.12.: „Die km-Frage muss kommen. Frage Christina noch nach den km von heute.“
- Wer seinen Dienst schon bestätigt hat (auch vor 3.97.0) und noch nicht nach km gefragt wurde, sieht auf der Startseite die Karte „🚗 km für deinen Dienst erfassen?“ – nur für Dienste der letzten 2 Tage, nicht bei „nicht da“.
- Antippen öffnet 💶 Erstattung mit vorbereiteter Fahrt (Datum, Grund „Fahrt zum Budendienst“); „Nein, danke“ blendet die Karte für diesen Dienst aus.
- Gleicher Merker wie die Frage nach der Bestätigung (3.97.0) – niemand wird doppelt gefragt.
- Test: tests/app-vertrag.test.mjs.

## 3.97.0 – 2026-12-02 – 🚗 Nach der Dienstbestätigung: „Willst du auch km erfassen?“ (KC-CLUB-IST-KM) · nur App
Wunsch Hansi 02.12.: „In die Club-App die Frage mit einbauen mit der Dienstbestätigung: Willst du auch km mit erfassen? Wenn ja, km-Fenster öffnen.“
- Nach „✅ Ja, stimmt“ oder „Andere Zeiten“ fragt die App einmal je Dienst: „🚗 Willst du auch km für die Fahrt zu diesem Dienst erfassen?“ (nicht bei „nicht da“, nicht für Gäste).
- „Ja“ öffnet 💶 Erstattung mit einer Fahrt, vorbelegt mit dem Datum des Dienstes und dem Grund „Fahrt zum Budendienst“ – nur noch km eintragen und senden.
- Die Dienstzeit steht schon im Stundenkonto; das Zeitfeld der Erstattung bleibt auf „Nein“ (nichts doppelt).
- Test: tests/app-vertrag.test.mjs.

## 3.96.0 – 2026-12-02 – 📝 Notiz beim Bewerten des Dienstes (KC-CLUB-IST-NOTIZ) · App + Server 3.96.0
Wunsch Hansi 02.12.: „Beim Bewerten des Tages ein Notizfeld, freiwillig leicht grau gekennzeichnet, damit man selber noch eine kurze Notiz dazu eintragen kann.“
- Unter „Wie zufrieden warst du …?“ und „Waren die Schichten richtig besetzt?“ gibt es jetzt ein Feld „Notiz (freiwillig)“ mit grauem Platzhalter und „💾 Notiz speichern“ (höchstens 300 Zeichen, leer = löschen).
- Wer erst schreibt und dann ein Gesicht tippt, verliert die Notiz nicht – sie wird mitgespeichert.
- Neue Spalte kc_dp_dienst_rueckmeldung.feedback_notiz (Migration 20261202_kc_dp_rueckmeldung_feedback_notiz.sql, nur additiv). Der Notiztext steht nicht im Protokoll.
- Außerdem (Hansi 02.12.): „✅ Ist-Zeiten nach dem Dienst“ und „🟢 Dienst anmelden/abmelden“ sind jetzt für alle freigeschaltet.

## 3.95.0 – 2026-12-02 – 📨 Erstattung: „Antrag senden“ nie mehr grau (KC-CLUB-ERSTATTUNG-DIREKT-SENDEN) · nur App
Fund Hansi 02.12.: „Christina wollte heute km und Stunden melden, unten die Taste war aber ausgegraut.“
- Ursache: „📨 Antrag senden“ war grau, bis man „＋ Position hinzufügen“ getippt hatte. Wer nur km (und Zeit) eintrug, kam nicht weiter.
- Jetzt ist der Knopf nie grau. Beim Senden wird das oben Ausgefüllte automatisch als Position übernommen – mit denselben Prüfungen (Datum, km, Grund, Zeit).
- Steht schon etwas in der Liste und oben noch eine neue Angabe, fragt die App „Mit in den Antrag nehmen?“.
- Ist nichts ausgefüllt, kommt ein klarer Hinweis, was fehlt.
- Test: tests/app-vertrag.test.mjs. Nur App, kein Server.

## 3.94.0 – 2026-12-02 – ↩️ Zurück verlässt die App nicht mehr (KC-CLUB-FENSTER-VERLAUF) · nur App
Hansi 02.12.: „An vielen Stellen kann man die App einfach verlassen bzw. sie schließt sich von allein, danach muss sie neu gestartet werden.“ – Rückfrage: passiert beim Zurück-Knopf/Wischen, Stelle „weiß ich nicht genau“ (überall).
- Ursache: Fenster (Blätter, Rückfragen, Menüs – über 300 Stellen) hatten keinen eigenen Verlaufseintrag. „Zurück“ nahm den Eintrag der Ansicht darunter weg und legte ihn ohne Antippen neu an. Android/Chrome überspringt solche Einträge beim nächsten „Zurück“ – auf der Startseite war so der Schutz-Eintrag übersprungen und die App ohne den Hinweis „Zum Beenden nochmal auf Zurück tippen“ weg; in anderen Ansichten sprang „Zurück“ zwei Schritte.
- Jetzt bekommt jedes Fenster beim Öffnen einen eigenen Verlaufseintrag (im Moment des Antippens). „Zurück“ schließt nur das Fenster und legt nichts neu an. Wird das Fenster anders geschlossen (✕, daneben tippen, Speichern, Escape), verschwindet sein Eintrag still mit. ‹ mit offenem Fenster geht wie gewohnt eine Ansicht zurück.
- Kein zweiter Mechanismus: angeschlossen an die bestehende Zurück-Steuerung (popstate, `zurueck()`); Eingaben-Schutz („Wirklich schließen?“), Film, Suche, Blättern, Fotos, Dienstwünsche und Rundgang unverändert. Das alte Neu-Anlegen bleibt als Rückfall für Fenster ohne eigenen Eintrag.
- Startseite: „Nochmal Zurück zum Verlassen“ gab es schon – er greift jetzt auch, wenn vorher ein Fenster offen war.
- Tests: `fenster-verlauf` (Vertrag) und `fenster-verlauf.browser` (echter Browser, abgeschirmt; mit dem alten Stand rot); `film-zurueck`, `eingabe-ruhe`, `app-vertrag` an die neue Stelle angepasst.
- Rückweg: App 3.93.0.

## 3.93.0 – 2026-12-02 – 🗂️ Register-Symbole größer, Tasten flacher, mehr Kontrast bei Tag (KC-CLUB-REGISTER-SYMBOLE) · nur App
Hansi 02.12. (nach 3.92.0): „In der Tagesansicht zu wenig Kontrast. Die Icons zu klein, die Tasten aber zu hoch.“ – Vorschlag als Bild gezeigt – „OK baue erst die neuen Buttons ein“.
- Symbole größer (nicht aktiv 44 px statt 34 px, aktiv 34 px statt 28 px), Tasten flacher (mit vier Registern 59 px statt 70 px); Name + Zahl enger unter dem Symbol.
- Nicht aktive Register: dunklerer Ton, feiner Rand und leichter Schatten – heben sich bei Tag vom hellen Hintergrund ab; aktives Register mit Schatten.
- Werkzeug mit dunklen Umrissen, Figuren und Schild mit weißem Rand – auch bei Tag gut zu sehen.
- Effekte unverändert. Rückweg: App 3.92.0.

## 3.92.0 – 2026-12-02 – 🗂️ Register mit Symbolen (KC-CLUB-REGISTER-SYMBOLE) · nur App
Hansi 02.12.: „Die aktive hat 3 Figuren, darunter die Bezeichnung Club, daneben die beiden Zahlen, dann genau so die anderen, die nicht aktiven ohne Text. Meins hat nur eine Figur. Technik hat Werkzeug, Admin den Schild. Die Effekte sollen bleiben.“ – „Zahl nur bei Aktiv“ – „Einspielen … sobald möglich, nicht bis Mittag warten“.
- Schnellzugriff-Register zeigen ein Symbol: Club = 3 blaue Figuren, Meins = 1 Figur, Technik = Werkzeug gekreuzt, Admin = Schild mit Haken (nur für Admins, wie bisher).
- Nur das aktive Register zeigt unter dem Symbol Name + Zahl (z. B. „Club 15/24“); die anderen nur das Symbol. Name und Zahl stehen bei allen als Hinweis (title) und für Vorlese-Programme (aria-label).
- Effekte unverändert: Rahmen, Ameisenlauf beim Wechsel, Register-Effekte, Ziehen zum Umordnen, Wischen. Erklärvideo „Die Register“ angepasst. Vertragstest ergänzt.
- Rückweg: App 3.91.0.

## 3.91.0 – 2026-12-01 – 🗓️ Freundliche Dienst-Erinnerung am Vorabend an alle (KC-CLUB-DP-VORABEND) · 🎄 Verpasste Türchen nachholen (KC-CLUB-ADVENT-NACHHOLEN) · App + Server 3.91.0
Hansi 01.12.: „Ja am Vorabend. Freundliche Erinnerung schreiben und einen angenehmen Dienst wünschen.“ – am 01.12. hatten Wilfried und Ruth keine Vorabend-Erinnerung bekommen (Einstellung aus).
- Ab 17 Uhr bekommt **jeder mit Dienst oder Bereitschaft am nächsten Tag** eine Erinnerung – unabhängig von der Einstellung „Erinnerung an meinen Dienst“. Push, ohne Push per E-Mail (wie der Morgengruß). Zeiten aus dem Plan (DP2 + Bereitschaft), mehrere Dienste am Tag, Kochjacke.
- Text: „Hallo Ruth, eine kleine Erinnerung: Morgen, Mittwoch, 02.12., hast du Dienst von 11:00 – 14:00 Uhr in der Weihnachtsmarkthütte. … Wir wünschen dir schon jetzt einen angenehmen Dienst – schön, dass du dabei bist! Liebe Grüße, Köcheclub Werne“.
- Je Person und Tag genau einmal (Merker `kc_club_dienst_erinnerung` wie bisher).
- 🎄 **Verpasste Türchen nachholen (KC-CLUB-ADVENT-NACHHOLEN):** Hansi 01.12.: „Sehen die morgen, dass sie 2 Türchen aufmachen dürfen?“ – am 01.12. hatten 4 von 7 den Kalender nicht geöffnet. Das Begrüßungsfenster sagt jetzt z. B. „Heute wartet Türchen 2 auf dich. Und Türchen 1 hast du noch nicht geöffnet – das darfst du nachholen! 🎁“ (kommt auch, wenn das heutige schon offen ist, aber ein älteres noch zu), ebenso der Hinweis oben im Kalender; verpasste Türchen haben im Raster einen goldenen Rahmen. „Geöffnet“ zählt wie bisher je Gerät.
- Bündel (KC-EINSPIELEN-EINE-VERSION) – dazu aus einer anderen Sitzung: 🕐 Dienst-Gruß: Schichtzeile im dunklen Design lesbar (KC-CLUB-DIENST-GRUSS-KONTRAST) · 📅 ganztägige Veranstaltung von heute wieder änderbar (KC-CLUB-TERMIN-HEUTE-AENDERN, Fund Hansi 02.12.).
- Rückweg: App 3.90.0 / Server 3.89.0.

## 3.90.0 – 2026-12-01 – 🔒 Rückseite der Kassen-Karten: Tagesabschluss-Karte (KC-CLUB-ABSCHLUSS-RUECKSEITE) · nur App
Hansi 01.12.: „Es muss noch einen QR-Code für abends Kassenabschluss machen geben“ – „Kannst du den auch in die Club-App bringen zu den Kassen-Codes? Ich will die Rückseite der Scheckkarten damit drucken.“ – „Einspielen“.
- Druckordner → Kassen-Karten: neuer Schalter „↩️ Rückseite: Tagesabschluss-Karte“ (an). Hinter jedes Kassen-Blatt kommt eine Rückseite mit der Abschluss-Karte CMD-TAGESABSCHLUSS (wie im PC-Manager „🔒 Abschluss-Karte“, gilt für alle Kassen, öffnet direkt den Tagesabschluss) – deckungsgleich hinter der Scheckkarte (waagerecht mittig, beidseitig über die lange Kante).
- Mit Scanner geprüft (jsQR liest „CMD-TAGESABSCHLUSS“). Test `druckordner` ergänzt. Rückweg: App 3.89.0.

## 3.89.0 – 2026-12-01 – 🏆 Adventskalender: 7 weitere Dankeschöns · ✨ „Heute stecken zwei Sachen in deinem Türchen“ (KC-CLUB-ADVENT-BELOHNUNG-NACHTRAG · -REGISTRY · KC-CLUB-ADVENT-ZWEI) · App + Server 3.89.0
Hansi 01.12.: Nachtrag Pflegeprodukte/Sachgeschenke für die übrigen Mitglieder – „Check mal, ob das so passt, sonst Peter weglassen und Leon was geben“ – „Sofort einspielen. Ist das in den Türchen gut zu sehen, dass an manchen Tagen 2 Sachen drin sind, dass die Mitglieder das nicht übersehen?“
- **7 weitere Dankeschöns** am 6.12. (4× Labello Hot Pink Kiss, 1× Labello Caring Scrub Aloe Vera, 2× NIVEA Einkaufsblock mit Kugelschreiber) – Peter weggelassen (noch nie in der App), dafür Leon (Aushilfe). Bilder `advent/pflege-labello-hot-pink-kiss.webp`, `-caring-scrub.webp`, `-nivea-einkaufsblock.webp` (KI-Beispielbilder, gekennzeichnet).
- **Registry statt Code (AGENTS Regel 4):** die Zuordnung (13 Personen) steht jetzt in `kc_club_konfig` „advent_belohnung“ = { tag, liste } – keine Personen mehr im Programmcode und nicht öffentlich im Repository; ändern ohne neue Version. Server liest sie gemerkt (MERK_MS).
- **✨ Zwei Sachen im Türchen:** stecken mehrere Karten im Türchen (Inhalt + Gadget-Verlosung am 3./10./13./17., Dankeschön + Schoko-Nikolaus am 6.), steht oben ein goldener, leuchtender Hinweis „Heute stecken zwei Sachen in deinem Türchen!“ mit Sprungknöpfen zu jeder Karte.
- Tests: `advent-belohnung` (Registry, 9 Produktarten mit Foto), `advent-2026` (Hinweis). Rückweg: App + Server 3.88.0 (Registry-Eintrag bleibt harmlos).

## 3.88.0 – 2026-12-01 – 🧾 Kassen-Codes: oben groß, unten Scheckkarte (KC-CLUB-KASSEN-QR-GROSS) · 📊 interne Preisliste passt wieder auf ein Blatt · nur App
Hansi 01.12.: „Jetzt brauche ich die 3 Kassen-Codes zum Anmelden der Kassen, oben groß QR, unten klein in Scheckkarte, je 2 x für alle 3 Kassen.“
- Druckordner → Kassen-Karten: je Kasse ein A4-Blatt – oben der QR-Code zum Koppeln groß (130 mm) mit Hinweisen, unten die Scheckkarte (85,6 × 54 mm) mit Schnittmarken. Anzahl = Blätter je Kasse (vorher 10 Scheckkarten je Blatt).
- Geprüft mit erfundenem Code: beide QR-Codes werden gelesen (jsQR). Der echte Code wird nur gezeichnet, nie gespeichert. Test `druckordner` ergänzt.
- 📊 Interne Preisliste (Hansi: „passt nicht ganz drauf“): die zwei Happy-Hour-Artikel aus dem PC-Manager standen als eigener Block darunter und schoben die Fußzeile vom Blatt (32 px). Happy Hour gibt es auf diesem Markt nicht → nicht mehr in der internen Preisliste; danach passt sie wieder genau auf A4 quer (geprüft mit dem veröffentlichten Stand). Test `druckordner` ergänzt (KC-CLUB-MPL-OHNE-HH).
Rückweg: App 3.87.0.

## 3.87.0 – 2026-12-01 – 📋 Mitgliederliste „Alle Daten“ auf einer A4-Seite (KC-CLUB-ML-ALLE-EINE-SEITE) · 🏆 Adventskalender: Pflegeprodukte als Belohnung (KC-CLUB-ADVENT-BELOHNUNG) · App + Server 3.87.0
Bündel aus zwei Sitzungen (Hansi 01.12.: „wenn du einspielst, nimm den anderen Chat mit“).

### 📋 Mitgliederliste
Hansi 01.12.: „Im Programm wollte ich sie drucken, dann macht sie aber Seitenumbruch.“
- „Alle Daten“ (Telefon, E-Mail, Anschrift, quer) druckt jetzt wie „Alle Daten + KFZ“ eng: Schrift 3,1 mm, flachere Zeilen, keine Umbrüche → 17 Mitglieder auf einer A4-Seite (vorher 2 Seiten).
- Neuer Test `tests/ml-eine-seite.browser.mjs`: echte Druckvorlage mit erfundenen Mitgliedern (lange Namen/Adressen), PDF mit 10 mm Rand → je 1 Seite für „Alle Daten“ und „Alle Daten + KFZ“ (ohne Änderung: 2 Seiten). Test `ml-alle-daten` angepasst. 

### 🏆 Adventskalender: Pflegeprodukte als Belohnung (KC-CLUB-ADVENT-BELOHNUNG, Zweig ccr-1e6c3be8-klcqdr)
- Belohnungskarte im Türchen am 6.12. für die fleißigsten App-Nutzer; Abschnitt „🏆 Belohnungen“ in „Wer bekommt was“; Belohnungen auch in „Mitnehmen zum Markt“.
- 6 Produktbilder `advent/pflege-*.webp`; Server: Konstante `ADVENT_BELOHNUNG` (6 Personen).
- Tests: neu `advent-belohnung` (in tests.yml), `advent-gadgets` angepasst.

Rückweg: App 3.86.0, Server 3.84.0.

## 3.86.0 – 2026-12-01 – 🙈 Adventskalender: zu frühes Klopfen wird aufgezeichnet (KC-CLUB-ADVENT-ZUFRUEH) · nur App
Hansi 01.12.: „Wer hat schon ein weiteres Türchen geklickt?“ – „Ja aufzeichnen und einspielen, auf Bündel achten.“ (keine anderen fertigen Änderungen offen)
- Tippt jemand ein späteres Türchen an, steht in der Nutzungs-Spur „🙈 Adventskalender: zu früh an ein Türchen geklopft – tuerN“ (wer, wann, welches Türchen; nur Kennung, kein freier Text). Sichtbar für den Admin in der Nutzungsübersicht.
- Test `advent-2026` ergänzt. Rückweg: App 3.85.0.

## 3.85.0 – 2026-12-01 – 🎄 Adventskalender: 20 freche Sprüche beim zu frühen Türchen (KC-CLUB-ADVENT-FRECH) · nur App
Hansi 01.12.: „Wenn jemand schon ein weiteres Türchen öffnen will, soll er einen Spruch bekommen. 20 verschiedene Sprüche wie ‚Na, kannst du es nicht abwarten?‘, ‚So, so, neugierig?‘, ‚Morgen darfst du doch wieder das Türchen öffnen‘, ‚Nicht so voreilig‘.“
- Antippen eines späteren Türchens: das Türchen wackelt kurz, unten erscheint ein zufälliger Spruch (nie zweimal hintereinander derselbe) und wann es aufgeht („Türchen 2 gibt's morgen.“ / „Türchen 5 öffnet in 4 Tagen.“) – statt der bisherigen nüchternen 🔒-Meldung.
- Test `advent-2026` ergänzt. Rückweg: App 3.84.0.

## 3.84.0 – 2026-12-01 – 🅿️ Parkausweis: Kennzeichen freiwillig (KC-CLUB-PARKAUSWEIS-KZ-FREIWILLIG) · App + Server 3.84.0 + Datenbank
Wunsch Hansi 01.12.: „Nimm im Beantragen von Parkausweis das Pflichtfeld Kennzeichen raus. Schreibe dazu freiwillig, muss jeder selber auf seinen Parkausweis schreiben.“
- **Meins → 🚗 Fahrten & Abrechnung → 🅿️ Parken:** Feld heißt „Kennzeichen (freiwillig)“ mit dem Hinweis „das Kennzeichen schreibt jeder selbst auf seinen Parkausweis“.
  Speichern geht ohne Kennzeichen; ein eingetragenes wird weiter auf das Format geprüft (z. B. UN-AB 123). Kein Sprung mehr ins Feld nach Ja.
- 🚚 Auf- und Abbau heißt im Untertitel jetzt auch „Anlieferschein“.
- **Clubleitung / Druckliste für die Stadt:** ohne Kennzeichen steht „– selbst –“ bzw. ein leeres Feld zum Selbsteintragen.
- Club-Server (`parkausweis`): leeres Kennzeichen erlaubt, nur ein eingetragenes wird geprüft.
- **Datenbank:** `20261201_kc_club_parkausweis_kz_freiwillig.sql` – Prüfregel `kc_club_fahrtprofil_park_wunsch_check` ohne Kennzeichen-Pflicht (Format-Prüfung bleibt).
  Muss **vor** dem Server eingespielt sein.
- Hilfe/Twinkey-Texte angepasst. Test `tests/fahrten.test.mjs` (Abschnitt KZ-FREIWILLIG). Rückweg: App/Server 3.83.0 (Prüfregel-Rückweg steht in der Migration).

## 3.83.0 – 2026-12-01 – 🟢 Online-Meldung nur noch einmal je Anmeldung (KC-CLUB-ONLINE-EINMAL) · 🗓️ Dienstplan-PDF: kein Tag wird mehr abgeschnitten (KC-CLUB-DP-BLATT-EINPASSEN) · App + Server 3.83.0
Bündel (Hansi 01.12.: „Merge alles, spiele alles ein, schau auf Bündel“): enthält den bisher offenen PR #278 (dort noch als 3.80.0 geführt).

**🟢 Online-Meldung nur einmal (KC-CLUB-ONLINE-EINMAL)**
Hansi 01.12.: „Woher kommen die 16 Fehler?“ – „Ja, beides beheben.“ (im Versanddienst heute 16 und gestern 13 Mal Fehler 502)
- **Ursache:** Beim Öffnen schickt die App rund 8 Anfragen gleichzeitig an den Club-Server. Jede las in `anmeldenDb` noch den alten Stand („war ≥ 10 Min. weg“)
  und löste „🟢 … ist jetzt online“ aus – bis zu 12 gleiche Aufträge mit derselben Kennung. Der Versanddienst ließ nur den ersten durch (Doppelschutz über
  `kc_communication_requests_idempotency_uq`) und meldete die übrigen als Fehler 502. Niemand bekam etwas doppelt oder verpasste etwas – die Fehler waren nur Lärm.
- **Korrektur an der Quelle:** `onlinePushMelden` holt zuerst eine Merke je Person und 10-Minuten-Fenster (`kc_club_person_einstellung`, Schlüssel
  `online_push_marke`, keine neue Tabelle; Muster wie die Offline-Meldung: nur ändern, wenn noch nicht gesetzt; erste Zeile über den Primärschlüssel).
  Nur die Anfrage, die sie bekommt, sendet. Antwortet die Datenbank nicht, wird wie bisher gesendet (der Versanddienst entdoppelt weiterhin).
- Dazu im Versanddienst (`kc-communication-router`, eigene Freigabe): ein als Doppel abgewiesener Auftrag zählt als „bereits erledigt“ statt als Fehler 502.
- Test `tests/online-einmal.test.mjs` (neu, 12 gleichzeitige Anfragen → genau eine Meldung). Rückweg: Server 3.82.0/3.81.0 (die Merke-Zeilen stören nicht).

**🗓️ Dienstplan-PDF: kein Tag wird mehr abgeschnitten (KC-CLUB-DP-BLATT-EINPASSEN, aus PR #278)**
Hansi 30.11.: „Wilfried hat in seinem PDF nicht alle Tage komplett drauf – unter Dienstplan, Dienstplan anzeigen als PDF, irgendein Freitag war nicht ganz drauf und ein weiterer Tag.“
- **Ursache:** Jedes Dienstplan-Blatt ist fest 210 mm hoch (`overflow: hidden`), die Tage werden nach geschätzter Zeilenhöhe auf die Blätter verteilt.
  Mit größerer Schrift auf dem Handy werden die Zeilen höher – dann fielen am Blattende die letzten Zeilen weg. Am knappsten (Nachbau mit dem freigegebenen
  Plan): Do 10./**Fr 11.12.** (7,5 mm Reserve) und So 06./Mo 07.12. (14 mm) – passt zu „ein Freitag und ein weiterer Tag“.
- **Jetzt:** `dpdEinpassenImRahmen()` baut die Druckseite nach dem Aufbau in einem unsichtbaren A4-Rahmen auf **diesem Gerät** auf und misst jedes Blatt
  (`dpdBlaetterEinpassen`). Passt eins nicht (3 mm Reserve), werden Schrift (`--zf`) und Zeilenhöhe (neu `--zh`) schrittweise kleiner (bis 80 % / 78 %);
  reicht das nicht, kommt der letzte Tag auf ein eigenes Blatt, die Blattnummern werden neu gezählt. Ein Tag wird nie geteilt. Gilt für Vorschau, PDF, Drucken, Senden.
- Druck-CSS: Zeilenhöhen der Dienstplan-Raster mit `var(--zh, 1)`, dazu `text-size-adjust: 100%` (kein automatisches Vergrößern der Schrift auf dem Handy).
- Normale Schrift: unverändert (gleiche Blätter, gleiche Schriftgröße). Rückweg: App 3.82.0.

## 3.82.0 – 2026-12-01 – 🎄 Adventskalender: täglich ein Begrüßungsfenster · im Laufband immer vorn (KC-CLUB-ADVENT-FENSTER · KC-CLUB-ADVENT-LAUFBAND) · nur App
Fund Hansi 01.12.: „Ich habe keinen Hinweis und sehe nix im Laufband.“ – „Einspielen und Begrüßungsfenster auch einbauen. Jeden Tag ein Begrüßungsfenster für alle.“
- **Ursache Laufband:** es zeigt höchstens 7 Hinweise im Wechsel; der Adventskalender stand weit hinten und fiel bei vielen Hinweisen (Admin, Weihnachtsmarkt-Termine) heraus – nur noch in der ▾-Liste. Jetzt **immer dabei** und **gleich nach den roten Meldungen**.
- **Neu: Begrüßungsfenster** 1.–24.12. beim ersten Start des Tages: „🎄 Schön, dass du da bist, …! Heute wartet Türchen n im Adventskalender auf dich.“ – **🎁 Jetzt öffnen** / **Später**. Verrät den Inhalt nicht (KC-CLUB-ADVENT-NEUTRAL), nur wenn der Kalender sichtbar ist (Freigabe, Mitglieder/Aushilfen), die Erinnerung an ist und das Türchen noch zu ist. Einmal je Tag und Gerät, wartet bis die Startseite frei ist (nach dem Advents-Gruß).
- Tests: `advent-2026` (Laufband + Fenster), `mitfahrt-laufband` angepasst, Spur-Namen ergänzt. Rückweg: App 3.81.0.

## 3.81.0 – 2026-11-30 – ➕ Sonderstunden ohne angelegten Einsatz melden (KC-CLUB-SONDERSTUNDEN-OHNE-EINSATZ) · App + Server 3.81.0
Wunsch Hansi 30.11.2026: „Es wäre gut, wenn man Stunden eintragen kann und nicht immer erst als Sondereinsatz in dp2 freigeben.“
Bisher ging „Sonderstunden melden“ nur auf einen vom Planer in DP2 angelegten Sondereinsatz – für spontane Arbeiten (Hütte streichen, Elektro/EDV an der Bude, Vorbereitung) musste jedes Mal erst einer angelegt werden.
- **Neu in Twinkey** (📝 Dienstwunsch → „Sonderstunden melden“): unter den Einsätzen die Wahl **„➕ Ohne Einsatz: Hütte / Stand / Zu Hause / Einkauf / Transport / Sonstiges“**
  (Auswahl statt Freitext, austauschbare Liste). Danach alles wie gewohnt: Tag (nicht in der Zukunft, Meldefrist 3 Tage – später = „verspätet“), Zeit von–bis, Pause, Fahrt,
  Tätigkeit, wer dabei war, Bemerkung.
- Gespeichert als **normale Sonderstunden-Meldung** (`kc_dp_hour_reports`, Status „gemeldet“) mit fester Kennung `KC-OHNE-…` statt Einsatz-Kennung und Titel
  **„➕ Ohne Einsatz: <Ort>“** – so ist sie beim Planer in DP2s bestehender Bestätigungsliste erkennbar. Gutschrift erst nach Bestätigung, Ablehnen mit Grund wie bisher.
- `dp2/` bleibt unverändert (Nachweis `dp2/QUELLE.json`): neuer Club-Baustein `dp2-club/ohne-einsatz.js` (lädt vor `start.js`) ergänzt nur die Meldeliste,
  das Nachschlagen und das Melden; die Zusage-Liste („Bei einem Sondereinsatz helfen“) bleibt ohne diese Einträge. „Fahrtkosten / Auslagen erfassen“ danach geht ohne Einsatz-Kennung.
- Club-Server (`sonderstundenMelden`): Kennungen `SH_OHNE_EINSATZ` überspringen nur die Einsatz-Prüfung; Tag, Frist, Zeiten, Personen, Doppelschutz wie bisher. Protokoll mit `ohneEinsatz: true`.
- **Keine Datenbank-Änderung nötig** (geprüft: `special_event_id` ist Text 1–80 Zeichen ohne Fremdschlüssel; `kc_dp_hour_reports_pending` liest ohne Verknüpfung zu den Einsätzen).
- Hilfe: neues Hilfethema „Sonderstunden ohne angelegten Einsatz melden“, Frage in der Schnellhilfe, Hinweis auf der Karte „★ Sonderstunden“.
- Test `tests/sonderstunden-ohne-einsatz.test.mjs` (neu). Rückweg: App/Server 3.80.0 (bereits gemeldete KC-OHNE-Zeilen bleiben gültig und bestätigbar).

## 3.80.0 – 2026-11-30 – ★ Sonderstunden: Twinkey zeigt die Sondereinsätze wieder (KC-CLUB-SONDER-LADEN-FIX) · Server 3.80.0
Hansi 30.11. (Bildschirmfoto Twinkey „Zurzeit gibt es keine Sondereinsätze“, obwohl fünf veröffentlicht sind):
- **Ursache:** `sonderstundenLaden` fragte `kc_dp_special_events.version` ab – diese Spalte gibt es nicht (die Version steht im `payload`).
  Die ganze Abfrage brach ab, der Server lieferte eine leere Liste; Sonderstunden melden war für alle nicht möglich.
- **Korrektur an der Quelle:** Abfrage liest `version:payload->version`. Keine Datenbankänderung, sonst unverändert.

## 3.79.0 – 2026-11-30 – 🪧 Schilder-Druckerei: alle Vorlagen im Club-CD (KC-CLUB-SCHILDER-ALLE-CD) · nur App
Hansi 30.11. (Bildschirmfoto der Vorlagen): „baue die Listen um, damit sie alle im Corporate Design vom Köcheclub sind mit Logo, Überschrift, Farbe“ –
Konzept und Vorschaubilder aller Schilder abgestimmt, dann „Ja, in App umsetzen“.
- **Jede Vorlage im Club-CD**: beige Fläche, weinroter Rahmen mit Goldlinie, weinrotes Fußband mit Kochmütze und „Köcheclub Werne“, Club-Schrift, Weinrot
  (`SCH_CD`). Vorher waren 23 von 29 Vorlagen weiß mit eigenen Rahmen, Farben (Grün, Signalrot, Schwarz) und Schriften.
- Warnschilder (Parken, Rauchen, Heiß, Nur für Personal, Durchgang) fallen durch ihr rot-weißes Warnzeichen auf, nicht mehr durch rote Schrift.
- **Fußzeile aus dem Anlass** (`schFussFuer`): Weihnachtsmarkt → „Weihnachtsmarkt <Jahr>“, sonst „Gemeinsam kochen, gemeinsam helfen“ – im Editor änderbar.
- Doppelte „Nur Barzahlung“ zusammengelegt: `wm_bar` (Kennung bleibt wegen der Druckpakete) gilt jetzt für alle Anlässe, `bar` entfällt. 28 Vorlagen.
- Editor: Schrift, Farbe und Rahmen sind nicht mehr wählbar („🎨 Format & Symbol“); leeres Schild startet im Club-CD; gespeicherte Schilder öffnen und drucken im Club-CD.
- Noch offen (eigener Schritt): Symbole Rauchen, Heiß, Info, WC, Pfand, Uhr sind weiter Emojis.
- Test `tests/app-vertrag.test.mjs` (Abschnitt KC-CLUB-SCHILDER-CD). Rückweg: App 3.78.0.

## 3.78.0 – 2026-11-30 – 📲 „Weiteres Gerät“ auch in der Mitglieder-Detailansicht (KC-CLUB-ZUGANG-GERAET) · nur App
Fund Hansi 30.11.2026: Der neue 📲-Knopf aus 3.77.0 war nur in der Mitglieder-Liste (kleine Symbolleiste), nicht beim Öffnen eines Mitglieds.
- In der Detailansicht eines Mitglieds gibt es jetzt neben **🔗 App-Link** die Kachel **📲 Weiteres Gerät** (gleiche Funktion: Code oder Zusatz-Link, andere Geräte bleiben an).
- Nur App (keine Server-/Datenbank-Änderung). Rückweg: App 3.77.0.

## 3.77.0 – 2026-11-30 – 📲 Weiteres Gerät für ein Mitglied freischalten (KC-CLUB-ZUGANG-GERAET) · Server 3.77.0
Wunsch Hansi 30.11.2026: „Ich komme nicht an Dieters Handy, will die App aber auf sein Tablet bringen – der Admin soll unter Umständen ein weiteres Gerät freischalten können. Im Moment ist das zu kompliziert.“
Bisher gab es nur zwei Wege, und beide hatten einen Haken: ein ganz neuer Link (🔗) meldet alle alten Geräte ab (das Handy geht aus), und der 6-stellige Code lässt sich nur auf einem schon angemeldeten Gerät erzeugen.
- **Neu:** Ein Mitglied darf jetzt **mehrere Geräte-Zugänge** haben. Als Admin schaltest du in der Mitgliederliste beim Namen über **📲** ein weiteres Gerät frei – **die anderen Geräte (z. B. das Handy) bleiben angemeldet.**
  - **🔢 Code anzeigen:** ohne Zugriff auf das Handy des Mitglieds; den Code tippst du am neuen Gerät bei „🔢 Mit Code anmelden“ ein (gilt 15 Minuten, nur einmal).
  - **📧 Zusatz-Link an mich mailen:** kommt an deine Adresse (klar beschriftet, nicht dein eigener Link), zum Öffnen auf dem Gerät des Mitglieds.
- Wie bisher liegt nur der SHA-256-Fingerabdruck des Schlüssels in der Datenbank, **nie der Schlüssel selbst** (KC-CLUB-ZUGANG). Jeder Geräte-Zugang ist ein eigener Token.
- **Sicherheit/Rückzug:** Ein ganz neuer Link (🔗 `link_erzeugen`), „Zugang abschalten“ (Admin) und „nur dieses Gerät behalten“ (`andere_geraete_abmelden`) löschen die zusätzlichen Geräte-Zugänge der Person mit.
- Der heiße Anmelde-Pfad (RPC `kc_club_anmeldung`) bleibt **unverändert**; der Geräte-Zugang wird nur additiv geprüft, wenn der Haupt-Zugang nicht greift. Präsenz/Online-Anzeige laufen weiter über den Haupt-Zugang der Person.
- Neue Tabelle `kc_club_zugang_geraete` (RLS an, nur `service_role`, KC-SUPABASE-GRANTS). Migration `20261130_kc_club_zugang_geraete.sql`.
- Test: `tests/geraet-freischalten.test.mjs` (neu). Rückweg: App/Server 3.76.0, `drop table public.kc_club_zugang_geraete;`.

## 3.76.0 – 2026-11-30 – 📎 Bilder und Dateien jetzt auch in der Sammel-E-Mail (KC-CLUB-SAMMELMAIL-ANHANG) · Server 3.76.0
Wunsch Hansi 30.11.2026 nach dem Wichtel-Bild („ist dort das Bild drin?“ – nein, nur „📎 Anlage – in der App“; „ja bauen, das Bild in der E-Mail mitschicken“).
- Die Sammel-E-Mail hängt die Fotos und Dateien der gesammelten Nachrichten jetzt **direkt an** – wie die Einzel-Mail. Im Text steht „📎 Im Anhang dieser Mail: …“.
- Gleiche Regeln wie bei der Einzel-Mail: nie 🔒 verschlüsselte Anlagen, Einmal-Fotos oder Nachrichten, die sich selbst löschen; je Datei höchstens 10 MB, zusammen 15 MB und höchstens 10 Dateien je Sammel-E-Mail. Was nicht mehr passt, bleibt wie bisher „in der App“.
- Die Anlagen werden beim Versand frisch aus der Nachricht geholt – wurde die Nachricht inzwischen gelöscht, hängt nichts an. Keine Datenbank-Änderung. Nur Server; App nur Versionsnummer.
- Test: `tests/sammelmail.test.mjs` erweitert.

### 📨 „Per E-Mail nachschicken“ findet jetzt auch „Nachrichten aus“ (KC-CLUB-NACHSENDEN-BEREICH)
Fund Hansi 30.11.2026: Frank und Steven bekamen zum Wichtel-Bild weder Push noch Mail – der Knopf „📨 Per E-Mail nachschicken“ meldete aber „alle haben es bekommen“.
Grund: Beide haben in den Einstellungen nur den Bereich „💬 Nachrichten“ ganz ausgeschaltet (Push und Mail aus) – der Knopf kannte bisher nur „Keine Benachrichtigungen“ und stumme Sperren.
- Jetzt bietet der Knopf auch diese Mitglieder an; die Nachricht geht einmal mit Anlagen per Mail, ihre Einstellung bleibt. Meldung angepasst („niemand hat die Benachrichtigungen ausgeschaltet“).

## 3.75.0 – 2026-11-30 – 🚙 Mitgliederliste mit KFZ passt auf eine A4-Seite (KC-CLUB-ML-EINE-SEITE) · nur App
Hansi 30.11. nach 3.74.0: „die Liste passt nicht auf eine A4-Seite“.
- Befund (Druckseite mit echtem Druck-CSS nachgebaut): 188 mm hoch bei ~190 mm Platz auf A4 quer – lange Anschrift brach um, Drucker mit größerem Rand → Seite 2.
- „Alle Daten + KFZ“ druckt jetzt kompakter: Schrift 3,1 statt 3,5 mm, flachere Zeilen, keine Umbrüche → 159 mm hoch. Als PDF geprüft: 1 Seite, auch mit 15 mm Rand.
- Andere Listen unverändert. Test `tests/ml-kfz.test.mjs` erweitert. Rückweg: App 3.74.0.

## 3.74.0 – 2026-11-30 – Bündel: 🚙 Mitgliederliste mit KFZ + 🎄 Türchen 8 Deko · App + Server 3.74.0
Hansi 30.11.: „Jetzt einspielen“ – fertiger Zweig claude/advent-kugel-deko (gleiche Nummer 3.74.0) mitgebündelt (KC-EINSPIELEN-EINE-VERSION).

### 🚙 Mitgliederliste „Alle Daten + KFZ“ (KC-CLUB-ML-KFZ)
Hansi 30.11. mit Bildschirmfoto der Liste „Alle Daten“: „kannst du noch das KFZ-Kennzeichen drauf bringen … evtl. den Vornamen nur den ersten Buchstaben, z. B. K. Zander … baue die Liste auch fest ein zu den anderen Listen“.
- Büro → Mitgliederliste: neue Art **🚙 Alle Daten + KFZ** (A4 quer): Nr., Name mit abgekürztem Vornamen („K. Zander“, „H.-J. Koch“), Handy, Festnetz, E-Mail, Anschrift, KFZ.
- Kennzeichen kommt aus dem Fahrtprofil (Meins → Fahrten → Parken); wer keins eingetragen hat, bleibt leer. „Alle Daten“ bleibt unverändert.
- Server `buero_mitgliederliste` liefert zusätzlich `vorname` und `kennzeichen` (nur Clubleitung, wie bisher). Rückweg: App + Server 3.73.0.

### 🎄 Türchen 8: Weihnachtskugel ist Deko (KC-CLUB-ADVENT-KUGEL-DEKO)
Hansi 30.11.: „Bei der goldenen Weihnachtskugel steht ‚etwas Süßes im Dezember‘ – das ist noch falsch, da könnte hin: Etwas zum Dekorieren für ein kleines Gesteck.“
- Text im Türchen 8: „Etwas zum Dekorieren – zum Beispiel für ein kleines Gesteck.“ (vorher „Ein bisschen Süßes für den grauen Dezember.“)
- Marke oben in der Karte „🎄 Deko“ statt „🎄 Süßigkeit“ (neues Feld `marke` in AK_PREISE). Gutschein fürs Weihnachtsessen bleibt.
- Test in `tests/advent-kontrast.test.mjs`.

## 3.73.0 – 2026-11-30 – 🎄 Adventskalender: jedes Fenster gut lesbar (KC-CLUB-ADVENT-KONTRAST) · nur App
Hansi 30.11. mit Bildschirmfoto: „In vielen Fenstern stimmt der Kontrast nicht. Checke jedes Fenster auf Fehler und Kontrast.“
- Neues Prüfwerkzeug `tools/hilfe/advent-kontrast-browser.mjs`: öffnet den Kalender in der echten App (Beispieldaten, abgeschirmt) in allen 7 Designs × Tag/Nacht,
  als Admin (Vorschau) und als Mitglied am 10.12., jedes Türchen, „Alle Bastel- und Naschideen“, „Wer bekommt was“, „Mitnehmen zum Markt“ – axe-core plus eigene Messung.
  Vorher 1.757 Funde (alle im Nachtmodus), jetzt 0.
- Beige Türchen-Karte behält nachts ihre hellen Farben: Hinweise dunkelgrau statt hellgrau, Knöpfe hell mit dunkler Schrift, Links weinrot statt hellblau.
- Knöpfe auf dem Rathaus-Foto („Alle Bastel- und Naschideen“ …) nachts hell mit weinroter Schrift statt weinrot auf dunkel.
- Kopf „🎄 Adventskalender ✕“ bleibt beim Blättern oben stehen (deckend) – kein Text schiebt sich mehr darunter; dahinter dunkler, die Startseite scheint nicht mehr durch.
- Startzeile verrät nicht mehr „Heute wartet etwas Süßes“ – Überraschung.
- Test `tests/advent-kontrast.test.mjs`.

## 3.72.0 – 2026-11-30 – 📜 Nachrichten-Menü lässt sich scrollen (KC-CLUB-NA-MENUE-SCROLLEN) · nur App
Hansi 29.11. (Bildschirmfoto Handy): „Man kommt nicht an alle Einträge ran. Da fehlt Scrollbalken.“ – 30.11.: „spiel ein und schau auf Bündel“.
- Ursache: Das Menü beim Antippen einer Nachricht war als einziges Fenster nicht in der Höhe begrenzt – mit allen Einträgen (z. B. als Admin mit „📨 Per E-Mail nachschicken“) ragte es oben aus dem Bildschirm, Reaktionen und „↩️ Antworten“ waren nicht erreichbar.
- Jetzt höchstens 88 % der Bildschirmhöhe (`dvh`, passt sich der Browserleiste an) und scrollbar wie die anderen Fenster; Scrollen am Menü-Ende schiebt den Chat dahinter nicht mit. Nur CSS (`.na-menue`), keine Einträge geändert.
- Bündel geprüft: alle anderen fertigen Zweige (u. a. Start-Meldungen nachholen, #276) sind schon in 3.69.0–3.71.0 live. Test: tests/app-vertrag.test.mjs. Rückweg: App 3.71.0.

## 3.71.0 – 2026-11-30 – 📣 Advents-Einladung: Meldung sagt, was wirklich passiert ist (KC-CLUB-ADVENT-MELDUNG) · App + Server 3.71.0
Hansi 30.11. nach dem Versand: „Aber 4 soll nicht geklappt haben“ – Befund: 16 eingeladen, alle 16 E-Mails in der Versandschlange (Mail-Bremse 20/Std.), 10 per Push;
die „4 Fehler“ waren Push-Versuche ohne Bestätigung. „Ja, Meldung ändern und einspielen“.
- Server zählt je Person den echten Zustellweg (wie im Sendebericht): per Push, per E-Mail, ohne E-Mail-Adresse, gar nicht erreicht; Protokoll nur Zahlen.
- App: „📣 16 eingeladen · 10 per Push · alle per E-Mail (die E-Mails gehen nach und nach raus)“ – Warnfarbe nur, wenn jemand gar nicht erreicht wurde.
- Test `tests/advent-einladung.test.mjs` erweitert. Rückweg: App + Server 3.70.0.

## 3.70.0 – 2026-11-30 – 🎄 Adventskalender: Süßigkeiten ohne Farbe (KC-CLUB-ADVENT-OHNE-FARBE) · App + Server 3.70.0
Hansi 30.11.: „Bei Kugeln, Süß und Weihnachtskugel keine Farbe angeben. Nur: Du hast eine kleine Weihnachtskugel oder eine kleine Schokokugel usw. Weil das Einpackpapier verschiedene Farben hat.“
- Türchen-Überschriften: „Du hast ein kleines Küsschen!“ (2.) · „Du hast eine kleine Schokokugel!“ (4., 10.) · „Du hast eine kleine Weihnachtskugel!“ (8.) ·
  „Du hast einen kleinen Schoko-Baumanhänger!“ (12.) · „Du hast eine kleine Praline!“ (14.). Gutschein-Namen ohne Farbe (Schokokugel, Weihnachtskugel, Praline),
  ebenso im Server (ADVENT_PREISE, Liste „Wer bekommt was“). Nikolaus und Kinderriegel unverändert. Fotos unverändert.
- Test `tests/advent-ohne-farbe.test.mjs` (CI). Rückweg: App + Server 3.69.0.

## 3.69.0 – 2026-11-30 – Bündel: 🎄 Adventskalender neutral + 📣 Einladung an alle · 🔁 Start-Meldungen nachholen · 📅 Gemeinsame Karte „offen bis“ · 🎂 Geburtstags-Vorschlag · App + Server 3.69.0

### 🎂 Geburtstags-Vorschlag: „… hat bald Geburtstag – gemeinsame Karte starten?“ (KC-CLUB-GEB-VORSCHLAG) · nur Admin
Hansi 30.11.: „Baue automatisch ein, dass die Club-App selber 3 Wochen vor einem Geburtstag den Vorschlag an mich macht: Klaus hat am x Geburtstag. Möchtest du eine Karte starten?“
- Beim Start (wenn die Startseite frei ist; sonst beim Zurückkommen): „🎂 Klaus hat am Donnerstag, 17. Dezember Geburtstag – in 17 Tagen. Möchtest du eine gemeinsame Karte starten?“
  mit **👥 Ja, Karte starten** (öffnet die Geburtstagskarte; „offen bis“ schlägt KC-CLUB-GK-BIS schon 1 Tag vor dem Geburtstag vor) · **⏰ Später** (morgen wieder) · **Nein, danke**.
- Für Geburtstage in 2 bis 21 Tagen; je Start höchstens eine Frage, der nächste Geburtstag zuerst. Nicht, wenn schon eine gemeinsame Karte für die Person läuft
  (ist das nicht feststellbar, wird nicht gefragt). Nur Mitglieder, die ihren Geburtstag freigegeben haben – andere kennt die App nicht.
- Gemerkt in der Einstellung `geb_vorschlag` (geräteübergreifend, vom Server geprüft). Nur für den Admin, keine Datenbank-Änderung. Test `tests/geb-vorschlag.test.mjs` (CI).

### 🎄 Adventskalender: Laufband neutral · 📣 Einladung an alle mit Push und E-Mail (KC-CLUB-ADVENT-NEUTRAL · KC-CLUB-ADVENT-EINLADUNG) · App + Server 3.69.0
Hansi 30.11.: „Ja, Meldung neutral. Nur ein Türchen wartet heute auf dich. Um alle in die Club-App zu locken, sollten alle eine Meldung Push und E-Mail bekommen:
Hallo Klaus, schau doch mal in die Club-App. Ab dem ersten Dezember wartet jeden Tag ein Türchen darauf, von dir geöffnet zu werden. Liebe Grüße“ – Antworten: heute Abend,
Mitglieder und Aushilfen, Gruß „Hansi“.
- **Laufband neutral:** jeden Tag „🎄 Adventskalender: Ein Türchen wartet heute auf dich“ – vorher an Süßigkeiten-Tagen „Heute wartet etwas Süßes“.
- **📣 Einladung an alle** (nur Admin): ⚙️ → Freigaben → beim 🎄 Adventskalender „📣 Einladung an alle senden (Push + E-Mail)“ – ausgegraut, solange der
  Kalender nicht für alle freigegeben ist; beim Umschalten auf „für alle“ bietet die App sie gleich an. Erst Vorschau (Anzahl, Beispieltext), dann Rückfrage.
  Server `advent_einladung`: je Person „Hallo <Vorname>, schau doch mal in die Club-App. Ab dem 1. Dezember wartet jeden Tag ein Türchen darauf, von dir
  geöffnet zu werden. 🎄 Liebe Grüße Hansi“ per Push und E-Mail (Ruhezeit: nur E-Mail; App nie geöffnet: E-Mail mit Hinweis auf den Link). An Mitglieder und
  Aushilfen, nicht an Gäste und passive Mitglieder, nicht an mich selbst. Nur wenn der Kalender für alle freigegeben ist, höchstens einmal im Jahr.
  Verrät keine Inhalte. Protokoll nur Zahlen.
- Test `tests/advent-einladung.test.mjs` (CI). Rückweg: App + Server 3.68.0 / 3.65.0.
### 🔁 Start-Meldungen nachholen (KC-CLUB-START-NACHHOLEN) · 📅 Gemeinsame Karte: „offen bis“ selbst wählen (KC-CLUB-GK-BIS) · App + Server 3.69.0
Hansi 29.11. (nach Anne und dem Adventsgruß): „Ist das bei allen Meldungen so?“ – „Ja bauen, zum nächsten Termin einspielen“.
- Start-Hinweis „ungelesene Nachrichten“, Dank mit Stunden-Frage und Anleitungsfilm-Hinweis warten auf die Startseite. Wer gleich in einen Chat ging, bekam sie bisher erst beim nächsten App-Start (aufgegeben nach 1 bzw. 5 Min.). Jetzt kommen sie, sobald man auf die Startseite zurückkehrt – wie der Adventsgruß seit 3.64.0.
- Verloren ging vorher nichts (die Meldungen gelten erst nach dem Zeigen als erledigt). Neues Gerät, Eingangskorb und Datenänderungs-Bitte waren schon vorher nicht betroffen.
- 📅 **Gemeinsame Karte – „offen bis“ selbst wählen (KC-CLUB-GK-BIS):** Hansi 30.11.: „Bau das noch, dass der Einsteller die Einstellzeit selber festlegen kann. Dein Vorschlag soll 1 Tag vorher sein.“ (Anlass: Geburtstagskarte für Klaus lief nur 2 Tage, Geburtstag 17.12.)
  Beim Starten fragt die App jetzt nach dem Datum „Unterschreiben möglich bis“ (bis 23:59 Uhr). Vorschlag: bei Geburtstagskarten 1 Tag vor dem nächsten Geburtstag (wenn das Mitglied ihn freigegeben hat), sonst in 2 Tagen. Erlaubt: morgen bis in 90 Tagen – prüft auch der Server. Ältere Apps ohne Datum starten wie bisher mit 2 Tagen.
- Rückweg: App + Server 3.68.0.


## 3.68.0 – 2026-11-29 – 📖 Hilfe, Twinkey, Lupe und Erklär-Videos passend zu 3.36.0–3.67.0 (KC-CLUB-HILFE-3680) · nur App
Hansi 29.11.: „Überprüfe die Club-App und baue die Hilfetexte, Lupe, Twinkey, Videofilme neu, damit alles an den neuen Programmstand angepasst ist. Alles genau prüfen und sauber erklären. Aber keine Admin-Funktionen.“
Geprüft: alle Versionen 3.36.0–3.67.0 (CHANGELOG, Commits, Code); jede Beschriftung in den Texten gegen das Programm abgeglichen (Test).
- **Falsch, korrigiert:** „Terminanfrage ändern“ sagte noch „die Zeit bleibt – absagen und neu anfragen“ (seit 3.64.0 lassen sich Tag, Uhrzeit, Ort usw. ändern) – in Hilfe, Twinkey und Video. Adventskalender verriet Inhalte (Nascherei, Nikolaus, Kinderriegel, Verlosung …) – jetzt nur noch, dass es ihn gibt und jeden Tag ein Türchen geöffnet werden kann (Hansi 29.11.: „nix über Inhalte, Überraschung und nix über Frühstück – das sollen die Mitglieder erst aus den Türchen erfahren“). Hilfe, Twinkey und Lupe zur Verlosung und zur Süßigkeit entfernt; sichtbar weiter erst, wenn der Kalender freigegeben ist.
- **Ergänzt:** Mein Dienst (alle Dienste aufklappbar, zwei Dienste am Tag), Pläne Weihnachtsmarkt (zwei Balken in einer Zeile, „Dienstzeiten aus DP2“), Mein Garten (Aushilfen, Rezepte für Lavendel/Johannisbeere, Grüne Kräutersoße, Erinnerung ans Tütchen), Terminfindung (ändern), Weiterleiten (Hinweis auf automatisch).
- **Neue Hilfen für alle:** „Zeit geändert – passt es noch?“ · Absagen mit oder ohne Info / Abgelaufene löschen · Nachrichten automatisch weiterleiten · Kopiertes Foto einfügen · Erstattung: Entwurf wird gemerkt · Heimarbeit-Stunden · Dienstplan ganzer Zeitraum / volle Uhrzeit im Balken · Adventsgruß und Adventsgesteck · „Danke für deinen Einsatz“ – Stunden eintragen; mit Garten-Freigabe: Club-Garten nach Beeten. Clubleitung (nur mit Rolle): Terminfindung ändern, Druckordner.
- **Keine Admin-Funktionen** (Wunsch Hansi): Aushilfen einzeln freischalten, Ablagekorb → Protokoll-Anlage, QR-Pseudonyme, Mitnehmen zum Markt, Startgruß setzen werden nicht erklärt und nicht erwähnt. Die schon vorhandene Morgen-Check-Hilfe (3.45.0) bleibt – keine Doppelung.
- **Twinkey:** 18 neue Fragen (eine davon „Gibt es einen Adventskalender?“ ohne Inhalte), Terminanfrage-Ändern berichtigt, Advent-Süßigkeit und Verlosung entfernt, 10 neue Wortgruppen (verlegen, Weiterleitung, einfügen, Entwurf, Heimarbeit, Garten, Augen, Zeitraum, Morgen-Check, Advent), passende Videos zu den neuen Hilfen.
- **Lupe:** 18 neue Treffer (auch per 🎤), Verlosung entfernt, Garten/Advent nur mit Freigabe, Clubleitung nur mit Rolle; „?“ je Bereich zeigt die neuen Hilfen (Termine, Dienstplan, Erstattung, Chat, Nachrichten).
- **Erklär-Videos (nur zeigen, nichts einstellen):** Termin ausmachen (Ändern mit Zeit und Ort, „passt es noch?“, Absagen mit/ohne Info) · Chat für Fortgeschrittene (📋 Kopiertes einfügen, 👀 Augen, ↪️ Weiterleiten) · Mein Dienst (alle Dienste, 📅 Ganzer Zeitraum) · Erstattung (Entwurf) · Benachrichtigungen (↪️ automatisch weiterleiten) · Privatsphäre (👀 im Chat zeigen). Fassungen erhöht (Bewertungen getrennt).
- Test `tests/hilfe-3680.test.mjs` (CI); ältere Hilfe-Tests lassen die überarbeiteten Einträge und neueren Video-Fassungen zu. Alle 284 Tests, Klick-Rundgang und Video-Gesamtlauf grün. Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App 3.67.0.

## 3.67.0 – 2026-11-29 – 🎄 Adventskalender: Fotos im Raster, Süße Lokomotive und Hexenhaus mit Bild (KC-CLUB-ADVENT-NASCHFOTO) · nur App
Hansi 29.11.: „Das Foto vom Kinderriegel fehlt und Bastelanleitung für Sachen aus Lebensmitteln wie Zug aus Dominostein usw. Baue davon auch welche ein, aber mit Foto, das sieht schöner aus.“
- **Fotos im Raster:** geöffnete Türchen zeigen das Foto (Süßigkeit, Basteln zum Naschen) statt des Symbols – auch den Kinderriegel am 20.
- **Türchen 9: 🚂 Süße Lokomotive aus Dominosteinen** (Butterkeks, Dominosteine, Weingummi-Räder, Keksstick-Schornstein – Anleitung neu geschrieben), **Türchen 21: 🏠 Hexenhaus aus Butterkeksen** (mit Link) – Marke „🍪 Zum Naschen basteln“, Bild groß im Türchen.
- Bilder: KI-Beispielbilder von Hansi (ChatGPT), freigestellt ohne Teilen-Knopf, 640 px WebP (35/50 KB), Hinweis „Beispielbild (KI)“ – eigene Fotos können sie später ersetzen.
- Schneeflocken aus Papier und Geschenke verpacken (vorher 9./21.) bleiben im Fach „📖 Alle Bastel- und Naschideen“.
- Freigabe „🎄 Adventskalender“ bleibt **nur Admin** (Hansi: „einspielen, aber noch nicht freigegeben“). Rückweg: App 3.66.0.

## 3.66.0 – 2026-11-29 – 🕯️ Adventsgesteck: Kerzen flackern wie echte Kerzen (KC-CLUB-KERZE-FLACKERN)
Hansi 29.11.: „Die Kerze vom Adventsgesteck muss flackern wie eine echte Kerze.“
- Flamme zuckt jetzt unregelmäßig (kurze, ungleiche Ausschläge statt sanftem Hin und Her), jede Kerze im eigenen Takt.
- Heller Flammenkern und gelber Lichtschein flackern zusätzlich im eigenen Rhythmus.
- Nur CSS (kein Akku-Verbrauch durch Skript-Takt). Bei „Bewegung reduzieren“ am Handy stehen die Flammen ruhig.
- Test: tests/app-vertrag.test.mjs. Nur App, kein Server.

## 3.65.0 – 2026-11-29 – 🎄 Adventskalender neu: jeder zweite Tag eine Süßigkeit mit Foto, dazwischen Basteln · Spruch · Geschichte · 🎒 Mitnehmen zum Markt (KC-CLUB-ADVENT-SUESS · KC-CLUB-ADVENT-MOTIVE · KC-CLUB-ADVENT-MITNEHMEN) · App + Server 3.65.0
Hansi 28.11.: „An jedem zweiten Tag eine Süßigkeit, an den anderen Tagen eine Bastelanleitung, ein schöner Adventsspruch, eine kurze Advents- oder Weihnachtsgeschichte.“
Hansi 28.11.: „Evtl. nehme ich die Sachen schon mit zum Weihnachtsmarkt, wenn ich Dienst habe … Baue dafür eine tägliche Liste, für wen ich etwas mitnehmen muss.“
Hansi 29.11.: „Übernimm die sieben neuen Adventskalender-Motive … binde sie in den bestehenden Adventskalender ein und übernimm dessen bisheriges Design.“
- **Neuer Türchen-Plan:** gerade Tage 2–22 🍬 Süßigkeit („🎁 Ja, den nehme ich“ → Liste fürs Weihnachtsessen im Januar), ungerade Tage im Wechsel ✂️ Basteln (Butterbrottüten-Sterne, Papier-Schneeflocken, Stehauf-Karte, Geschenke verpacken) → 💬 Spruch (Volksgut „Advent, Advent“, Storm „Knecht Ruprecht“, Rilke „Advent“, Eichendorff „Weihnachten“) → 📖 Geschichte (Nikolaus-Legende nacherzählt, Grimm „Die Sterntaler“, eigene Köcheclub-Geschichte „Die Waffel vom Marktplatz“, Lukas 2,1–14 nach Luther 1912); 24. ☕ Einladung zum Frühstück bleibt. Alle Texte gemeinfrei bzw. selbst geschrieben, Quelle im Türchen, 🔊 Vorlesen mit der eingestellten Stimme.
- **7 Fotos von Hansi** (`advent/`, je 520 × 520 WebP, 8–17 KB): 2. Küsschen · 4. Schokokugel blau · 8. Mini-Christbaumkugel gold · 10. Schokokugel grün · 12. Schoko-Baumanhänger · 14. Praline grün · 20. Kinderriegel (bisher gezeichnet). 6. Schoko-Nikolaus wie bisher. 16., 18., 22.: „Was es ist, verrät Hansi in Kürze“ (noch ohne Meldeknopf) – Foto + Name in `AK_PREISE` und `ADVENT_PREISE` (Server) nachtragen.
- **Nichts geht verloren:** die übrigen 9 Bastel-/Deko-Ideen und alle Nasch-Anleitungen im Fach „📖 Alle Bastel- und Naschideen“; Gadget-Verlosungen (3./10./13./17.), Server-Uhr, Rathaus-Hintergrund, Türchen 24 doppelt groß bleiben.
- **🎒 Mitnehmen zum Markt** (nur Admin): für jeden eigenen Dienst (Dienstplan + bestätigte Tausche) die Kolleginnen und Kollegen zur selben Zeit und ihre gemeldeten, noch nicht übergebenen Süßigkeiten; „übergeben“ abhaken (Server `advent_mitnehmen`/`advent_uebergeben`, gespeichert in `kc_club_konfig` „advent_uebergeben“ – keine neue Tabelle). „📋 Wer bekommt was“ zeigt „✅ schon übergeben“.
- **Erst nur für Hansi (KC-CLUB-ADVENT-FREIGABE, Hansi 29.11.: „erst mal nur für mich öffnen und prüfen. Wenn OK, können wir ihn freischalten“):** neue Freigabe „🎄 Adventskalender“, Standard **nur Admin** – auch ab 1.12. sehen Mitglieder und Aushilfen ihn erst, wenn Hansi unter ⚙️ Freigaben „für alle“ wählt; der Server sperrt Preise und Verlosung bis dahin ebenfalls.
- Tests: `advent-2026`, `advent-preise`, `advent-nikolaus-foto` angepasst, neu `advent-mitnehmen`. Geprüft am Handy (390 px) und Tablet quer/hoch. Update-Hinweis für Mitglieder: „Kleine Systemanpassung“. Rückweg: App + Server 3.64.0.

## 3.64.0 – 2026-11-29 – Bündel: ✏️ Geplante Termine komplett ändern (KC-CLUB-TA-AENDERN-ALLES · KC-CLUB-TA-ORTE · KC-CLUB-TU-AENDERN) · 🕯️ Gruß zur Adventswoche (KC-CLUB-ADVENTSWOCHE) · App + Server 3.64.0 · DB-Migration

### ✏️ Geplante Termine komplett ändern
Hansi 29.11.: „Baue auch ein, dass ich geplante Termine auch von Uhrzeit und Ort verändern kann. Nicht neu erstellen, sondern alles ändern. Zeit, Datum, Anlass, Ort, Text usw.“ – Konzept `docs/KONZEPT_TERMIN_AENDERN.md`, „Ja bauen“.
Antworten Hansi: F1 Zusagen bleiben stehen · F2 Anfragender und Admin · F3 mit Adresse und Karten-Link · F4 alle Terminarten.
- **Terminanfrage → „✏️ Ändern“**: Tag, Von, Bis, Anlass, Ort, Notiz/Punkte, Antwortfrist und „Gegenvorschlag erlauben“. Vor dem Speichern „Das ändert sich: 📅 Mo., 30.11., 10:00 → 9:30 …“. Darf: wer angefragt hat und der Admin („✏️ Ändern (Admin)“); ändert der Admin, erfährt es auch der Anfragende.
- **Neue Zeit**: Zusagen bleiben stehen. Die Angefragten sehen „⚠️ Zeit geändert – passt es noch?“ mit **👍 Passt weiter** (der Anfragende bekommt Bescheid); beim Anfragenden steht je Person „⏳ neue Zeit noch nicht bestätigt“. Erinnerungen laufen zur neuen Zeit. Offene Gegenvorschläge und „🕐 andere Zeit“ passen nicht mehr und bleiben als früherer Vorschlag sichtbar. Bei neuer Zeit bekommen auch die Bescheid, die „Nein“ gesagt hatten.
- Nachricht (Häkchen, Standard an): „📅 Termin verlegt: … jetzt 9:30 Uhr (statt 10:00 Uhr)“, „📍 Neuer Ort: …“ oder wie bisher „✏️ … ergänzt“ mit den neuen Punkten. Karte: „🔁 verlegt am 29.11. (vorher 10:00 Uhr)“.
- **Ort per Knopf** (Server `terminanfrage_orte`): „🏠 bei mir“, „🏠 bei Dieter“ … je Beteiligtem – mit Anschrift nur, wenn das Mitglied sie freigegeben hat (Kontakt-Freigabe „Adresse“) –, zuletzt benutzte Orte, „✖ kein Ort“. Sieht der Ort wie eine Anschrift aus, gibt es „🗺️ Karte“ (OpenStreetMap, kostenlos) in der Karte und im Mail-Text.
- **Terminfindung → „✏️ Ändern“** (wer gestartet hat, Clubleitung, Admin): Titel, Art, Ort, Beschreibung, Frist und Terminvorschläge verschieben, ✕ streichen, ＋ dazunehmen. Kreuze an verschobenen Vorschlägen bleiben; gestrichene Vorschläge kommen samt Kreuzen erst in die Sicherung. Über den Vorschlag einer laufenden Live-Abstimmung geht kein Streichen. Auf Wunsch „📣 Alle benachrichtigen“.
- Privattermine und Club-Treffen ließen sich schon komplett ändern – unverändert.
- Alte Apps schicken beim Ändern keine Zeitfelder → Zeit bleibt wie bisher. Protokoll: Zeit und Ort alt → neu, Anlass/Notiz nur „geändert ja/nein“.
- **DB-Migration** `supabase/migrations/20261129_kc_club_ta_aendern_alles.sql` (Spalten `verlegt_am`, `vorher` an `kc_club_terminanfragen`) vor dem Server einspielen. Fehlt sie, speichert der Server die Änderung trotzdem, nur ohne „passt es noch?“ und ohne „vorher“.
- Test `tests/termin-aendern-alles.test.mjs`, `tests/ta-aendern.test.mjs` angepasst (Zeit ist jetzt änderbar). Rückweg: App + Server 3.63.0 / 3.62.0 (Spalten können bleiben).
- Von Hand am 29.11. (vor 3.64.0): Terminanfrage „Besprechung“ Mo. 30.11. mit Klaus und Dieter 10:00 → 9:30, Ort „bei Dieter“ (Protokoll `terminanfrage_zeit_ort_geaendert`).

### 🕯️ Gruß zur Adventswoche (nur App)
Hansi 29.11.: „Nein, nur wer heute öffnet, aber sonst wir wünschen eine schöne 1. Adventswoche“.
- Am Adventssonntag bleibt es beim Gruß „Schönen 1. Advent“ (3.63.0). Wer die App erst in der Woche danach (Mo–Sa, bis Heiligabend) zum ersten Mal öffnet, bekommt einmal „🕯️ Schöne 1. Adventswoche, <Vorname>! Die erste Kerze brennt – wir wünschen dir eine schöne 1. Adventswoche und eine gemütliche Adventszeit. Dein Köcheclub 🎄“ (2./3./4. Adventswoche entsprechend).
- Ein Gruß je Adventswoche und Gerät (wer ihn am Sonntag schon hatte, bekommt in der Woche keinen zweiten). Kein Server.
- Nachholen: Wer gleich in einen Chat geht (z. B. über eine Benachrichtigung) und nicht innerhalb von 5 Min. auf die Startseite kommt, bekam bisher keinen Gruß (Anne am 1. Advent um 10:21 – nur Chat und Dokument). Jetzt kommt er, sobald man auf die Startseite zurückkehrt.
- Rückweg: App 3.63.0.

## 3.63.0 – 2026-11-29 – 🕯️ Adventsgruß beim Start an den Adventssonntagen (KC-CLUB-ADVENTSGRUSS) · nur App
Hansi 29.11.: „Bekommen alle eine Startmeldung zum 1. Advent?“ – „Ja bauen … Wir wünschen dir einen schönen 1. Advent“.
- An jedem der 4 Adventssonntage kommt beim ersten Start einmal: „🕯️ Schönen 1. Advent, <Vorname>! Die erste Kerze brennt – wir wünschen dir einen schönen 1. Advent und eine gemütliche Adventszeit. Dein Köcheclub 🎄“ (2./3./4. Advent mit 2/3/4 Kerzen).
- Wartet, bis die Startseite frei ist (wie die anderen Start-Fenster). Merker je Gerät, kein Server, keine Datenbank-Abfrage. Termine wie beim Adventsgesteck (4. Advent = letzter Sonntag vor dem 25.12.).
- Klick-Rundgang (`tests/rundgang.browser.mjs`): merkt den Gruß als gesehen – sonst lag das Gruß-Fenster am Adventssonntag über der Leiste unten und der Rundgang (Pflicht vor dem Veröffentlichen) wurde rot; 3.63.0 ging deshalb im ersten Anlauf nicht live.
- Rückweg: App 3.62.0.

## 3.62.0 – 2026-11-28 – 👀 Augen im Chat: wer gerade im selben Chat ist (KC-CLUB-AUGEN) · App + Server 3.62.0
Hansi 28.11.: „Wenn ich in der Club App im Chat bin und schreibe an eine Person und die Person befindet sich im gleichen Chat, dass sich Augen einblenden, die sich langsam von rechts nach links und zurück bewegen. Wenn die Person den Chat verlässt, dann auch die Augen ausblenden.“ – dazu: „schwebend“, „für alle Chats, wenn beide im Chat sind“, „Schalter an und gegenseitig“.
- Im Chat-Kopf direkt rechts neben dem Namen schweben zwei Augen, sobald eine andere Person denselben Chat gerade offen und sichtbar hat. Pupillen wandern langsam rechts → links → rechts (8 s), ab und zu blinzeln; weich ein (0,4 s). In Gruppen steht die Zahl daneben, Antippen zeigt die Vornamen.
- Geht jemand raus (Zurück, anderer Chat, App weggelegt, Bildschirm aus, Schlafmodus, Netz weg), gehen die Augen nach 3 s aus – kurzes Hin- und Herwechseln flackert nicht. Ich selbst verlasse den Chat → sofort abgemeldet.
- Technik: je Chat ein nicht erratbarer Anwesenheits-Kanal (Supabase Presence über die bestehende direkte Leitung, kostenlos, **keine Datenbank-Abfrage**). Über die Leitung geht nur eine Deck-Kennung je Chat und Monat – nie Name, Mitgliedsnummer oder Inhalt. Kanal und Kennungen liefert der Server nur Teilnehmern mit `unterhaltung` (nicht im Notfall-Paket).
- Regel 11: Steht die Leitung nicht oder ist ihr Stand älter als 70 s, bleiben die Augen aus – nie raten. Der Chat selbst läuft ohne Leitung wie bisher.
- ⚙️ → 🔒 Privatsphäre: „👀 Zeigen, dass ich im Chat bin“ (Einstellung `im_chat_zeigen`, Standard an, gegenseitig: aus = niemand sieht es bei mir, und ich sehe es bei anderen nicht). Hilfe-Karte „Was bedeuten die Augen oben im Chat?“. Bei „weniger Bewegung“ stehen die Augen still.
- Grenze: Wer aus einer Gruppe austritt, kennt den Kanal bis zum Monatswechsel noch (er sieht dann höchstens, wer im Chat ist – nie Inhalte).
- Test `tests/chat-augen.test.mjs`. Rückweg: App + Server 3.61.0.

## 3.61.0 – 2026-11-28 – 📝 Erstattung: angefangener Antrag wird gemerkt – ändern, löschen, später senden (KC-CLUB-ERSTATTUNG-ENTWURF) · App + Server 3.61.0
Steven 28.11.: „Ich habe bei Erstattung alles eingetragen – kann ich das speichern und später darauf zugreifen?“ – Hansi: „so, dass man das jederzeit wieder aufrufen kann und was ändern oder löschen usw.“
- Der angefangene Antrag (Positionen mit Belegen, Auszahlung, Vorschuss, Bemerkung) wird bei jeder Änderung von selbst gespeichert: auf dem Server (Einstellung `erstattung_entwurf`, auch auf anderen Geräten) und sofort auf dem Gerät. Beim nächsten Öffnen der Erstattung ist er wieder da („📝 Dein angefangener Antrag ist wieder da“).
- Je Position **✏️ Ändern** (lädt sie oben ins Formular, „💾 Änderung übernehmen“ ersetzt sie an derselben Stelle, „Abbrechen“) und **🗑️ Löschen** (mit Rückfrage). „🗑️ Entwurf verwerfen“ leert alles. Nach dem Senden ist der Entwurf leer.
- Server: Entwurf wird gesäubert (bekannte Felder, max. 20 Positionen, 40 000 Zeichen), kommt mit `erstattung_meine`, nicht bei jedem App-Start. Geprüft wird wie bisher erst beim Senden.
- Rückweg: App + Server 3.60.0 / 3.59.0.

## 3.60.0 – 2026-11-28 – 🗓️ Zweiter Dienst in derselben Zeile (KC-CLUB-DP2-ZWEI-DIENSTE-ZEILE) · 💚 Startgruß mit Dank · 🌱 Samentütchen-Erinnerung · 🏡 Club-Garten mit Beeten und Auswahl · nur App
Hansi 28.11. zur Übersicht vom 03.12.: „Ich sehe zweite Zeit nicht??“ – der 2. Dienst (16–18) stand in 3.59.0 als eigene Zeile weiter unten, ohne sichtbaren Namen.
- Dienstplan-Übersicht/Druck: beide Dienste als zwei Balken in **einer** Zeile der Person („9–12 · 3 h“ … „16–18 · 2 h“), rechts die Summe (5 Std.), Untertitel „2 Dienste“.
- Einsatzplan je Tag: zwei Balken, Zeit „09:00–12:00 / 16:00–18:00“, S = Summe. Stundenübersicht je Person zählt beide Dienste.
- 💚 **Startgruß mit Dank (KC-CLUB-START-DANKE):** Hansi 28.11.: „Lobe Wilfried für den Einsatz und frage ihn bei seinem nächsten Start in der App, ob er seine Stunden und ggf. Kilometer eintragen möchte. Wenn ja, führe ihn direkt an die richtige Stelle.“
  Einstellung `start_hinweis` = { art: "danke", text, einsatz, datum } (vom Admin gesetzt): einmal beim Start Lob + Frage; „⏱️ Ja“ öffnet Twinkey direkt bei „Sonderstunden melden“ für den Einsatz (Tag vorbelegt), danach bietet Twinkey „🚗 Fahrtkosten / Auslagen erfassen“ an; „⏰ Später“ fragt beim nächsten Start erneut; „Nein, danke“ beendet. dp2/ bleibt unverändert.
- Rückweg: App 3.59.0.
Bündel (KC-EINSPIELEN-EINE-VERSION) – dazu: 3.60.0 – 2026-11-28 – 🌱 Samentütchen: sanfte Erinnerung (KC-CLUB-GARTEN-TUETE-ERINNERN)
Hansi 28.11.2026 (Anne hatte ihr Tütchen nicht geöffnet): „Wenn das Tütchen nicht geöffnet wird, nach ein paar Tagen einen freundlichen Hinweis geben, dass im Kräutergarten noch ihr Samen fehlt – um später leckere Rezepte für ihre Kräuter zu bekommen. Aber nicht zu viele Infos, sonst nervt es.“
- Neues Tütchen: Hinweis wie bisher, jetzt mit „Später“ – er gilt erst als gesehen, wenn er wirklich auf dem Bildschirm war (wer gleich in die Nachrichten geht, bekommt ihn am nächsten Tag).
- Bisher kam er an jedem Tag wieder. Jetzt: noch nicht geöffnet → nach 3 Tagen einmal „🌱 In deinem Kräutergarten fehlt noch dein Samen – säe ihn aus, dann gibt es später leckere Rezepte für deine Kräuter.“, danach höchstens alle 7 Tage. Geöffnet → Ruhe.
- Nur App (`teile/garten.js`, Merker je Gerät), kein Server, kein Push. Test `tests/garten-ernte.test.mjs` erweitert.
- 🏡 Club-Garten übersichtlich (KC-CLUB-GARTEN-CLUBANSICHT, Wunsch Hansi „A, aber mit Auswahl: Annes Garten sehen, wer hat welche Pflanzen, welche sind reif“): Beete je Gruppe (🌿 Kräuterbeet · 🍒 Sträucher · 🍎 Obstbäume · 🌸 Blumenwiese), jede Art nur einmal mit Anzahl, „✂️ reif“/„🌸 blüht“ und „⭐ auch bei dir“; antippen zeigt die Namen und das Rezept. Oben „gerade erntereif: …“ und die Auswahl 🌿 Alle Beete · ✂️ Reif & bald reif · 👤 Garten von … · 🔎 Wer hat … – passt auch bei vielen Gärtnern auf eine Handyseite.


## 3.59.0 – 2026-11-28 – 🗓️ Zwei Dienste am selben Tag getrennt anzeigen (KC-CLUB-DP2-ZWEI-DIENSTE) · App + Server 3.59.0
Fund Hansi 28.11.: „Ich habe am zweiten Aufbautag einen zweiten Dienst von 16 bis 18 Uhr eingegeben. In der Dienstplanung-Übersicht sieht das nach dem ganzen Tag aus. Das ist falsch.“
- Ursache: beim Einlesen der DP2-Dienste wurden mehrere Dienste einer Person am selben Tag zu einem Block vom ersten Beginn bis zum letzten Ende zusammengezogen (03.12.: 9–12 + 16–18 → 9–18) – Übersicht, Druck, Besetzung und Stunden waren dadurch falsch.
- Jetzt bleibt jeder Dienst einzeln: weitere Dienste stehen als eigene Zeile („2. Dienst“); Besetzung, Lücken und Stunden zählen richtig. Einzelplan zeigt „09:00–12:00 Uhr + 16:00–18:00 Uhr“.
- Morgen-Nachricht und Änderungs-Nachricht nennen alle Dienste des Tages („Dienst von 09:00 – 12:00 Uhr und von 16:00 – 18:00 Uhr“).
- Rückweg: App 3.58.0 / Server 3.57.0.

## 3.58.0 – 2026-11-28 – 📋 Kopiertes Foto im Chat einfügen (KC-CLUB-EINFUEGEN-FOTO) · nur App
Wunsch Hansi 28.11.: „In einem anderen Programm markiert man einen Text oder Foto, klickt auf Kopieren, dann in der Club-App im Chat-Schreibfenster einen Moment reintippen, dann erscheint Einfügen und ich kann Text oder Foto direkt einfügen.“
- Text: ging schon (lange drücken → Einfügen; WhatsApp-Text wird aufbereitet).
- **Foto:** beim normalen Einfügen ins Schreibfeld wird ein kopiertes Foto jetzt als Anlage angehängt (wie „🖼️ Bild aus der Galerie“); Text und Foto zusammen: Text ins Feld, Foto als Anlage.
- 📎 → **„📋 Kopiertes einfügen (Foto oder Text)“**: liest die Zwischenablage selbst (Foto → Anlage, Text → Schreibfeld) – für Handys, die beim langen Drücken für Fotos kein „Einfügen“ anbieten. Das Handy fragt ggf. einmal nach der Erlaubnis.
- Gesendet wird nie von selbst – immer erst mit ➤. Rückweg: App 3.57.0.

## 3.57.0 – 2026-11-28 – 🏠 Heimarbeit: Eingabe übersichtlich mit Datumsauswahl (KC-CLUB-HEIMARBEIT) · App + Server 3.57.0
Hansi 28.11.: „Der Button ‚Mischung gemacht‘ muss besser erkennbar sein und eine Datumsauswahl muss möglich sein, mit Pfeil zum nächsten Tag. Das Ganze einfach, übersichtlich, bedienerfreundlich, alles gut erkennbar und ausgerichtet und logisch ausgegraut anzeigen.“
- 📅 Tag: ◀ Kalender ▶ – jeder Tag im Einsatzzeitraum bis heute (Server erlaubt das jetzt auch, vorher nur 3 Tage zurück); Pfeile an den Grenzen ausgegraut; darunter Wochentag/„heute“ und was an dem Tag schon eingetragen ist.
- 🕘 Von – Bis nebeneinander (Uhrzeit-Auswahl des Handys), ☕ Pause als Knöpfe, 📝 „🥣 Mischung gemacht“ als großer Auswahl-Knopf (✓ wenn gewählt) + eigener Text.
- Zusammenfassung „x Std. · Tag · von–bis“; „✅ Eintragen“ ist ausgegraut, solange etwas nicht passt (mit Hinweis warum).
- Rückweg: App + Server 3.56.0.

## 3.56.0 – 2026-11-28 – 🌱 Mein Garten auch für Aushilfen (KC-CLUB-GARTEN-AUSHILFEN) · Server 3.56.0
Hansi 28.11.2026: „OK, Aushilfen dürfen auch mitmachen“ – „Sofort, aber Bündel beachten“ (3.55.0 der Heimarbeit-Sitzung war inzwischen schon eingespielt).
- Kachel „🌱 Mein Garten“, Samentütchen, Säen, Pflege, Automatik und Club-Garten jetzt für Mitglieder **und** Aushilfen (Freigabe `garten` = alle gilt für beide). Gäste weiter nicht.
- Server `gartenDarf` + `ZUGANG_AKTIONEN.aushilfe` (App und Server gleich), App `ZUGANG_KACHELN.aushilfe` + Tageszählung. Test `tests/garten-aushilfen.test.mjs` (CI).

## 3.55.0 – 2026-11-28 – 🏠 Heimarbeit: Uhrzeit direkt einstellen, „Mischung gemacht“ (KC-CLUB-HEIMARBEIT) · 🚗 Grund „Anlieferfahrt“ · App + Server 3.55.0
Hansi 28.11. beim Test: „Der Test zeigt mir fest von 9 bis 12. Die Uhrzeit muss sich verstellen lassen … mach unten die plus eine Stunde etc. weg.“
- Von/Bis sind jetzt direkt antippbar (Uhrzeit-Auswahl des Handys, Viertelstunden); die Knöpfe −1 Std./−15/+15/+1 Std. sind weg. Bis 00:00 gilt als Mitternacht.
- „Was gemacht?“: Auswahl „Mischung gemacht“ zum Antippen (füllt das Feld; freier Text bleibt möglich).
- 💶 Erstattung → Fahrtkosten: neuer Grund **„Anlieferfahrt“** in der Auswahlliste (Server).
- Teil `teile/stundenkonto.js` (Fingerabdruck neu). Rückweg: App + Server 3.54.0.

## 3.54.0 – 2026-11-28 – 🏠 Heimarbeit-Stunden im „Mein Stundenkonto“ eintragen (KC-CLUB-HEIMARBEIT) · 🌱 Garten-Rezepte für Sträucher und alle Kräuter (KC-CLUB-GARTEN-STRAEUCHER) · App + Server 3.54.0
Wunsch Hansi 28.11.: „Andrea arbeitet zu Hause und macht Vorbereitungen. Sie muss täglich ihre Einsatzstunden manuell über die App eingeben … es gibt eine Kachel Mein Stundenkonto, könnte das dort angebunden werden … die Möglichkeit aber nur für Andrea erst mal.“ Konzept: KICC `docs/KONZEPT-CLUB-HEIMARBEIT-STUNDEN.md`.
- **Meins → ⏱️ Mein Stundenkonto → „➕ Stunden eintragen“**: Tag (heute / gestern / vorgestern), Von/Bis in Viertelstunden, Pause, „Was gemacht?“ (freiwillig), „= x Std.“ – ein Tipp „✅ Eintragen“. Einsatz und Tätigkeit („Vorbereitung“) setzt die App selbst.
- Gespeichert als Sonderstunden-Meldung (Status „gemeldet“) zum Einsatz – erscheint sofort mit ⏳ im Konto; der Planer bestätigt in DP2, dann zählt sie. Bis dahin selbst **ändern** oder **zurückziehen** („✏️ ändern“ in der Zeile).
- Freischaltung über den Sondereinsatz: `payload.heimarbeit = true` + Person in `vorgesehen` + Termin FEST mit Zeitraum. Angelegt: „Weihnachtsmarkt-Vorbereitung zu Hause“ 01.–14.12.2026, nur Andrea. In DP2 entspricht das Zone Z „Vorbereitung zuhause“.
- Abend-Erinnerung (20 Uhr, einmal je Tag, nur an Einsatztagen ohne Eintrag): „🏠 Heimarbeit-Stunden eintragen?“ – Push, sonst E-Mail; Link öffnet das Stundenkonto (`#stundenkonto`).
- Regel „Club-App meldet nur“ bleibt – einzige neue Ausnahme: eigene, selbst gemeldete, noch nicht bestätigte Heimarbeit ändern/zurückziehen (Test in `tests/app-vertrag.test.mjs`). Rückweg: App + Server 3.53.0.
Bündel (KC-EINSPIELEN-EINE-VERSION): dazu 🌱 Garten – Hansi 28.11.2026: „Schalte den Garten frei für alle Mitglieder“ (Freigabe `garten` = alle, ohne neue Version) und „Ja“ zu Rezepten für Sträucher und mit allen Kräutern.
- 💜 Lavendel blüht → Lavendel-Zitronen-Limonade · 🍒 Johannisbeere trägt Beeren → Johannisbeer-Quarkspeise. 💠 Hortensie: nie ein Rezept (giftig).
- 🥣 Ab 3 verschiedenen erntereifen Kräutern: „Grüne Kräutersoße aus deinem Garten“ – Knopf über dem Beet und in der Rezept-Auswahl.
- Sammelhinweis mit Sträuchern: „🧺 … sind bereit für die Küche“. Kein Server, keine Abfrage (Rezepte liegen in `teile/garten.js`).
- Test `tests/garten-ernte.test.mjs` erweitert.

## 3.53.0 – 2026-11-27 – ↪️ Nachrichten automatisch weiterleiten (KC-CLUB-WEITERLEITUNG) · Server 3.53.0
Wunsch Hansi 27.11.2026: „Kannst du bei Nachrichten eine Autoweiterleitung einbauen, z. B. an eine andere E-Mail-Adresse oder einen anderen Chat?“ – „Alle sollen es haben, an andere E-Mail oder anderen Chat.“
- ⚙️ → 🔔 Benachrichtigungen → „↪️ Automatisch weiterleiten“: Ziel andere E-Mail-Adresse (einmal mit 6-stelligem Code aus einer Mail bestätigt, 30 Min. gültig, höchstens 3 Codes je Stunde, 5 Versuche) oder der Einzelchat mit einem anderen Mitglied; „auch Gruppen“ wählbar (sonst nur Einzelchats); Zeitraum von–bis freiwillig (sonst bis auf Widerruf).
- Weitergeleitet wird eine Kopie – die Nachricht bleibt beim Empfänger. Chat-Kopie: „↪️ Weitergeleitet – von …“ im Namen des Empfängers (mit Anlagen); E-Mail über den Versanddienst (Regel `club_nachricht_mail`, direkte Adresse).
- Nie weitergeleitet: Weiterleitungen (keine Schleife), SOS-Probe, Autoantworten; 🔒 verschlüsselte, ⏳ selbstlöschende Nachrichten und Einmal-Fotos nur als Hinweis ohne Inhalt. NOT-AUS hält sie an.
- Der Absender sieht im Chat „↪️ … leitet Nachrichten gerade weiter (an eine andere E-Mail-Adresse / an einen anderen Chat)“ – nie die Adresse oder das Ziel.
- Protokoll nur „weiterleitung_*“ mit Art – nie Text oder Adresse. Code nur als Prüfsumme gespeichert, nie im Start-Paket.
- Test `tests/weiterleitung.test.mjs` (CI).

## 3.52.0 – 2026-11-27 – 📄 Mein Einzelplan aus DP2 (KC-CLUB-DP2-EIN-STAND) · Server 3.52.0
Hansi 27.11.2026: „Erst prüfen, ob alle Ansichten und PDF richtig sind.“ Prüfung aller Dienstplan-Ansichten gegen DP2 (125 Dienste): Mein Dienst, Wochen-Dienstpläne, Dienstplan-PDF, Morgengruß, Morgen-Check, Stempeln lesen DP2 – stimmen. Fund: **„📄 Mein Einzelplan“** las noch den selbst gerechneten Vorschlag.
- Server `dp_einzelplan`: Dienstzeiten aus DP2 (`dp2Plan`), Stunden aus den DP2-Zeiten, Stand = DP2-Stand. Regelzeit, Wünsche, Bereitschaft weiter aus dem Gerüst.
- Prüfung in `tests/dp2-ein-stand.test.mjs`.

## 3.51.0 – 2026-11-27 – 🧑‍🍳 Einzel-Freischaltungen lesbar · 🗓️ DP2-Erkennung läuft (KC-CLUB-ZUGANG-LISTE, KC-CLUB-DP2-EIN-STAND) · Server 3.51.0
Fund Hansi 27.11.2026 (Bildschirmfoto „Überlappen??“): In 🎖️ Ämter und Rechte → „Einzeln für diese Person“ standen zwei Spalten, die Beschreibung neben dem Namen – auf dem Handy überlappend.
- Jetzt eine Spalte, je Zeile Häkchen, Name fett und die Beschreibung klein darunter.
- 🗓️ Fehler in 3.49.0: Die Erkennung neuer DP2-Stände merkte sich ihren Stand unter `kc_club_konfig` „dp2_gesehen“ – die Tabelle erlaubt nur `^[a-z_]{2,40}$` (keine Ziffern), das Merken schlug fehl, darum lief sie nicht (die Schutzregel verhinderte doppelte Nachrichten). Jetzt „dpzwei_gesehen“; Test prüft alle kc_club_konfig-Schlüssel auf das erlaubte Format.

## 3.50.0 – 2026-11-27 – 🗓️ Mein Dienst: alle kommenden Dienste aufklappbar (KC-CLUB-DIENSTE-ALLE) · Server 3.50.0
Hansi 27.11.2026 (Bildschirmfoto „Mein Dienst“): „Warum nur ein paar Tage angezeigt, wie kann man den Zeitraum ändern?“
- Server `mein_dienst`: alle kommenden Dienste (bis 60) statt nur der nächsten 5. App: die nächsten 5 wie bisher, darunter „▾ Alle 11 Dienste anzeigen“ zum Aufklappen.
- Karte „📄 Pläne Weihnachtsmarkt“: statt „freigegeben 25.11.“ jetzt „Dienstzeiten aus DP2 – wie oben“ (KC-CLUB-DP2-EIN-STAND).
- Test `tests/dienste-alle.test.mjs` (CI).

## 3.49.0 – 2026-11-27 – 📅 Termin-Vorschlag mit rotem ✕ · 🧑‍🍳 Aushilfen einzeln freischalten · 🗓️ nur noch ein Dienstplan (DP2) (KC-CLUB-NT-AUS, KC-CLUB-ZUGANG-EINZELN, KC-CLUB-DP2-EIN-STAND) · Server 3.49.0
Wunsch Hansi 27.11.2026: „Wenn in Nachrichten ein Termin genannt wird, zeigst du ihn als Übernahme-Vorschlag. Daneben in die Zeile ein kleines rotes Kreuz, um in dem Moment die Funktion auszuschalten.“
- Neben „📅 … – eintragen“ an der Nachricht ein rotes ✕: schaltet die Termin-Vorschläge sofort aus (alle verschwinden, Hinweis, wie man sie wieder einschaltet).
- ⚙️ → ✨ Kluge Helfer: neuer Schalter „📅 Termin-Vorschlag an Nachrichten“ (Vorgabe an, je Gerät). Von Hand geht es weiter: Nachricht antippen → „📅 Als Termin übernehmen“.
- Hilfe ergänzt, Test `tests/nt-aus.test.mjs` (CI).
- 🧑‍🍳 **Aushilfen/Gäste einzeln freischalten** (Wunsch Hansi 27.11.2026 „für Aushilfen einige bestimmte Funktionen freischalten bzw. sperren“): Admin-Zentrale → Mitglieder → 🎖️ Ämter und Rechte, bei Aushilfe/Gast „Einzeln für diese Person“. ➕ zusätzlich erlauben: 🚗 Fahrten & Abrechnung, 💶 Erstattung, 🚙 Mitfahrt, ⬆️ Fotos hochladen, 📖 Rezeptbuch, 📰 Club-Küche, 🗳️ Vorschläge & Abstimmungen, 📄 Protokolle lesen, 📇 Kontaktdaten. ➖ wegnehmen: 🎲 Spiele, 🎄 Tippspiel & Advent, 📷 Fotoalbum, 🔁 Diensttausch. Gespeichert in `kc_club_person_einstellung` „zugang_extra“ (keine Migration), Server prüft (`ZUGANG_EXTRA`, `zugangPruefen`), neue Aktion `zugang_extra_laden` (nur Admin). Test `tests/zugang-einzeln.test.mjs` (CI).
- 🗓️ **Nur noch ein Dienstplan** (Hansi 27.11.2026: „Auf jeden Fall dürfen nicht zwei verschiedene Stände existieren“): Druckansicht (`dp_plaene`), Morgengruß und „Dein Dienstplan hat sich geändert“ nehmen die Dienstzeiten aus dem in DP2 veröffentlichten Plan (`kc_dp_plan_published` mit bestätigten Tauschen – wie „Mein Dienst“); der freigegebene Club-Stand liefert nur noch Tage, Bedarf, Wünsche und Bereitschaft. Neue DP2-Stände erkennt der Zeitplaner (`dp2AenderungLauf`, nach 5 Min. Ruhe, gemerkt in `kc_club_konfig` „dp2_gesehen“): Betroffene bekommen ihre neuen Zeiten, die Admins einen Hinweis „🗓️ Neuer Dienstplan aus DP2“. Die Freigabe in der Club-App verschickt keine Dienständerungen mehr. Erster Lauf vergleicht mit dem bisher freigegebenen Stand (1 Person, 1 Tag weicht ab → bekommt einmal die richtige Zeit). Test `tests/dp2-ein-stand.test.mjs` (CI).
