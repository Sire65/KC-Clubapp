# 🪧 Schilder-Druckerei (KC-CLUB-SCHILDER, ab 2.150.0)

Wunsch Hansi (09.10.2026): Hinweisschilder, Preislisten, Öffnungszeiten usw. schnell in der Club-App erstellen – auch vor Ort
am Stand (ohne Drucker): Schild an ein oder mehrere Mitglieder senden, die drucken zuhause. Fertige Schilder ablegen und
nächstes Jahr wieder benutzen.

## Wer / Wo
- **Nur Clubleitung** (Vorstand/Admin) – App (`schDarf`) und Server (`nurLeitung`).
- Büro-Regal **🪧 Schilder-Druckerei** und Büro → ✒️ Schreiben → **🪧 Schild drucken**.

## Ablauf (wie eine kleine Druckerei)
1. **Anlass** wählen (Weihnachtsmarkt, Feste & Feiern, Kochabend & Kurs, Vereinsheim, Allgemein) → passende **Vorlagen** mit Vorschaubild.
2. **Text**: Überschrift, Text (Enter = neue Zeile), Preisliste (Artikel/Preis, „3,5“ → „3,50 €“). F/K/U = fett, kursiv, unterstrichen.
3. **Format & Symbol**: Hoch-/Querformat und Symbol. Schrift, Farbe und Rahmen sind seit 3.75.0 fest (Club-CD, siehe unten).
4. **🖨️ Drucken** (zentraler Druck) oder **📤 Senden & Ablegen** – derselbe Weg wie „📥 Einlesen“: Büro-Ordner, Nachricht (auch an mehrere), E-Mail.
5. **💾 Speichern** → „Gespeicherte Schilder“ je Anlass; öffnen, ändern, wieder drucken. Löschen ist weich (`entfernt_am`).

## Technik
- Zeichnen per Canvas (`schZeichnen`) – Vorschau und Druck/PDF mit derselben Funktion. Schriftgröße passt sich automatisch an.
- PDF baut die App selbst (`schPdf`: eine A4-Seite, Bild 200 dpi als JPEG) – keine Bibliothek, kein Dienst, kostenlos.
- CD: unten auf jedem Schild Kochmütze im weinroten Kreis + „Köcheclub Werne“ (aus `KC_CD`), Spruch in Vorlagen aus `KC_CD.zeile`.
- Erweiterbar über Listen: `SCH_ANLAESSE`, `SCH_VORLAGEN`, `SCH_SCHRIFTEN`, `SCH_FARBEN`, `SCH_RAHMEN`, `SCH_SYMBOLE`.
- Preise in Vorlagen bleiben leer („… €“) – nichts wird erfunden.
- DB: `kc_club_schilder` (Migration `20261009_kc_club_v2150_schilder.sql`, Weg B), RLS an, Zugriff nur über den Server.
- Server: `schild_liste`, `schild_speichern` (Daten geprüft: `schildDaten`), `schild_loeschen`. Protokoll nur Aktion + Kennung.
- Tests: `tests/app-vertrag.test.mjs` Abschnitt 2.150.0.

## Club-CD, Jugendschutz, Standschild (KC-CLUB-SCHILDER-CD, ab 2.766.0)
- Rahmen **Club-CD**: beige Fläche, weinroter Rahmen + Goldlinie, weinrotes Fußband (Kochmütze, „Köcheclub Werne“, Fußzeile in Gold). Farben aus `KC_CD` (weinrot, beige, gold).
- Felder **Fußzeile** (`fuss`, 40 Zeichen, z. B. „Weihnachtsmarkt 2026“) und **Kleingedrucktes** (`klein`, 1200 Zeichen, z. B. Gesetzestext).
- WM-Vorlagen: `wm_bar`, `wm_stufe`, `wm_kein_durchgang`, `wm_besteck`, `wm_jugendschutz` (Wortlaut § 9 JuSchG in `SCH_JUSCHG9` mit Stand – bei Gesetzesänderung dort anpassen), `wm_standschild` (Pflichtangaben laut Vertrag Werne Marketing, Platzhalter).
- Symbole selbst gezeichnet: `nurbar`, `stufe`, `keindurchgang`, `besteck`, `jugendschutz`.

## Alle Schilder im Club-CD (KC-CLUB-SCHILDER-ALLE-CD, ab 3.75.0)
- Wunsch Hansi 30.11.2026: „alle im Corporate Design vom Köcheclub mit Logo, Überschrift, Farbe“.
- **Jede Vorlage** nutzt `...SCH_CD` (`farbe: "weinrot", rahmen: "cd", schrift: "club"`) – der Vertragstest bricht ab, wenn eine Vorlage davon abweicht.
- Fußzeile steht nicht in den Vorlagen, sondern kommt aus dem Anlass: `schFussFuer` → „Weihnachtsmarkt <Jahr>“ bzw. `KC_CD.zeile`. Im Editor änderbar.
- Editor ohne Wahl von Schrift/Farbe/Rahmen; `SCH_LEER` startet im Club-CD; gespeicherte Schilder werden beim Öffnen und im Druckpaket auf `SCH_CD` gesetzt.
- `SCH_SCHRIFTEN`, `SCH_FARBEN`, `SCH_RAHMEN` bleiben fürs Zeichnen bestehen (Rückweg).
- Eine „Nur Barzahlung“: `wm_bar` für alle Anlässe (Kennung bleibt wegen Druckpaketen), `bar` entfällt.
- Offen: Emoji-Symbole (Rauchen, Heiß, Info, WC, Pfand, Uhr) selbst zeichnen.

## 🖨️ Druckpaket (KC-CLUB-SCHILDER-DRUCKPAKET, ab 2.766.0)
- Schilder-Druckerei → „＋ Druckpaket zusammenstellen“: gespeicherte Schilder, Vorlagen, PDFs/Bilder aus dem Archiv antippen → Liste mit Haken und Anzahl.
- Speichern in `kc_club_schilder` mit `daten = { vorlage: "druckpaket", paket: [{ typ: "schild"|"vorlage"|"archiv", ref, titel, n, an }] }` (Server prüft in `schildDaten`).
- Drucken: `schPaketBilder` (Schild → Canvas 200 dpi, PDF → pdf.js je Seite, Bild), Querformat gedreht (`schHochkant`), alles als `dseite` über den zentralen Druck (`DRUCKARTEN.druckpaket`).
