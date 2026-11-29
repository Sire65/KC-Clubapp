# Konzept: Geplante Termine vollständig ändern (Zeit, Datum, Ort, Anlass, Text)

Stand 29.11.2026 · Kennzeichen **KC-CLUB-TA-AENDERN-ALLES** · baut auf **KC-CLUB-TA-AENDERN** (12.11.2026, Anlass/Ort/Notiz) auf · Status: **gebaut in 3.64.0** (Antworten Hansi 29.11.: F1 Zusagen bleiben stehen · F2 Anfragender und Admin · F3 mit Adresse und Karten-Link · F4 alle Terminarten)

Wunsch Hansi (29.11.2026): „In Club App steht für Montag ein Termin mit Klaus und Dieter. Der ist verlegt auf 9.30 und bei Dieter. Baue auch ein, dass ich
geplante Termine auch von Uhrzeit und Ort verändern kann. Nicht neu erstellen, sondern alles ändern. Zeit, Datum, Anlass, Ort, Text usw. Mach mal Konzept.“

Sofort erledigt (29.11.2026, von Hand in der Datenbank): Terminanfrage „Besprechung“ Mo. 30.11. von **10:00 → 9:30**, Ort **„bei Dieter“**.
Erinnerungen wurden zurückgesetzt und laufen zur neuen Zeit. Recovery-Punkt mit alter Zeit und altem Ort: `kc_club_protokoll` Aktion `terminanfrage_zeit_ort_geaendert` (id 48833).
Klaus und Dieter haben **keine** Nachricht von der App bekommen. Klaus' „Ja“ bleibt stehen.

## 1. Idee in einem Satz

In der eigenen Terminanfrage auf **„✏️ Ändern“** tippen → **alles** lässt sich ändern: Datum, Von, Bis, Anlass, Ort, Notiz/Punkte, Antwortfrist und Erinnerung. Die App zeigt vorher
**„Das ändert sich: 🕐 10:00 → 9:30 · 📍 – → bei Dieter“**, und die Angefragten bekommen auf Wunsch **eine** Nachricht. Kein Absagen und Neu-Anfragen mehr.

## 2. Heute (3.63.0)

| Was | Ändern möglich? |
|---|---|
| Anlass, Ort, Notiz | ✅ `terminanfrage_aendern` (seit 12.11.) |
| Datum / Uhrzeit | ❌ „Für eine andere Zeit bitte absagen und neu anfragen“ – nur auf Umweg über einen Gegenvorschlag eines Mitglieds |
| Ende, Antwortfrist, Erinnerung, Gegenvorschlag erlaubt | ❌ |
| Club-Treffen (`treffen_speichern`) | ✅ schon heute komplett änderbar – bleibt wie es ist |

## 3. Was gebaut wird (kein neuer Kern – die bestehende Aktion `terminanfrage_aendern` wird erweitert, AGENTS Regel 3)

### 3.1 Server (`supabase/functions/kc-club/index.ts`, `case "terminanfrage_aendern"`)
- Nimmt zusätzlich `beginn`, `ende`, `frist`, `erinnerung_min` und `gegenvorschlag` an. Fehlt ein Feld, bleibt es, wie es ist. Alte Apps schicken diese Felder nicht und funktionieren weiter.
- Prüft dasselbe wie beim Anfragen: Beginn nicht in der Vergangenheit, Ende nach Beginn, Frist nicht vorbei und nicht nach dem Beginn.
- **Bei geänderter Zeit** (wie heute beim angenommenen Gegenvorschlag, `terminanfrage_vorschlag_entscheiden`):
  - Erinnerungen laufen neu: `erinnerung_gesendet_am`, `kurz_erinnert_am`, `kc_club_erinnerungen.gesendet_am` = leer.
  - Offene Gegenvorschläge und „🕐 andere Zeit“ der Angefragten passen nicht mehr. Sie werden geleert und bleiben als Hinweis „hatte … vorgeschlagen“ (`vorschlag_alt`, KC-CLUB-ANFRAGE-VORSCHLAG-BLEIBT).
  - Antworten: siehe Frage F1.
- **Bei geändertem Ort/Anlass/Notiz** bleiben die Antworten stehen (wie heute).
- Neue Spalte `zeit_vorher` (jsonb, freiwillig): die letzte alte Zeit und der letzte alte Ort, damit die Karte „🔁 verlegt (vorher 10:00)“ zeigen kann.
  Fehlt die Spalte noch, speichert der Server ohne sie (Muster `empfaengerMitZeit`).
- Protokoll `terminanfrage_geaendert` mit alt → neu nur für **Zeit und Ort**. Anlass und Notiz kommen nicht hinein, nur „geändert ja/nein“.

