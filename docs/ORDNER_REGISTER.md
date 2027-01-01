# Ordner & Register – Konzept (KC-CLUB-ORDNER-KENNUNG, KC-CLUB-REGISTER-UMBENENNEN)

Stand 03.11.2026 · Konzeptprüfung auf Wunsch Hansi („prüfen“ → „umbauen“) · App/Server 2.824.0 · Register einheitlich: 2.834.0

## Bausteine

| Baustein | Wo | Was |
|---|---|---|
| Ordner | `kc_club_archiv_ordner` | Vereinsordner (`besitzer` leer) oder persönlicher Ordner (einer je Mitglied, für alle Jahre) |
| Register | Spalte `register text[]` am Ordner | Reiter im Ordner; „Jahr › Unterregister“ geht weiter in selbst angelegten Ordnern |
| Dokument | `kc_club_archiv_dokumente` | liegt in einem Ordner und einem Register (Name) |
| Freigabe | `kc_club_archiv_freigaben` | persönlicher Ordner, optional nur ein Register oder ein Dokument |
| Eingangskorb | Dokument mit `status = 'pruefung'` im persönlichen Ordner | Mitglied legt ab oder löscht |
| Ablagekorb, Aktentasche | eigene Tabellen | verteilen in Eingangskörbe (`archiv_eingang_verteilen`) |

## Feste Ordner (Registry `FESTE_ORDNER` im Club-Server)

Seit Etappe 2 (KC-CLUB-ORDNER-EINFACH, Entscheidung Hansi 01.01.2027) gibt es je Thema **einen** Club-Ordner für alle Jahre. Der Ordner sagt, worum es
geht, das Register, was für ein Papier es ist, das Jahr steht am Dokument. App und Server finden die Ordner nur über die **Kennung** (Spalte `kennung`,
höchstens ein lebender Ordner je Kennung), die Beschriftung darf sich ändern.

| Kennung | Ordner | Wer sieht ihn | Früher |
|---|---|---|---|
| `weihnachtsmarkt` | 🎄 Weihnachtsmarkt | Clubleitung | Weihnachtsmarkt, Dienstpläne, alle Preislisten |
| `fahrten` | 🚌 Feste & Fahrten | Clubleitung | Veranstaltungen & Fahrten |
| `besprechungen` | 🤝 Sitzungen | Clubleitung | Besprechungen |
| `vertraege` | 📜 Verträge & Finanzen | Clubleitung | Verträge |
| `personal` | 👥 Mitglieder | Clubleitung | Personal, Admin |
| `anleitungen` | 📚 Anleitungen & Vorlagen | Clubleitung | Anleitungen, Schilder |
| `chronik` | 📖 Chronik & Presse | alle, einreichen mit Prüfung | Clubchronik, Zeitungsartikel |
| `protokolle` | 🏛️ Protokolle | alle | Protokolle (entsteht beim Jahresabschluss) |

- **Jahr:** Spalte `jahr` am Dokument; leer = Jahr aus dem Datum, sonst Tag der Ablage (`arDokJahr`). Gesetzt, wenn beides auseinanderliegt, z. B. ein
  Vertrag vom Dezember für den Markt im nächsten Jahr. Im Ordner wählt man oben das Jahr.
- **Leere Register** stehen hinter „＋ leere Register zeigen“.
- „Finanzen“ und „Aufwandsentschädigungen“ im Weihnachtsmarkt werden nur angezeigt; ihr Jahr ist das gewählte, sonst der letzte Markt (`arLetzterMarkt`).
- `archiv_liste` liefert die Registry als `feste` und je Ordner `kennung`, `dauerhaft`, `sym`. Aufgelöste Kennungen zeigen auf ihren neuen Ordner (`FRUEHERE_ORDNER`).
- **Zusammengelegt werden nur Ordner, die dieselben Leute sehen.** Die Migration bricht sonst ab.
- **Neuer fester Ordner oder neues Register:** Eintrag in `FESTE_ORDNER` und `AR_FEST_TITEL` (App, Rückfall) + Migration. `tests/ordner-zusammen.test.mjs`
  prüft, dass Server, App und Migration gleich sind und jeder Schreiber sein Register findet.
- **Einspielen:** `20270103_kc_club_archiv_jahr.sql` (neue Spalte) → Club-Server und App → `20270104_kc_club_ordner_zusammen.sql` (Umzug, sichert in
  `kc_club_archiv_umzug`, prüft Anzahl, Prüfsumme und Sichtbarkeit, löscht nichts). Rückweg: `supabase/rueckweg/`.
  Probe lokal: `tools/db-test/ordner-zusammen-lokal.sql`.

## Register

- **Umbenennen** (`archiv_ordner_speichern` mit `umbenennen: [{ alt, neu }]`): Dokumente und Freigaben ziehen mit. Nur gültige Paare
  (alt war da, neu ist da, alt ist weg, keine Doppelten) – der Server prüft selbst.
- **Entfernen:** Dokumente wandern ins erste Register (wie bisher), die App fragt vorher.
- **Ablegen in ein Register, das es nicht mehr gibt:** der Server nimmt das erste Register und meldet `registerErsetzt`; die App sagt es.

