# Ein Weg für Stunden, Kilometer und Auslagen (KC-CLUB-EIN-WEG)

Stand 14.12.2026 · Status: **Stufe 1–3 gebaut auf dem Arbeitszweig, nicht eingespielt.** Freigabe „abrechnung“ steht auf „nur Admin (Test)“.

Wunsch Hansi 14.12.2026: Sondereinsätze vor dem Weihnachtsmarkt (Stunden, teils Kilometer) schneller nacheinander eingeben; Budendienst-Stunden aus
Dienstplan bzw. Ist-Buchungen der Kasse, hinterlegte Kilometer sofort berücksichtigen; alles zusammenhängend an einer Stelle.
Entscheidungen Hansi (14.12.): alte Kacheln weg, **eine** neue Kachel · nur noch ein Weg · vorbelegen, nur bestätigen oder berichtigen ·
**komplette Auszahlung erst am Ende, auch Auslagen** · Auslagen mit Quittung/Kassenbon bleiben möglich · **Planer bestätigt** Sonderstunden ·
**für andere eintragen bleibt** · Aufbau Schritt für Schritt, sauber ausgerichtet, Schritte ausgegraut, solange der Schritt davor fehlt.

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

## Noch offen (Stufe 4, vor „für alle“)

1. Alte Nebenwege umleiten: Twinkey „Sonderstunden melden“, Heimarbeit-Karte, km-Frage nach der Ist-Zeit, Startkarten, Schnellwege und Hash-Adressen
   (`#erstattung`, `#fahrten`, `#stundenkonto`), Push-Texte („Meins → Fahrten & Abrechnung“).
2. Hilfetexte, Erklär-Videos, Merkblatt „Erstattung von Stunden und Kilometern“.
3. Kassenwart sieht gesammelte Auslagen erst mit der Abrechnung (sie liegen bis dahin im Entwurf des Mitglieds). Laufende Einsicht wäre ein eigener Schritt.
4. „Meine Strecken“ (km je Ziel merken): bisher ein km-Wert je Person, je Tag in Schritt 5 änderbar.
5. Nach dem Einreichen sind weitere Auslagen derselben Veranstaltung nur über den Kassenwart möglich (eine Abrechnung je Veranstaltung).
6. Sammel-Freigabe für den Kassenwart: vorhandene Ansicht „🚗 Sammel-Freigabe“ zeigt bisher nur Fahrten – Auslagen dort mit anzeigen.
7. Einzelfahrt nach eingereichter Abrechnung (Doppelzählung) serverseitig sperren, sobald der alte Einzelweg entfällt.
8. Version, CHANGELOG und Einspielen: erst auf Hansis Wort, zum Termin.

Tests: `tests/ein-weg.test.mjs`.
