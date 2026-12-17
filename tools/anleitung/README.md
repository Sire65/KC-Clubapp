# Club-App-Anleitung (PDF) bauen – KC-CLUB-ANLEITUNG

Erzeugt `dokumente/Koecheclub-App_Anleitung_V<n>.pdf` – gleiche Gestaltung wie die Kasse-Anleitung (Bilderrechner).
Alle Bildschirmfotos zeigen **erfundene Demodaten** (`demo.mjs`, „Max Mustermann“ …), nie echte Mitgliederdaten.

1. Arbeitsordner anlegen: `$S/anl` mit diesen Dateien, `bild/` (leer) und `fonts/Lato-{Regular,Bold,Italic}.ttf`
   (Google Fonts, OFL) sowie `bild/icon.png` (= icon-192.png).
2. App lokal starten: `python3 -m http.server 8765` im Repo-Ordner (Server-Aufrufe werden im Browser durch Demodaten ersetzt).
3. `S=<ordner> node fotos.mjs`, danach `S=<ordner> node fotos2.mjs` (Bilder der neuen Funktionen ab V2) und `S=<ordner> node fotos3.mjs` (ab V3: Hilfe-Aushang, Kurzansicht, Anmelde-Code, ohne Netz …) und `S=<ordner> node fotos4.mjs` (ab V4: Spiele, Hilfe-Zentrum, Erinnerung, Wunschbogen, Meine Daten, SOS an alle, Über die App) und `S=<ordner> node fotos5.mjs` (ab V6: Bilder, Abzeichen, Anwesenheitstafel, Pfeil-Menü, Ganzer Chat) und `S=<ordner> node fotos6.mjs` (ab V7: Meldung beim Öffnen, Bauernskat-Tisch, Gruppen-Admin, Gruppe übergeben), `fotos8.mjs` (ab V8) und `fotos9.mjs` (ab V9: Schnecke, Laden dauert zu lange, Mitschauen, Büro einlesen und Mail; Bilder nach `bild-orig/`, dann `node klein.mjs <namen>`) und `fotos10.mjs` (ab V10: Teil 22 – Bilder nach `bild-orig/`, Nummern des Hauptbilds in `marken-neu10.json`, in `marken.json` übernehmen) → Bildschirmfotos, Ausschnitte und Nummernlage (`marken.json`); muss „alles gefunden“ melden.
   Danach im Arbeitsordner `node <repo>/tools/anleitung/pressen.mjs` (V10): verkleinert große ganze Seiten, damit die PDF unter ~10 MB bleibt (Vertragstest).
   `node_modules` im Ordner `tools/anleitung` als Verknüpfung auf die globalen Pakete anlegen (nicht einchecken), sonst findet Node `playwright` nicht.
   Ab V11: `S=<ordner> node fotos11.mjs` (Teil 23: Register mit Symbolen, Tauschbörse, Mein Dienst, Erstattung; schreibt die Nummern für
   `neu11-register` selbst in `marken.json`), danach `node klein.mjs <namen aus bild-orig>`. `bild/muetze.webp` = `kc-kochmuetze-weinrot.webp`.
   **Fester Tag (V11):** Browser-Uhr (`basis.mjs`) und Beispieldaten (`demo.mjs`, `jetzt()`) stehen auf dem 04.11.2026, damit die Bilder nicht vom
   Kalender abhängen (Advents-Schmuck, Geburtstage). `ANL_DATUM=<ISO-Zeit>` nimmt einen anderen Tag, `ANL_DATUM=echt` die echte Uhr.
   Wichtig: `S` ist der Ordner **über** `anl` (die Skripte schreiben nach `$S/anl/bild`).
4. `S=<ordner> node bau.mjs` → `Koecheclub-App_Anleitung.pdf`. Seiten ansehen, dann als neue Version nach `dokumente/`
   legen (alte PDFs bleiben unverändert) und in `DOKUMENTE` (index.html) eintragen.

Texte stehen in `inhalt.mjs` (Version/Stand oben anpassen). Benötigt Playwright + Chromium.

Demodaten (`demo.mjs`) und `basis.mjs` halten Startfenster fern, die die Bilder verdecken würden (V10): Film-Angebote erledigt, „Wie viel Hilfe?“ beantwortet,
keine Stunden-Uhr, kurze Meldungen ausgeblendet, runde Knöpfe gleiten beim Scrollen nicht weg, „Hansi schaut zu“ bleibt stehen.
