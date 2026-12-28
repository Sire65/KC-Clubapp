# Konzept: Fahrtkosten automatisch einreichen (KC-CLUB-FAHRT-AUTO)

Stand 28.12.2026 · App 4.194.0 · Server 4.114.0 · baut auf KICC-F-114 (Fahrtprofil + Sammel-Abrechnung) auf.

## Entscheidungen (Hansi, 28.12.2026)
- Fahrtkosten werden **automatisch eingereicht**, das Mitglied kann **widersprechen** (bisher: nichts ohne „Ja“).
- Frist: **14 Tage** nach dem letzten veröffentlichten Tag der Veranstaltung.
- Wer **Auslagen gesammelt** hat, wird nur erinnert und reicht selbst ein.
- Gilt **ab der nächsten Veranstaltung**; der Weihnachtsmarkt 2026 bleibt unverändert (`FS.autoAb = 2026-12-29`).

## Ablauf
1. Tag nach der Veranstaltung: Ankündigung per Meldung (Datum der Einreichung, Hinweis „mehr abrechnen? vorher selbst einreichen“, Widerspruch).
2. Bis zum Stichtag: Mitglied kann selbst einreichen (dann ist die Automatik erledigt) oder widersprechen (auch zurücknehmen).
3. Ab Tag 15 (9–20 Uhr, Wartung alle 15 Min.): Server reicht den Vorschlag ein – `fsSammelVorbereiten` → `erstattungEinreichen` (derselbe Weg wie von Hand).
4. Mitglied bekommt „Deine Fahrtkosten sind eingereicht“; der Kassenwart gibt wie bisher alle auf einmal frei.

## Wann nichts automatisch geht
Widerspruch · Fahrtprofil „keine Fahrtkosten“ · gesammelte Auslagen · ungeprüfte Tage · schon eingereicht · Mitglied nicht mehr aktiv · mehr als 60 Tage nach der Veranstaltung.

## Daten
Keine neue Tabelle. Widerspruch und letzter Versuch je Veranstaltung in `kc_club_person_einstellung`, Schlüssel `fahrt_auto`:
`{ "<event>": { "widerspruch": true|false, "am": "…", "versucht": "JJJJ-MM-TT" } }`. Protokoll: `fahrt_auto_widerspruch`, `fahrt_auto_eingereicht`.

## Definition of Done
Tests grün (`tests/fahrt-auto.test.mjs`), Widerspruch in beiden Seiten sichtbar, Weihnachtsmarkt 2026 unberührt, Rückweg dokumentiert.

## Nachtrag 28.12.2026: km aus den Stammdaten (KC-CLUB-FAHRT-STAMM, App 4.195.0 · Server 4.115.0)
Hat die Clubleitung in der Mitgliedskarte die echte Strecke zum Markt eingetragen (ein Weg), rechnet die Abrechnung für den Dienst am Stand mit dieser Zahl × 2;
die eigene Angabe im Fahrtprofil zählt dann nicht (Feld gesperrt, je Tag höchstens diese km). Ohne Eintrag gilt die eigene Angabe, gekennzeichnet als
„selbst angegeben“. Sondereinsätze mit anderem Ziel bleiben frei.