## Einheitliche Registernamen (KC-CLUB-REGISTER-EINHEITLICH, 2.834.0, Wunsch Hansi „alles soll gleich sein“)

- Mehrzahl, „Sonstiges“ immer als letztes Register, gleiche Namen für gleiche Sachen.
- Alte Namen → einheitlich: Allgemein → Sonstiges · Einladung → Einladungen · Protokoll, Sitzungsprotokolle → Protokolle ·
  Kassenbericht → Kassenberichte · Kassenprüfung → Kassenprüfungen. Liste: `REGISTER_EINHEITLICH` (Server), `AR_REG_EINHEITLICH` (App),
  Migration `20261103_kc_club_register_einheitlich.sql`; `tests/register-einheitlich.test.mjs` prüft, dass alle drei gleich sind.
- Der Server vereinheitlicht beim Speichern und Ablegen selbst; Dokumente ziehen mit. Persönliche Ordner erst beim Speichern durch den Besitzer.
- Neuer alter Name dazu? Eintrag in allen drei Listen + eine Migration für die vorhandenen Vereinsordner.

## Veranstaltung abschließen (KC-CLUB-WUNSCHPLAN-ABLAGE, 4.89.0)

- Büro → 📥 Eingang → „🗄️ Abschließen & ablegen …“ (`dienst_abschliessen`, nur Clubleitung): jede Dienstwunsch-Aufstellung der Veranstaltung kommt in den
  persönlichen Ordner des Mitglieds, Register „Dienste“ (`WUNSCHPLAN_REGISTER`), sofort sichtbar – keine Kopie fürs Büro, keine Nachricht.
- Abschluss je Dienstwunsch und Fassung in `kc_club_eingang_stand.ablagen` (`abschluss: true`, `rev`) – damit für die ganze Clubleitung aus dem Eingang.
  `kc_dp_wish_inbox` bleibt unverändert; eine spätere Änderung des Mitglieds liegt wieder im Eingang.
- Rückweg: `{ zurueck: true }` nimmt nur den Abschluss zurück, abgelegte Dateien bleiben.
- **Als PDF (KC-CLUB-WUNSCHPLAN-PDF, 4.90.0):** der Server legt zuerst eine Textdatei ab; die App zeichnet danach je Mitglied das A4-PDF im Club-Design
  (Druckart `wunschplan`) und `dienst_wunschplan_pdf` tauscht im selben Dokument die Datei. Nachholen: Büro → 📥 Eingang → „📄 Als PDF anlegen“.

## Persönlicher Ordner: einer für alle Jahre (KC-CLUB-ORDNER-EINFACH, Etappe 1, Entscheidung Hansi 01.01.2027)

- Je Mitglied **ein** lebender Ordner; die Spalte `jahr` bleibt nur als Anlagejahr stehen. Der Server sucht nie mehr nach dem Jahr (`persOrdnerFinden`).
- Sechs Register: **Urkunden & Schulungen · Rechnungen · Dienste · Meldungen · Fotos · Sonstiges** (`PERSOENLICH_REGISTER`). Alte Namen gehen von selbst
  darin auf (`PERSOENLICH_ALT`, „Wunschplan <Jahr>“); selbst angelegte Register bleiben unverändert. „Ausleihe“ entsteht weiter erst, wenn es gebraucht wird.
- Mehrere Jahre im Ordner: Jahres-Chips über den Dokumenten; was auf Prüfung wartet, ist immer zu sehen.
- **Einspielen: zuerst der Club-Server und die App, danach die Migration** `20270102_kc_club_ordner_einfach_privat.sql`. Der neue Server kommt mit
  altem und neuem Stand zurecht, der alte nicht mit dem neuen. Die Migration verschiebt nur, löscht nichts, sichert den Stand in
  `kc_club_archiv_umzug`, prüft Anzahl und Prüfsumme nach und bricht sonst ab. Rückweg: `supabase/rueckweg/` (gleicher Dateiname).
- Prüfen: `tests/ordner-einfach.test.mjs`; die Migration in einer leeren lokalen Datenbank mit `tools/db-test/ordner-einfach-lokal.sql`.

## Inhaltsverzeichnis (KC-CLUB-INHALTSVERZEICHNIS-NEU, Wunsch Hansi 01.01.2027)

- Eine Suche über alles, was man im Archiv sehen darf: Ordner, Register, Titel, Stichworte, Beschreibung, Dateiname, „abgelegt von“, Datum; beim Suchen
  auch Clubleben und Fotoalben. Filter Jahr und Art, Ansichten „Ordner“ / Neueste / A–Z.
- Eintrag antippen: Vorschau darunter. Geladen wird nur diese eine Datei (`dokVorschau`, derselbe Kern wie im Eingangskorb). Kein neuer Serverweg.
- Der Ausdruck nutzt dieselbe Gliederung (`ivGliedern`).
- Test im Browser: `tests/inhaltsverzeichnis.browser.mjs`.

## Büro und Archiv (KC-CLUB-ORDNER-EINFACH, Etappe 3, 4.241.0)