### 3.2 Nachricht an die Angefragten (ein Push + E-Mail, Häkchen „📨 Bescheid geben“, Standard an)
Je nachdem, was sich geändert hat:
- Zeit: **„📅 Termin verlegt: Besprechung“** – „jetzt Mo., 30.11., 9:30 Uhr (statt 10:00) · 📍 bei Dieter“ + „Passt es dir noch? Bitte kurz antworten.“
- nur Ort: **„📍 Neuer Ort: Besprechung“** – „Mo., 30.11., 9:30 Uhr · jetzt bei Dieter (statt –)“
- nur Punkte/Text: wie heute „✏️ … hat die Terminanfrage ergänzt“ mit den neuen Zeilen.
- Wer „Nein“ gesagt hat, bekommt bei einer **Zeitänderung** auch Bescheid, denn die neue Zeit passt vielleicht. Bei Ort/Text bekommt er keine Nachricht (wie heute).
- Optional ein kurzer Hinweis (bis 300 Zeichen), z. B. „Dieter hat uns eingeladen“.

### 3.3 App (`app.js`, `taAendern`)
Das Blatt „✏️ Termin ändern“ bekommt die Felder in dieser Reihenfolge:
1. **Tag** (Datumsfeld) · **Von** · **Bis** (freiwillig) – vorbelegt, immer deutsche Zeit (`taZeitpunkt`, wie beim Gegenvorschlag)
2. **Anlass**
3. **Ort** mit Auswahl statt Freitext (AGENTS Regel 13): Knöpfe **„🏠 bei mir“ · „🏠 bei Dieter“ · „🏠 bei Klaus“** (je ein Knopf pro angefragter Person) · zuletzt benutzte Orte · „✏️ anderer Ort …“
4. **Notiz / Punkte**
5. aufklappbar „Mehr“: Antwortfrist, „Gegenvorschlag erlauben“ (gebaut ohne Erinnerungs-Feld: jede Person stellt ihre Erinnerung selbst ein, KC-CLUB-ERINNERUNG-WAHL; der Server nimmt `erinnerung_min` trotzdem an)
6. Zusammenfassung **„Das ändert sich: …“** (nur geänderte Felder, rot alt → grün neu), dann Häkchen „📨 Bescheid geben“ + Hinweisfeld
7. **💾 Speichern**

Die Karte der Terminanfrage zeigt danach „🔁 verlegt am 29.11. (vorher 10:00)“ bzw. „📍 Ort geändert“. Bei den Angefragten wird die Karte bis zur nächsten Antwort hervorgehoben.

### 3.4 Was bleibt
- Termine zu einer **Partie** (`spiel_id`) bleiben gesperrt (wie heute).
- Vergangene und abgesagte Termine lassen sich nicht ändern.
- **Kalender-Abo**: Die Termine kommen aus der Datenbank, also stimmt die neue Zeit nach dem nächsten Abruf von selbst. Prüfen, dass `LAST-MODIFIED`/`SEQUENCE` aus `geaendert_am` mitzählen,
  damit Google/Apple den Eintrag verschieben und nicht doppelt anlegen.

## 4. Feature-ID, Tests, Definition of Done (AGENTS Regel 7)
- Feature-ID **KC-CLUB-TA-AENDERN-ALLES**; Version **App + Server** im nächsten Bündel (12:00 oder 23:50 Uhr), Eintrag in `CHANGELOG.md`.
- Migration (nur falls `zeit_vorher` kommt): `add column if not exists`, kein neues Recht nötig (bestehende Tabelle). Rückweg: `drop column`.
- Test `tests/terminanfrage-aendern-alles.test.mjs`: Zeit ändern setzt Erinnerungen/„andere Zeit“/Gegenvorschläge zurück · nur Ort ändern lässt Antworten stehen ·
  Vergangenheit/Ende vor Beginn/Partie/fremde Anfrage → Fehler · alte App ohne Zeitfelder → Verhalten wie bisher · Protokoll ohne Notiz-Inhalt.
- Klick-Rundgang (`tests/rundgang.browser.mjs`) um „Termin ändern“ ergänzen.
- Fertig, wenn: Hansi verlegt eine Test-Anfrage von 10:00 auf 9:30 und ändert den Ort → Angefragte bekommen genau eine Nachricht, Karte zeigt „verlegt“,
  Erinnerung kommt zur neuen Zeit, Kalender-Abo zeigt 9:30.

## 5. Fragen an Hansi
- **F1 – Antworten bei neuer Zeit:** (a) **alle neu fragen** (wie beim Gegenvorschlag; sicher, aber Klaus muss wieder antworten) ·
  (b) **Zusagen bleiben, mit Hinweis „Zeit geändert – passt es noch?“** und Knopf „👍 passt weiter“ · (c) **Auswahl beim Speichern**: „Zusagen behalten“ / „Alle neu fragen“.
  *Vorschlag: (c) mit Standard „Zusagen behalten“, wenn es derselbe Tag ist und es höchstens 2 Std. früher oder später wird, sonst Standard „neu fragen“.*
- **F2 – Wer darf ändern?** Nur wer angefragt hat (wie heute), oder auch der Admin (wie beim „Herausnehmen“, damit nicht immer die KI ran muss)?
- **F3 – Ort-Knöpfe:** Reicht „bei <Vorname>“, oder soll eine Adresse mit in die Nachricht (mit Karten-Link)? Das ginge nur, wenn das Mitglied sie freigegeben hat (vorher prüfen, ob das Profil eine Adresse hat).
- **F4 – Andere Terminarten:** Privattermine und Terminumfragen auch so bearbeitbar machen, oder erst einmal nur Terminanfragen?
