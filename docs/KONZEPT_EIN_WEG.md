# Ein Weg für Stunden, Kilometer und Auslagen (KC-CLUB-EIN-WEG)

Stand 14.12.2026 · Status: **Stufe 1–3 gebaut auf dem Arbeitszweig, nicht eingespielt.** Freigabe „abrechnung“ steht auf „nur Admin (Test)“.

Wunsch Hansi 14.12.2026: Sondereinsätze vor dem Weihnachtsmarkt (Stunden, teils Kilometer) schneller nacheinander eingeben; Budendienst-Stunden aus
Dienstplan bzw. Ist-Buchungen der Kasse, hinterlegte Kilometer sofort berücksichtigen; alles zusammenhängend an einer Stelle.
Entscheidungen Hansi (14.12.): alte Kacheln weg, **eine** neue Kachel · nur noch ein Weg · vorbelegen, nur bestätigen oder berichtigen ·
**komplette Auszahlung erst am Ende, auch Auslagen** · Auslagen mit Quittung/Kassenbon bleiben möglich · **Planer bestätigt** Sonderstunden ·
**für andere eintragen bleibt** · Aufbau Schritt für Schritt, sauber ausgerichtet, Schritte ausgegraut, solange der Schritt davor fehlt.

**Nachgezogen 18.12.2026:** Arbeitszweig mit `main` (Stand 4.85.0) zusammengeführt, Überschneidungen in `app.js`, `sw.js`, `teile/hilfe.js` aufgelöst,
alle 348 Prüfungen aus `tests.yml` grün. **Eingespielt als 4.86.0 am 18.12.2026** (Hansi: „sofort einspielen“), nur Admin-Test. Freigabe bleibt „nur Admin (Test)“ (Vorgabe im Programm:
ohne Eintrag „alle“ sieht nur der Admin die Kachel) – Wunsch Hansi 18.12.: „alles vorbereiten, aber nur Admin freischalten“.
Noch offen vor „für alle“: die seit 4.66.0 neuen Twinkey-Antworten zum alten Weg – `antrag-direkt` und `mail-ging-nicht` verschwinden schon mit,
`km-zum-dienst` noch nicht (der Test `tests/hilfe-4660.test.mjs` legt dessen Bedingung fest; beides zusammen anpassen).

## Die Seite: Meins → 🧾 Stunden, km & Auslagen (`teile/einweg.js`, `awStart`)

| Schritt | Inhalt | Vorbelegt aus | Schreibt über |
|---|---|---|---|
| 1 Meine Fahrt | Fahrrad/zu Fuß oder Auto mit km hin und zurück | Fahrtprofil | `fahrtprofil` |
| 2 Budendienst | Dienste mit Zeit, Stunden, km, Stand; offene Dienste „✓ Stimmt“ / „✏️ Berichtigen“ | geprüfter Kontoauszug (DP2), Stechuhr (vorläufig), Ist-Rückfrage | `ist_antworten` |
| 3 Sondereinsätze | vorgesehene Einsätze als fertige Zeile; Schnelleingabe „Speichern & nächster“; „Wer war noch dabei?“ | Sondereinsätze des Planers | `stunden_melden` |
| 4 Auslagen mit Bon | Einkauf, Parken, Kraftstoff, Kaution, Sonstiges; Bon als Foto/PDF | – | `anlage_hochladen`, Entwurf `erstattung_entwurf` |
| 5 Abrechnung am Ende | Fahrten (km je Tag änderbar/abwählbar) + Auslagen − Vorschuss = eine Auszahlung | Vorschlag des Servers | `fahrt_sammel_einreichen` (neu: `auslagen`, `vorschuss`) |

Sperren: 2–5 erst nach Schritt 1; Schritt 5 erst nach dem letzten Veranstaltungstag und wenn in Schritt 2 nichts mehr offen ist.
Lesen in einer Abfrage: `abrechnung_laden`. Kein neues Datenmodell, keine Migration.

## Freigabe und alte Kacheln

- „nur Admin (Test)“: der Admin sieht die neue Kachel **neben** den alten (zum Vergleichen).
- „für alle“: die Kacheln Erstattung, Mein Stundenkonto, Fahrten & Abrechnung verschwinden bei allen. Stundenkonto/Kontoauszug, Parkausweis und die
  Werkzeuge der Clubleitung bleiben über Knöpfe unten in der neuen Seite erreichbar.