- **Aktenschrank** (`BU_REGAL`): die festen Ordner aus `AR_FEST_RUECKEN` (Zeichen, Farbe, Sicht; gleich mit `FESTE_ORDNER`) und das Inhaltsverzeichnis.
- **Werkzeuge** (`BU_WERKZEUGE`): je Werkzeug `teile` mit eigenem `recht`. Darf man nur ein Teil, öffnet es sich direkt. Neues Werkzeug = Eintrag dort.
- **Archiv:** Blöcke Mein Ordner · Für alle · Nur Clubleitung (nach `nur_vorstand`). Clubleben ist ein Ordner (`AR_CLUBLEBEN`), das Jahr steht am Eintrag.
- **Neuer Club-Ordner:** `arOrdnerNeu` zeigt zuerst die vorhandenen festen Ordner.
- Test: `tests/ordner-buero.test.mjs`, im Browser `tests/inhaltsverzeichnis.browser.mjs`.

## Fassungen und gleiche Dateien (KC-CLUB-FASSUNGEN, Etappe 4, 4.242.0)

- **Datenbank:** `ersetzt_durch` an der älteren Fassung zeigt auf die neuere (Kette). Im Papierkorb Liegendes wird übersprungen; wird etwas endgültig
  gelöscht, hängt ein Auslöser die Verweise weiter. Regeln in `supabase/functions/kc-club/fassungen.js`.
- **Anzeige:** im Ordner nur die aktuelle, darunter „Frühere Fassungen (n)“. Suche und Inhaltsverzeichnis-Suche finden auch frühere, mit Marke.
- **Höchstens 3** nur in `FASSUNG_REGEL.register` (Weihnachtsmarkt: Planung & Dienste, Checklisten, Preise & Werbung · Anleitungen: alle · Mein Ordner: Dienste).
  Überall sonst bleiben alle. Ältere werden unter „🧹 Aufräumen“ nur vorgeschlagen, nichts ist vorab angehakt, Ziel ist der Papierkorb.
- **Gleicher Name:** Groß/klein, Dateiendung und „(Stand …)“ zählen nicht; in den kürzbaren Registern auch Datum und Fassungsnummer nicht. Eine Jahreszahl zählt immer.
- **Gleiche Datei:** Prüfsumme, Serveraktion `archiv_gleiche`. Genannt wird nur, was man selbst sehen darf – nie Chats, nie fremde Ordner.
- **Verschieben:** die aktuelle nimmt ihre früheren mit, aber nicht von „nur Clubleitung“ in einen Ordner für alle.
- Blätter mit „(Stand …)“ aus der App (Gesamtplan, Notfallpass, Reise-Checkliste) werden ohne Frage zur neuen Fassung.
- Test: `tests/ordner-fassungen.test.mjs`, `tools/db-test/ordner-fassungen-lokal.sql`, im Browser `tests/inhaltsverzeichnis.browser.mjs`.

## Dokument-Suche und „richtig einsortiert?“ (KC-CLUB-DOKUMENT-SUCHE, KC-CLUB-RICHTIG-EINSORTIERT, 4.243.0)

- **Ein Suchkern** `arSuchen` für Archiv, Ordner und das Blatt „🔍 Dokument suchen“ (Büro, Knopf „Im ganzen Archiv suchen“). Ab 2 Buchstaben, sofort beim Tippen.
- Durchsucht Titel, Dateiname, Stichworte, Beschreibung, Register, Ordner, „abgelegt von“, Datum und Monat über **alle** Jahre und Register. Nicht den Text der Dateien.
- Reihenfolge: Titel beginnt damit → im Titel → woanders, neueste zuerst, frühere Fassungen zuletzt. Ohne genauen Treffer zählt ähnlich Geschriebenes.
- Quelle ist nur `archiv_liste`, also das, was man selbst sehen darf. Kein neuer Serverweg.
- **Liegt vielleicht falsch** (in „🧹 Aufräumen“): `arFalschVorschlaege` prüft Vorhandenes mit den Ablage-Regeln `AR_VORSCHLAG`. Verschoben wird nur auf Antippen,
  nie zwischen „nur Clubleitung“ und „für alle“. „Passt so“ merkt sich das Gerät.
- Test: `tests/dokument-suche.test.mjs`, im Browser `tests/inhaltsverzeichnis.browser.mjs`.

## Druckstudio (KC-CLUB-DRUCKSTUDIO, 4.243.0)

- Ein Werkzeug im Büro (`BU_WERKZEUGE`, id `druckstudio`), Gruppen über `g`: Weihnachtsmarkt · Schilder & Gestaltung · Briefe & Karten · Listen & Vorlagen.
- Drucker auf dem Schreibtisch, Sprachbefehl und Werkzeug öffnen dasselbe Blatt (`buDrucker`). Neue Druckvorlage = eine Zeile in der Registry.

## Noch offen

1. Durchsicht der älteren Fassungen durch Hansi (über „🧹 Aufräumen“).
2. Fast alle festen Ordner haben die Art „sonstiges“ – die Kennung ersetzt diese Unterscheidung; eine eigene Art ist nicht nötig.
