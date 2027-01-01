# Ordner & Register – Konzept (KC-CLUB-ORDNER-KENNUNG, KC-CLUB-REGISTER-UMBENENNEN)

Stand 03.11.2026 · Konzeptprüfung auf Wunsch Hansi („prüfen“ → „umbauen“) · App/Server 2.824.0 · Register einheitlich: 2.834.0

## Bausteine

| Baustein | Wo | Was |
|---|---|---|
| Ordner | `kc_club_archiv_ordner` | Vereinsordner (`besitzer` leer) oder persönlicher Ordner (einer je Mitglied, für alle Jahre) |
| Register | Spalte `register text[]` am Ordner | Reiter im Ordner; „Jahr › Unterregister“ für mehrjährige Ordner (Weihnachtsmarkt) |
| Dokument | `kc_club_archiv_dokumente` | liegt in einem Ordner und einem Register (Name) |
| Freigabe | `kc_club_archiv_freigaben` | persönlicher Ordner, optional nur ein Register oder ein Dokument |
| Eingangskorb | Dokument mit `status = 'pruefung'` im persönlichen Ordner | Mitglied legt ab oder löscht |
| Ablagekorb, Aktentasche | eigene Tabellen | verteilen in Eingangskörbe (`archiv_eingang_verteilen`) |

## Feste Ordner (Registry `FESTE_ORDNER` im Club-Server)

Feste Ordner haben eine **Kennung** (Spalte `kennung`, je Kennung und Jahr höchstens ein lebender Ordner). App und Server finden sie
nur über die Kennung, die Beschriftung darf sich ändern.

| Kennung | ursprüngliche Beschriftung | Art |
|---|---|---|
| `admin` | Admin | je Jahr |
| `personal` | Personal | je Jahr |
| `dienstplaene` | Dienstpläne | je Jahr |
| `protokolle` | Protokolle | je Jahr |
| `weihnachtsmarkt` | Weihnachtsmarkt | Dauerordner (Jahre als Register) |
| `besprechungen` | Besprechungen | Dauerordner |
| `vertraege` | Verträge | Dauerordner |
| `schilder` | Schilder | Dauerordner |
| `anleitungen` | Anleitungen | Dauerordner |

- `archiv_liste` liefert je Ordner `kennung` und `dauerhaft`. Dauerordner tragen keine Jahreszahl im Namen und fallen nie aus Jahres-Filtern.
- Neue Kennungen nur über die Registry (kein Freitext). `archiv_ordner_speichern` nimmt `kennung` nur beim Anlegen und nur aus der Registry.
- **Neuer fester Ordner:** Eintrag in `FESTE_ORDNER` (Server) und `AR_FEST_TITEL` (App, nur Rückfall) + Migration, die den Ordner mit `kennung` anlegt.
  `tests/ordner-kennung.test.mjs` prüft, dass Migration, Server und App dieselben Kennungen kennen.
- Rückfall: Schickt der Server keine Kennung (Spalte fehlt noch), suchen App und Server wie früher nach Beschriftung + Art.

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

## Noch offen

1. Register-Vorgaben stehen zweimal (Server `ARCHIV_ARTEN`, App `ARCHIV_ABLAGE_ARTEN` + Vorschlagsregeln `AR_VORSCHLAG`) – zusammenlegen in einer späteren Etappe.
2. Fast alle festen Ordner haben die Art „sonstiges“ – die Kennung ersetzt diese Unterscheidung; eine eigene Art ist nicht nötig.