## Stufe 4 – gebaut (14.12.2026, noch nicht eingespielt)

Alles hängt an der Freigabe „abrechnung“. Steht sie auf „nur Admin (Test)“, bleibt der alte Weg für alle unverändert. Erst mit „für alle“ gilt
(`einWegFuerAlle()` – nur für Mitglieder; Aushilfe/Gast behalten ihr Paket):

| Alter Weg | führt jetzt |
|---|---|
| 💶 Erstattung (Kachel, Schnellwege, `#erstattung`) | auf die neue Seite, Schritt 4. Clubleitung landet weiter auf der Erstattungsseite (ohne Eingabe-Formular, mit ihren Werkzeugen). |
| 🚗 Fahrten & Abrechnung, `#fahrten` | neue Seite, Schritt 5. Die alte Seite zeigt nur noch den 🅿️ Parkausweis. |
| Twinkey „Sonderstunden melden“ | Knopf bleibt sichtbar, der Tipp führt auf Schritt 3 (`dwEinWeg`; `dp2/` unverändert). In Vertretung bleibt Twinkey wie bisher. |
| „Danke für deinen Einsatz“ (`sonderstundenDirekt`) | Schritt 3, Einsatz und Tag vorbelegt. |
| km-Frage nach der Dienstbestätigung, km-Karte auf der Startseite | entfallen – die km sind je Diensttag vorbelegt. |
| Erinnerung „Abrechnung ist bereit“ | Text und Link (`#abrechnung`) zeigen auf die neue Seite; erinnert wird auch, wer nur Auslagen gesammelt hat. |

Neu auf der Seite:

- **📍 Meine Strecken** (Schritt 1): km hin und zurück je Ziel (Name des Sondereinsatzes), Einstellung `fahrt_strecken` (nur Ziel-Name und km, höchstens 30).
  In Schritt 5 sind diese km vorbelegt; wer dort die km eines Sondereinsatzes ändert, bekommt die Strecke von selbst gemerkt.
- **Nur für andere eintragen** (Schritt 3): „Ich selbst war nicht dabei“.
- **Nachtrag** (Schritt 4): nach der eingereichten Abrechnung noch aufgetauchte Bons sammeln und als kleinen Antrag einreichen (`erstattung_senden`).
- **📋 Meine Anträge** (unten): frühere Anträge mit PDF – die alte Seite ohne Formular.
- **Kassenwart** (🅿️ Fahrten & Parken → „🧾 Gesammelt“, Aktion `abrechnung_auslagen_stand`): was die Mitglieder schon gesammelt haben – Tag, Art, Wofür, Betrag,
  Beleg-Stand. Keine Bon-Bilder, nur Positionen aus der neuen Seite (Merker `gesammelt`), nie alte private Entwürfe. Der Blick wird protokolliert.
  Die Sammel-Freigabe zeigt je Abrechnung jetzt auch Anzahl und Summe der Auslagen.
- **Doppelt-Sperre** (`fsDoppeltPruefen`): eine Einzel-Fahrt für einen Tag, der schon in der Sammel-Abrechnung steht, wird abgelehnt – erst ab „für alle“.
- **Hilfe**: Eintrag „Stunden, km & Auslagen – alles an einer Stelle“ und Twinkey-Antwort; Einträge zum alten Weg verschwinden ab „für alle“.

## Bewusst so gelassen

1. **Heimarbeit-Karte** im Stundenkonto bleibt (eintragen, ändern, zurückziehen für die eingeteilte Person). Sie schreibt in dieselbe Tabelle; die Einträge
   stehen auch in Schritt 3. Das Stundenkonto ist über den Knopf unten auf der neuen Seite erreichbar.
2. **Erklär-Video „Erstattung“ und das Merkblatt** zeigen noch den alten Weg – neu aufnehmen bzw. neu schreiben, wenn der neue Weg für alle gilt.
3. **Aushilfe/Gast** mit einzeln freigeschalteter Erstattung/Fahrten behalten die alten Kacheln.
4. **Hilfe-Eintrag** trägt `seit: "4.57.0"` – beim Einspielen an die echte Versionsnummer angleichen.
5. Version, CHANGELOG und Einspielen: erst auf Hansis Wort, zum Termin. Vorher im Test (Freigabe „nur Admin“) einmal mit echten Daten durchgehen.

Tests: `tests/ein-weg.test.mjs`.
