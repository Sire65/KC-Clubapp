// KC-CLUB-TEILE Stufe 5 (2.798.0): Hilfe-Werkzeuge – Frag Twinkey, Mitglied fragen, Lupe/Schnellsuche.
// Wird beim ersten Antippen geladen (Platzhalter aus TEILE_LISTE); die Erklär-Videos laden es mit (TEILE_BRAUCHT). Zustand TW/SU, Such-Bausteine und Lupen bleiben im Hauptprogramm.
// Nicht beim Start gebraucht. Nach jeder Änderung: node tools/teile-pruefsumme.mjs
// ---------- KC-CLUB-TWINKEY (2.23.49, Wunsch Hansi): „🧑‍🍳 Frag Twinkey“ – Fragen in eigenen Worten (tippen oder 🎤 sprechen) ----------
// Früher „Frag den Küchenchef“ (2.23.48) – Twinkey, weil auch viele Twinkeys früher Küchenchefs waren.
// Kostenlos und ohne fremde KI: sucht die passende Antwort in den Hilfen (Hilfe-Zentrum, Tipps, „Kurz erklärt“), in Twinkeys
// eigenen Fragen und Antworten (TW_FAQ) und in dem, was Twinkey vom Admin gelernt hat (Server: twinkey_daten → wissen).
// Versteht andere Wörter für dasselbe (Synonyme), Wortformen und kleine Tippfehler. „👉 Zeig es mir“ springt an die Stelle.
// KC-CLUB-TWINKEY-FRAGEN: Weiß Twinkey es nicht und tippt man auf „➤ Fragen“, sagt er „Das ist eine gute Frage …“ und gibt die
// Frage an den Admin weiter (nur auf ausdrückliches Fragen – nie beim bloßen Tippen). Der Admin antwortet per 🔔 Push, ✉️ E-Mail
// und/oder 📱 in der Club-App und kann Twinkey die Antwort merken lassen. Die eigene Frage + Antwort steht unter „📬 Deine Fragen“.
const TW_STOP = new Set("wie was wo wann warum wer welche welcher welches kann koennen konnte ich man mir mich mein meine meinen meiner meinem dein deine du ein eine einen einem einer der die das den dem des und oder in im an am auf aus zu zum zur mit von vom fuer bei ist sind wird werden wurde habe hat hast haben es sich nicht noch auch nur so mal bitte gibt geht gehen machen mache macht tun tut kann moechte moechten will wollen soll sollte muss da hier dort jetzt denn dann etwas einfach gerne gern ueber unter funktioniert klappt stellen stelle aendern aendere einstellen bekommen bekomme lade mache mach finde finden sehe sehen kriege leicht schnell hallo hi danke".split(" "));
const TW_SYN = [["termin", "verabredung", "treffen", "datum", "verabreden", "ausmachen", "kalender", "veranstaltung"], ["terminanfrage", "anfrage", "anfragen", "einladen", "einladung"],
  ["farbe", "farben", "design", "aussehen", "farbschema", "dunkel", "hell", "nachtmodus", "lieblingsfarbe"], ["nachricht", "schreiben", "chat", "mitteilung", "senden", "schicken", "whatsapp", "unterhaltung"],
  ["schrift", "groesser", "gross", "buchstaben", "zoom", "lesbar", "schriftgroesse", "lupe"], ["ton", "laut", "leise", "klingelton", "benachrichtigung", "push", "mitteilungen", "piept", "klingelt"],
  ["foto", "bild", "fotos", "bilder", "album", "hochladen", "galerie"], ["pinnwand", "zettel", "aushang", "postit", "brett"], ["helfen", "helfer", "hilfeaufruf", "gesucht", "angebot", "unterstuetzung"],
  ["mitglied", "mitglieder", "person", "kontakt", "telefonnummer", "anrufen", "nummer", "handynummer"], ["loeschen", "entfernen", "weg", "rueckgaengig", "wegmachen"], ["notfall", "sos", "unfall", "notruf", "krankenwagen"],
  ["dienst", "dienstplan", "dienstwunsch", "dienstwuensche", "wunsch", "wuensche", "dienstzeiten", "schicht", "weihnachtsmarkt", "einteilung"], ["spiel", "spiele", "schach", "skat", "bauernskat", "quiz", "kuechenterror", "spielen"], ["tictactoe", "tomaten", "tomate", "brokkoli"],
  ["anmelden", "login", "code", "zugang", "passwort", "tablet", "computer", "geraet", "link", "einloggen"], ["installieren", "startbildschirm", "symbol", "homebildschirm", "app"],
  ["archiv", "ordner", "dokument", "dokumente", "ablage", "ablegen", "unterlagen"], ["protokoll", "protokolle", "sitzung", "versammlung"], ["geburtstag", "gratulieren", "glueckwunsch", "geburtstage"],
  ["standort", "karte", "position", "teilen"], ["diktieren", "mikrofon", "sprechen", "sprachnachricht"], ["vorlesen", "ansage", "ansagen", "stimme"], ["gruppe", "gruppen", "gruppenchat"],
  ["status", "urlaub", "krank", "abwesend", "verfuegbar"], ["zusagen", "absagen", "komme", "teilnehmen", "dabei", "zusage", "absage"], ["mitfahren", "mitfahrt", "fahrt", "fahrgemeinschaft", "auto", "abholen"],
  ["erstattung", "geld", "fahrtkosten", "auslage", "kosten", "zurueck", "beleg", "quittung", "parken", "parkgebuehr", "kraftstoff", "tanken", "kaution"],
  ["gelesen", "zugestellt", "lesebestaetigung", "haken", "angekommen"], ["laufband", "infoband", "infofeld", "meldung", "meldungen", "laufschrift"], ["kuckuck", "glocke", "glockenspiel", "stundenschlag", "bigben", "dom"], // 18.10.2026 KC-CLUB-HILFE-AKTUELL
  ["sonderstunden", "sondereinsatz", "einsatz", "stundenkonto"], ["zeitumstellung", "sommerzeit", "winterzeit"], ["ausleihen", "leihen", "borgen", "pavillon", "reservieren"], ["boerse", "verkaufen", "verschenken", "biete"], ["suche", "suchen", "finden"],
  ["tipp", "tipps", "hilfe", "erklaerung", "anleitung", "handbuch", "bedienungsanleitung"], ["stumm", "ruhe", "stoeren", "ruhezeit", "nachts"], ["vorschlag", "vorschlaege", "idee", "abstimmen", "abstimmung"],
  ["anschrift", "adresse", "umgezogen", "umzug", "wohnung"], ["version", "update", "aktualisieren", "neu", "neuigkeiten"], ["fehler", "problem", "kaputt", "geht", "haengt", "absturz"],
  ["daten", "datenschutz", "privat", "sicher", "sicherheit", "privatsphaere"], ["kosten", "kostet", "gratis", "kostenlos", "bezahlen"], ["profil", "meine", "angaben", "kleidung", "groesse", "kochjacke"],
  ["avatar", "kochbild", "profilbild", "profilfoto", "benutzerbild", "kochfigur", "figur", "figuren", "selfie", "baukasten"],
  // 2.300.0 KC-CLUB-RUECKSEITE-HILFE
  ["eselsohr", "rueckseite", "umdrehen", "umgeknickt", "ecke", "kopfseite"], ["diashow", "dia", "bilderschau", "fotoschau", "vollbild"],
  ["skizze", "skizzieren", "zeichnen", "malen", "tafel", "flipchart", "kreide", "aufmalen"], ["uhr", "uhrzeit", "bahnhofsuhr", "fallblatt", "digitaluhr"],
  ["buehne", "bewegung", "turnen", "gymnastik", "sport", "fitness", "trainieren", "bewegen"], ["lautstaerke", "lauter", "leiser", "regler", "musik"],
  // 2.396.0 KC-CLUB-HILFE-NEUHEITEN
  ["express", "eilig", "eilt", "dringend", "sofort", "rennwagen", "schnellste"], ["autoantwort", "abwesenheit", "abwesenheitsnotiz", "urlaubsantwort", "automatisch", "roboter"], ["zurueckholen", "vertippt", "zuruecknehmen", "zurueckziehen", "korrigieren", "falsch"],
  ["favorit", "favoriten", "stern", "sternchen", "lieblings", "lieblingschat", "wichtigste"], ["spaeter", "zeitversetzt", "planen", "geplant", "morgen", "wecker"],
  // 2.533.0 KC-CLUB-HILFE-NACHTRAG-4
  ["verschluesseln", "verschluesselt", "verschluesselung", "geheim", "schluessel", "schloss", "kennwort", "codiert", "schluesselbund", "geheimagent", "agent"],
  ["ablagekorb", "dateimanager", "hochschicken"], ["versandleiste", "normal", "wichtig", "leiste"], ["schreibt", "tippt", "diktiert"],
  ["pdf", "drucken", "ausdrucken", "briefbogen", "papier"], ["cowboy", "indianer", "westen", "wildwest", "bueffel", "kutsche"], ["wueste", "pyramide", "pharao", "kamel", "karawane", "flaschengeist", "geist", "oase"], ["baustelle", "bagger", "radlader", "laster", "sprengung", "dynamit", "explosion", "bauarbeiter"], ["graffiti", "sprayer", "spruehen", "spraydose", "sprühdose", "polizei", "blaulicht", "hochdruckreiniger", "stadtreinigung"], ["seifenblasen", "seifenblase", "blasen", "fensterputzer", "fischauge", "pusten"],
  // 2.955.0 KC-CLUB-HILFE-2955
  ["englisch", "english", "flagge", "fahne", "uebersetzen", "language"], ["einrollen", "einfahren", "einklappen", "aufklappen", "stufen"], ["frist", "fristen", "ablaufen", "laeuft", "einspruch"],
  ["gegenvorschlag", "gegenvorschlaege", "alternative", "gegenidee"], ["tagesordnung", "besprechung", "besprechungsvorlage", "top", "agenda"], ["ausgeblendet", "ausgeblendete", "verborgen", "verborgene", "versteckt", "versteckte"],
  ["balken", "striche", "signal", "empfang", "wlan", "mobilfunk"], ["offline", "abgemeldet", "verlassen"],
  // 3.33.0 KC-CLUB-HILFE-3330
  ["grusskarte", "genesungskarte", "glueckwunschkarte", "geburtstagskarte", "dankeskarte", "beileidskarte", "besserung", "unterschreiben", "unterschrift"],
  ["rollkartei", "kartei", "karteikarte", "einrasten", "rastet", "drehregister"], ["tippspiel", "bundesliga", "fussball", "spieltag", "anpfiff"],
  ["gemeinschaftsgericht", "zutat", "zutaten", "gewuerz", "gewuerze", "kraut"], ["stempeln", "stempeluhr", "stechuhr", "einstempeln", "ausstempeln"],
  ["verlosung", "gewinnspiel", "gewinnen", "auslosung", "gewonnen"], ["parkausweis", "parkausweise", "parkplatz", "kennzeichen", "nummernschild", "autokennzeichen"], ["fahrtprofil", "sammelabrechnung", "kilometergeld", "fahrtgeld"], ["schlafmodus", "schlaeft", "eingeschlafen", "bildschirmschoner"], ["sendebericht", "erreicht", "zustellung"],
  // 3.68.0 KC-CLUB-HILFE-3680
  ["verlegen", "verlegt", "verschieben", "verschoben", "umlegen"], ["weiterleitung", "umleiten", "umleitung", "nachsenden", "kopie"],
  ["einfuegen", "zwischenablage", "kopiert", "kopiertes", "reinkopieren"], ["entwurf", "zwischenspeichern", "angefangen", "angefangenen"],
  ["heimarbeit", "zuhause", "homeoffice", "daheim", "vorbereitung"], ["garten", "beet", "beete", "pflanze", "pflanzen", "ernte", "erntereif"],
  ["augen", "auge", "anwesend", "gleichzeitig"], ["zeitraum", "ganzer", "gesamt"], ["morgencheck", "standcheck", "abhaken", "checkliste"],
  ["advent", "adventsgruss", "adventssonntag", "adventswoche", "kerze", "kerzen", "gesteck"]]; // 2.252.0 Fund Hansi: Wilfried fragte „Kochbild“
// Twinkeys eigene Fragen und Antworten (Wunsch Hansi: „mehr Fragen und Antworten“) – kurz, mit Sprung an die richtige Stelle
const TW_FAQ = [
  { id: "chat-nur-hg", sym: "🖼️", t: "Wie sehe ich meinen Chat-Hintergrund ohne die Nachrichten?", x: "Im Chat in der kleinen Zeile über dem Schreibfeld dreimal auf <b>👥</b> tippen – dann steht dort <b>🖼️</b>, alle Nachrichten sind ausgeblendet und du siehst nur den Hintergrund. Noch einmal tippen (oder den gelben Hinweis oben) zeigt wieder alles.", los: () => hzZuEintrag("h:chat_filter") }, // 2.591.0
  { id: "einstellungen-erklaert", sym: "🧭", t: "Was bewirken die ganzen Einstellungen?", x: "Unter <b>Technik → 🧭 Einstellungen erklärt</b> siehst du alle Einstellungen wie Ordner im Explorer – antippen erklärt, was sie bewirken, und <b>👉 Hinbringen</b> führt dich zum Schalter. Mit 🖨️ auch zum Ausdrucken.", los: () => ewStart() }, // 2.534.0
  // 2.955.0 KC-CLUB-HILFE-2955 (Wunschliste #92): Fragen zu den Neuheiten 2.885.0–2.954.0
  { id: "kopf-einrollen", sym: "⌃", t: "Wie rolle ich den Kopf oben ein – und wieder aus?", x: "Mit dem runden <b>⌃-Knopf mit vier Punkten</b> oben am Kopf: 1× – die drei Felder sind weg, 2× – auch die Laufschrift, 3× – auch die Lämpchen-Zeile, 4× – alles wieder da. <b>Lange drücken</b> klappt ihn sofort ganz auf.", los: () => hzZuEintrag("h:kopf_knopf") },
  { id: "ausgeblendete-kacheln", sym: "👀", t: "Wie komme ich an eine ausgeblendete Kachel?", x: "Oben neben „Erweiterte Ansicht“ auf den runden Knopf <b>👀</b> tippen (oder unten <b>„👀 Nur ausgeblendete zeigen“</b>) – dann siehst du nur die ausgeblendeten und kannst sie benutzen. <b>🙈</b> verbirgt sie wieder. Für immer zurückholen: Kachel lange drücken → <b>👁️ Einblenden</b>.", los: () => hzZuEintrag("h:kachel_aus") },
  { id: "sprache-englisch", sym: "🇬🇧", t: "Kann ich die App auf Englisch stellen?", x: "Ja – die Bedienung: oben an der Kante des Kopfes auf die <b>Flagge</b> tippen, dann wechselt sie zwischen Deutsch und <b>English</b>. Nachrichten, Termine, Namen und Hilfetexte bleiben deutsch.", los: () => hzZuEintrag("h:sprache_flagge") },
  { id: "verbindungs-balken", sym: "📶", t: "Was bedeuten die Striche oben rechts im Kopf?", x: "Das sind die <b>Verbindungs-Balken</b>: 📶 WLAN oder 📱 Mobilfunk, 4 Striche – grün gut, gelb mäßig, rot schwach, ✕ offline. Antippen zeigt Einzelheiten. Ausschalten unter ⚙️ → „✨ Effekte“.", los: () => hzZuEintrag("h:netz_balken") },
  { id: "frist-erinnerung", sym: "⏳", t: "Kann mich die App erinnern, bevor eine Abstimmung oder Frist abläuft?", x: "Ja: ⚙️ → „🔔 Benachrichtigungen“ → <b>„⏳ Erinnerung vor Fristen“</b> – 1, 2 oder 3 Tage vorher, für Protokoll-Einspruch, Abstimmungen und Terminumfragen, per Push und/oder E-Mail.", los: () => suEinstellung("fristTage") },
  { id: "kontakt-extern", sym: "📤", t: "Darf ich eine Telefonnummer an jemanden außerhalb des Clubs weitergeben?", x: "Nur, wenn das Mitglied es erlaubt hat (⚙️ → Privatsphäre → <b>„📤 Auch an Personen außerhalb des Clubs“</b>). Dann auf seiner Seite <b>„📇 Kontaktkarte“</b> → „Nach außen“: WhatsApp, E-Mail, Teilen oder Kopieren. Deine eigene Karte geht immer.", los: () => hzZuEintrag("h:kontakt_extern") },
  { id: "terminanfrage-aendern", sym: "✏️", t: "Kann ich meine Terminanfrage nachträglich ändern – auch Tag, Uhrzeit oder Ort?", x: "Ja: bei deiner Anfrage unter 📅 Termine auf <b>„✏️ Ändern“</b>. Tag, Von, Bis, Anlass, Ort (auch per Knopf „🏠 bei …“), Notiz und Antwortfrist – alles lässt sich ändern. Bei einer neuen Zeit bleiben die Zusagen stehen; die Angefragten bestätigen mit „👍 Passt weiter“. Mit dem Häkchen bekommen sie Bescheid.", los: () => hzZuEintrag("h:ta_aendern") },
  { id: "tagesordnung", sym: "📋", t: "Wie mache ich aus einer Terminanfrage eine Tagesordnung?", x: "In der Anfrage <b>„📋 Als Tagesordnung übernehmen“</b> anhaken – die Punkte aus der Notiz stehen einzeln da, weitere kannst du dazuschreiben. <b>„🗂️ Besprechungsvorlage“</b> druckt das Blatt mit Linien zum Mitschreiben.", los: () => hzZuEintrag("h:ta_tagesordnung") },
  { id: "besprechung-protokoll", sym: "📝", t: "Wie schreibe ich ein Protokoll zu einer Besprechung?", x: "Bei deiner eigenen Terminanfrage ab kurz vor Beginn <b>„📝 Protokoll schreiben“</b>: je Punkt Ergebnis, Wer? und Bis wann?. Beim Senden wird daraus ein <b>PDF auf dem Club-Briefkopf</b>; „📧 Kopie der E-Mail an mich“ schickt dir dieselbe Mail, <b>„👁️ So sieht … es“</b> zeigt, was beim Empfänger ankommt.", los: () => hzZuEintrag("h:ta_protokoll") },
  { id: "gegenvorschlag-erlauben", sym: "🔄", t: "Kann ich verhindern, dass jemand eine andere Zeit vorschlägt?", x: "Ja: beim Anfragen das Häkchen <b>„🔄 Gegenvorschlag erlauben“</b> ausmachen. Dann steht die Zeit fest (🔒) und es gibt nur Ja, Vielleicht oder Nein.", los: () => hzZuEintrag("h:anfrage_status") },
  { id: "gegenvorschlag-thema", sym: "↔️", t: "Ich habe zu einem Thema eine andere Idee – wie schlage ich sie vor?", x: "Beim offenen Themen-Vorschlag auf <b>„↔️ Gegenvorschlag“</b> tippen. Bis zu drei Vorschläge (A, B, C) stehen dann zusammen; jede/r unterstützt nur einen – tippst du einen anderen an, wandert deine Stimme mit. Auf der Tagesordnung ist es ein Punkt.", los: () => hzZuEintrag("h:gegenvorschlag_thema") },
  { id: "offline-meldung", sym: "🔴", t: "Wann kommt „… ist offline“?", x: "Etwa <b>1 Minute</b>, nachdem jemand die App verlassen hat – wenn du ⚙️ → „📲 Push, wenn sich jemand an- und abmeldet“ eingeschaltet hast. Kurz in eine andere App und zurück löst nichts aus.", los: () => hzZuEintrag("h:offline_push") },
  { id: "buchungsliste", sym: "📒", t: "Wo finde ich alle Erstattungen mit Summen für die Kasse?", nur: () => !!(ICH?.vorstand || ICH?.admin), x: "Im Büro-Eingang oder auf der Erstattungsseite: <b>„📒 Buchungsliste“</b> – mit Summen, Filtern (Jahr, Monat, Kostenart, Mitglieder) und den Spalten Bar am / Überwiesen am.", los: () => hzZuEintrag("h:buchungsliste") },
  { id: "preis-etiketten", sym: "🏷️", t: "Wie drucke ich Preisetiketten für den Stand?", nur: () => !!(ICH?.vorstand || ICH?.admin), x: "Büro → <b>🖨️ Drucker → 🏷️ Preisetiketten</b>: Größe, Farbe und Bausteine wählen, Anzahl je Artikel, erst <b>🎯 Probe</b>, dann <b>🖨️ Drucken</b> mit 100 %.", los: () => hzZuEintrag("h:preis_etiketten") },
  // 2.855.0 KC-CLUB-HILFE-NACHTRAG-6: Fragen zu den Neuheiten 2.672.0–2.847.0 (nur Mitglieder-Funktionen)
  { id: "lesestand", sym: "✔️", t: "Was bedeuten die Zahlen mit Haken unter einem Chat?", x: "Das ist der Stand deiner letzten eigenen Nachricht: z. B. <b>„17 → ✓✓ 10 · ✓✓ 4“</b> = an 17 geschickt, bei 10 angekommen, 4 haben gelesen (blau). Antippen zeigt, wer.", los: () => hzZuEintrag("h:lesestand_liste") },
  { id: "video-album", sym: "🎬", t: "Kann ich ein Handy-Video für alle hochladen?", x: "Ja: <b>📷 Fotoalbum</b> → oben <b>🎬 Videos</b> → <b>„＋ Video hinzufügen“</b>. Höchstens 60 Sekunden, die App macht es vorher selbst kleiner.", los: () => hzZuEintrag("h:videos_album") },
  { id: "meine-tipps", sym: "💡", t: "Wo finde ich die Tipps, die mir die Clubleitung geschickt hat?", x: "Unter <b>Mehr → 🙋 Unterstützung anfragen</b> auf <b>„💡 Meine Tipps“</b> tippen. Neue Tipps stehen auch im 📣 Info-Laufband.", los: () => tippMeine() },
  { id: "pinnwand-auf", sym: "📌", t: "Warum geht die Pinnwand nicht mehr von selbst auf?", x: "Damit dich beim Öffnen nichts überfällt, geht die Pinnwand nicht mehr von selbst auf. Neue Zettel zeigt die <b>Zahl an der Kachel 📌 Pinnwand</b> und eine Karte im <b>📣 Info-Laufband</b> – antippen öffnet die Pinnwand.", los: () => hzZuEintrag("h:pinnwand_neu_puls") },
  { id: "online-namen", sym: "🟢", t: "Was sind die grünen Namen oben im Kopf?", x: "Das sind die Mitglieder, die gerade online sind. Tipp einen Namen an – dann bist du gleich im Chat mit ihr oder ihm.", los: () => hzZuEintrag("h:online_namen") },
  { id: "text-farbe", sym: "🖍️", t: "Kann ich ein Wort in einer Nachricht farbig machen?", x: "Ja: Wort markieren (lange drücken oder doppelt tippen) und über dem Schreibfeld <b>Rot</b>, <b>Blau</b>, <b>Grün</b> oder <b>Gelb</b> antippen – wie mit einem Textmarker. Nochmal dieselbe Farbe nimmt sie weg.", los: () => hzZuEintrag("h:fett") },
  { id: "sammelnachricht", sym: "🗣️", t: "Was heißt „an dich + 5 andere“?", x: "Jemand hat dieselbe Nachricht an dich und an weitere Mitglieder geschickt – eine <b>Sammelnachricht</b>. Die Ansage sagt dann z. B. „Christina hat dir und 5 anderen Personen eine Sammelnachricht geschickt“. Schreibt sie nur dir, heißt es wie gewohnt „… hat dir eine Nachricht geschickt“.", los: () => einstiegHin("ansagen") },
  { id: "protokoll-vertagt", sym: "⏭️", t: "Ein Punkt wurde in der Sitzung nicht geschafft – was tun?", x: "Im Protokoll-Entwurf steht unter der Tagesordnung je Punkt ein Haken: als <b>vertagt</b> anhaken. Dann steht der Punkt bei der nächsten Sitzung wieder auf der Tagesordnung.", los: () => hzZuEintrag("h:protokoll_schreiben") },
  { id: "grussformel", sym: "✍️", t: "Kann ich „Liebe Grüße“ mit einem Tipp einsetzen?", x: "Ja: im Chat in der kleinen Zeile über dem Schreibfeld auf <b>✍️</b> tippen und eine Grußformel wählen – sie kommt mit deinem Vornamen an die Schreibstelle.", los: () => hzZuEintrag("h:grussformel") },
  { id: "nachricht-blinkt", sym: "💬", t: "Warum blinkt der Knopf „Nachrichten“ rot?", x: "Du hast eine Nachricht, die schon länger als 4 Tage ungelesen ist. Grün heißt bis 2 Tage, orange 3 bis 4 Tage. Lesen – dann hört das Blinken auf.", los: () => hzZuEintrag("h:nachrichten_blinkt") },
  { id: "app-zu-voll", sym: "🧹", t: "Die App ist mir zu voll – wie räume ich auf?", x: "Dafür gibt es den Film <b>🧹 „Deine App – so, wie du sie willst“</b> (unter <b>Technik → 🎬 Erklär-Videos</b>): einfache Ansicht, Kacheln lange drücken, verschieben, mit ✕ ausblenden, Kachelgröße, Kopf einrollen und Startmeldungen ausschalten.", los: () => filmZeigen("ansichtfilm") },
  { id: "rechner", sym: "🧮", t: "Kann die App für mich rechnen?", x: "Ja: Sag über die Sprachsteuerung <b>„rechne 5 mal 22“</b> oder <b>„was ist 19 Prozent von 240“</b> – der Tischrechner geht mit dem Ergebnis auf. Mit <b>🎤 Sagen</b> rechnest du dort weiter.", los: () => rechnerOeffnen() },
  { id: "vorschlag-ordner", sym: "🗄️", t: "Wie hebe ich einen Vorschlag oder eine Abstimmung in meinem Ordner auf?", x: "Vorschlag öffnen und <b>„🗄️ In Ordner“</b> tippen – Ordner und Register wählen, <b>„Ablegen“</b>. Die Anlagen kommen auf Wunsch mit.", los: () => hzZuEintrag("h:vorschlag_ordner") },
  // 2.671.0 KC-CLUB-HILFE-NACHTRAG-5: Fragen zu den Neuheiten 2.534.0–2.668.0 (nur Mitglieder-Funktionen)
  { id: "wecker", sym: "⏰", t: "Kann die App mich wecken oder einen Timer stellen?", x: "Ja: doppelt aufs <b>Eselsohr</b> im Kopf tippen → <b>🕰️ Uhr</b> → oben <b>⏰ Wecker</b>, <b>⏱️ Stoppuhr</b> oder <b>⏲️ Timer</b>. Ist es so weit, klingelt die Stundenuhr – <b>🔕 Aus</b> und daneben <b>💤 Schlummern</b> (10 Min. später) bzw. beim Timer <b>+1 Min.</b>. Ist die App zu, kommt eine Benachrichtigung.", los: () => esOeffnen("uhr") },
  { id: "wecker-stumm", sym: "🔊", t: "Mein Wecker oder Timer ist stumm – warum?", x: "Hast du die App gerade erst geöffnet und noch nicht getippt, lässt das Handy keinen Ton zu. Dann steht im Klingel-Fenster <b>„🔊 Antippen für Ton“</b> – einmal tippen, und es klingelt hörbar. Sonst: Ist das Handy laut gestellt?", los: () => hzZuEintrag("h:wecker_ton") },
  { id: "kachel-effekt", sym: "🎬", t: "Können die Kacheln anders hereinkommen?", x: "Ja: ⚙️ → „✨ Effekte“ → <b>„🎬 Effekt beim Register-Wechsel“</b> – z. B. 🌀 Hereindrehen, 🎰 Spielautomat, 🫧 Seifenblasen, 🧲 Magnet, 🍳 Pfanne, 🕰️ Fallblatt-Uhr oder 🚂 Kachel-Zug, dazu 🔁 Abwechselnd und 🎲 Zufall. <b>▶ Vorschau</b> zeigt ihn sofort.", los: () => einstiegHin("effekte", "regEffektWahl") },
  { id: "wie-verschicken", sym: "📤", t: "Wie stelle ich ein, wie Nachrichten an mehrere rausgehen?", x: "Einmal festlegen unter ⚙️ → Benachrichtigungen → <b>„📤 Nachrichten an mehrere oder mit Anlage“</b> (Standard: ⚙️ Wie jeder es eingestellt hat) – dann fragt die App nicht mehr. Für eine einzelne Nachricht tippst du in der Versand-Leiste auf <b>📤 …</b>; mit <b>📌 Für diesen Chat merken</b> merkt sich der Chat seinen Weg. Wer das Fenster jedes Mal will, wählt <b>❓ Jedes Mal fragen</b>.", los: () => hzZuEintrag("h:wie_verschicken") },
  { id: "auch-an", sym: "➕", t: "Wie nehme ich weitere Empfänger dazu?", x: "Im Chat in der kleinen Zeile über der Tastatur auf <b>➕</b> tippen und Mitglieder wählen. Über dem Schreibfeld steht dann „➕ auch an: …“ – beim Senden wird daraus eine Runde mit allen, der alte Verlauf bleibt privat.", los: () => hzZuEintrag("h:weitere_empfaenger") },
  { id: "nachricht-aendern", sym: "✏️", t: "Kann ich eine Nachricht später noch ändern?", x: "Ja, jederzeit: eigene Nachricht antippen → <b>„✏️ Bearbeiten“</b>. Bei Fotos und Dateien heißt es <b>„✏️ Unterschrift hinzufügen“</b> oder <b>„… ändern“</b>. Die anderen sehen „bearbeitet“, ohne neue Benachrichtigung.", los: () => hzZuEintrag("h:nachricht_aendern") },
  { id: "sanduhr", sym: "⏳", t: "Was bedeutet die Sanduhr an meiner Nachricht?", x: "<b>⏳</b> heißt: Die Nachricht ist in der Warteschlange und geht gleich raus – du kannst schon weiterschreiben. Steht dort ⚠️, hat es nicht geklappt: <b>🔄 Nochmal</b> oder <b>🗑️ Löschen</b>. Ohne Netz wartet sie, bis wieder Verbindung da ist.", los: () => hzZuEintrag("h:sende_schlange") },
  { id: "vorher-abrufen", sym: "📩", t: "Was ist „📩 Jetzt abrufen“?", x: "Jemand hat dir eine Nachricht für später geplant und erlaubt, dass du sie schon vorher liest. Tippst du auf <b>„📩 Jetzt abrufen“</b>, kommt sie sofort. Planst du selbst eine Nachricht, fragt die App, ob der Empfänger das darf.", los: () => hzZuEintrag("h:geplant_vorab") },
  { id: "anklopfen-art", sym: "👋", t: "Was heißt „will mit dir sprechen“ beim Anklopfen?", x: "Wer anklopft, wählt <b>💬 Schreiben</b> oder <b>📞 Sprechen</b>. Bei „Sprechen“ verbindet dich <b>„📞 Annehmen – jetzt sprechen“</b> gleich in der App; bei „Schreiben“ öffnet sich euer Chat. Ist 👋 bei jemandem blass, geht Anklopfen gerade nicht – antippen sagt dir warum.", los: () => hzZuEintrag("h:anklopfen_wahl") },
  { id: "anklopfen-blass", sym: "🔕", t: "Warum kann ich bei manchen nicht anklopfen?", x: "Anklopfen geht nur, wenn das Mitglied gerade online ist (🟢) und Anklopfen erlaubt. Sonst ist <b>👋</b> blass oder es steht <b>🔕</b> da – antippen erklärt den Grund (nicht online, Anklopfen deaktiviert, Online-Status verborgen) und bietet <b>💬 Nachricht schreiben</b> an.", los: () => hzZuEintrag("h:anklopfen_wahl") },
  { id: "zettel-teil-ab", sym: "🧹", t: "Kann ich einen Zettel nur bei manchen abnehmen?", x: "Ja: beim Abnehmen deines Zettels <b>„🧹 Nur bei denen abnehmen, die ihn gelesen haben“</b> wählen. Wer ihn noch nicht gesehen hat, behält ihn, bis er ihn gelesen hat.", los: () => hzZuEintrag("h:pinnwand_teil_ab") },
  { id: "abstimmung-mehrere", sym: "📋", t: "Wie mache ich eine Abstimmung mit mehreren Fragen?", x: "<b>Vorschläge → ＋ Neu → 🗳️ Abstimmung</b> → <b>„📋 Mehrere Fragen mit Überschrift“</b>: Überschrift, Bereiche, Fragen mit eigenen Antworten – auch <b>„✍️ Freie Antwort“</b> zum Eintippen. Dazu gibt es einen <b>🖨️ Ankreuzbogen</b> zum Ausdrucken.", los: () => hzZuEintrag("h:abstimmung_mehrere") },
  { id: "pdf-senden", sym: "💬", t: "Wie schicke ich einen Ausdruck in der Club-App?", x: "In jeder Druckvorschau auf <b>„💬 In der Club-App senden“</b> tippen – die App macht ein PDF und öffnet „Neue Nachricht“ mit dem PDF als Anlage. Empfänger wählen, Text dazu, ➤.", los: () => hzZuEintrag("h:druck_pdf") },
  { id: "clubabend", sym: "🍽️", t: "Was ist „Clubabend Live“?", x: "Am Clubabend – ab zwei Stunden vorher bis zum Ende – erscheint die Kachel <b>🍽️ Clubabend Live</b>: Tagesordnung, wer da ist, Fotos vom Abend, Geburtstage seit dem letzten Treffen und offene Aufgaben – alle 20 Sekunden aktuell.", los: () => hzZuEintrag("h:clubabend_live") },
  { id: "clubmoment", sym: "📸", t: "Was ist „Mein Clubmoment“?", x: "Ab 1. November reichst du deinen schönsten Clubmoment des Jahres ein – ein Foto und ein, zwei Sätze, bis 15. Dezember – über die Kachel <b>📖 Unser Clubjahr</b>. Daraus wird das Clubjahr-Heft fürs Weihnachtsessen.", los: () => hzZuEintrag("h:clubmoment") },
  { id: "spassstimme", sym: "🎭", t: "Kann ich im Gespräch mit verstellter Stimme sprechen?", x: "Ja: im App-Gespräch auf <b>🎭</b> tippen und eine Spaßstimme wählen – z. B. 🐭 Maus, 🎈 Helium, 🤖 Roboter, 🐻 Brummbär oder 👻 Gespenst. Dein Gegenüber hört dich dann so.", los: () => hzZuEintrag("h:spassstimme") },
  { id: "glueckskeks", sym: "🥠", t: "Ich habe einen Glückskeks bekommen – was ist das?", x: "Ein kleines Dankeschön von Hansi: Bei deinem 10., 20., 25., 30. … Tag mit der Club-App kommt eine Nachricht mit drei Glückskeksen. Tipp einen an – er zerspringt, und ein Zettel mit Spruch und Glückszahlen kommt heraus.", los: () => zeige("nachrichten") },
  { id: "schatten-kopf", sym: "🎩", t: "Wie bekommen die Felder im Kopf einen Schatten?", x: "⚙️ → „✨ Effekte“ → <b>„🌗 Schatten“</b> einschalten → <b>„🌗 Schatten einstellen“</b> → <b>🎩 Schatten im Kopf</b>: Aus, leicht bis sehr kräftig. Im dunklen Bild hilft <b>🌙 Kontrast bei Nacht</b>.", los: () => einstiegHin("effekte", "setSchatten") },
  // 2.533.0 KC-CLUB-HILFE-NACHTRAG-4: Fragen zu Verschlüsseln, Schlüsselbund, Versand-Leiste, Teilen und den übrigen Neuheiten (nur Mitglieder-Funktionen)
  { id: "verschluesseln", sym: "🔒", t: "Wie schicke ich eine Nachricht verschlüsselt?", x: "Im Chat in der kleinen Zeile über dem Schreibfeld auf das Schloss <b>🔒</b> tippen (grün = an), schreiben, senden. Die App fragt nach – <b>„🔒 Ja, mit Schlüssel“</b> – dann einen Schlüssel festlegen (mindestens 6 Zeichen) und ihn dem Empfänger <b>persönlich, am Telefon oder per SMS</b> sagen. Ein Geheimagent bringt die Nachricht; lesen kann sie nur, wer den Schlüssel hat.", los: () => zeige("nachrichten") },
  { id: "schluessel-frage", sym: "✉️", t: "Ich soll einen Schlüssel eingeben – ich will aber gar nicht verschlüsseln!", x: "Dann ist das Schloss 🔒 über dem Schreibfeld aus Versehen an. Tippe in der Rückfrage auf <b>„✉️ Normal senden“</b> – das Schloss geht aus und die Nachricht geht ganz normal raus. Beim Wechsel in einen anderen Chat geht das Schloss ohnehin von selbst aus.", los: () => zeige("nachrichten") },
  { id: "schluessel-oeffnen", sym: "🔓", t: "Wie lese ich eine verschlüsselte Nachricht?", x: "Auf <b>„🔒 Verschlüsselte Nachricht – antippen und Schlüssel eingeben“</b> tippen und den Schlüssel eingeben, den dir der Absender gesagt hat. Das Handy merkt ihn sich für diesen Chat. Habt ihr einen Schlüsselbund, öffnet sie sich von selbst. <b>Schlüssel vergessen?</b> Dann frag den Absender – ohne Schlüssel kann sie niemand lesen.", los: () => zeige("nachrichten") },
  { id: "schluesselbund", sym: "🔑", t: "Was ist der Schlüsselbund?", x: "Damit schreibt ihr zu zweit verschlüsselt, <b>ohne Schlüssel einzutippen</b>: im Zweier-Chat oben <b>⋮ → „🔑 Schlüsselbund mit …“</b> → anlegen und die Datei per WhatsApp oder Signal schicken. Der Partner liest sie ein (Teilen → Club-App). Danach 🔒 an und senden – fertig.", los: () => zeige("nachrichten") },
  { id: "geheimagent", sym: "🕵️", t: "Warum läuft ein Mann mit Hut und Koffer über den Bildschirm?", x: "Das ist der <b>🕵️ Geheimagent</b> – er bringt verschlüsselte Nachrichten (🔒), egal welchen Boten du sonst gewählt hast. Vorher dreht sich kurz ein 🔑 Schlüssel. Nur bei 🏎️ Express kommt der Rennwagen. Ohne Bewegung: ⚙️ → „✨ Effekte“ → „✉️ Effekt beim Senden“ → Aus.", los: () => einstiegHin("effekte", "sendeEffektWahl") },
  { id: "versand-leiste", sym: "📝", t: "Wo sind Wichtig und Express geblieben?", x: "Über dem Schreibfeld: Sobald du etwas tippst, erscheint die Leiste <b>📝 Normal · ❗ Wichtig · 🏎️ Express</b>. Normal ist angehakt; Wichtig oder Express anhaken – auch beides. Immer zeigen: ⚙️ → „🔔 Benachrichtigungen“ → <b>„📝❗🏎️ Versand-Leiste immer zeigen“</b>.", los: () => einstiegHin("benachrichtigung", "setWichtigFrage") },
  { id: "teilen-ablagekorb", sym: "📥", t: "Wie schicke ich Fotos oder Dateien aus anderen Apps an den Club?", x: "In der Galerie, in WhatsApp, Mail oder im Dateimanager auf <b>Teilen → Köcheclub</b> tippen (Android, App installiert). Dann wählst du: <b>„💬 In einen Club-Chat …“</b> – gesendet wird erst mit ➤ – oder <b>„📥 In den Ablagekorb“</b>, dann legt Hansi es ins Fotoalbum, ins Archiv oder gibt es weiter. Am iPhone nimmst du im Chat die 📎." },
  { id: "schreibt-dir", sym: "✍️", t: "Was heißt oben „… schreibt dir gerade“?", x: "Jemand schreibt dir im Zweier-Chat gerade eine Nachricht (oder <b>diktiert</b> sie, oder nimmt eine <b>Sprachnachricht</b> auf), während du woanders in der App bist. Gleich kommt also etwas. Antippen öffnet den Chat." },
  { id: "tippton-aus", sym: "🔇", t: "Wie schalte ich das Tippgeräusch schnell aus?", x: "Im Chat in der kleinen Zeile über dem Schreibfeld auf den Lautsprecher <b>🔊</b> tippen – dann steht dort 🔇. Nochmal tippen schaltet die zuletzt gewählte Art wieder ein (Tastatur oder Schreibmaschine).", los: () => zeige("nachrichten") },
  { id: "graue-haken", sym: "✔️", t: "Warum hat meine Nachricht erst nur einen Haken?", x: "<b>Ein grauer Haken</b> = gesendet. <b>Zwei graue</b> kommen, sobald die Mitteilung auf dem anderen Handy erscheint oder seine App die Nachricht lädt. Bleibt es lange bei einem, ist das Handy aus, ohne Netz oder hat die Benachrichtigungen abgeschaltet. <b>Blau</b> = gelesen.", los: () => zeige("nachrichten") },
  { id: "erstattung-pdf", sym: "📄", t: "Kann ich meinen Erstattungsantrag ausdrucken?", x: "Ja – nach dem Einreichen bietet die App den Antrag auf dem <b>Club-Briefbogen</b> an: <b>📄 PDF speichern / teilen</b> oder <b>🖨️ Drucken</b>, mit Feldern für die Unterschriften. Ein PDF gibt es in jeder Druckvorschau der App.", los: () => zeige("erstattung") },
  { id: "vorschlag-sitzung-offen", sym: "📅", t: "Die nächste Sitzung hat noch kein Datum – kann ich trotzdem etwas vorschlagen?", x: "Ja. Beim Vorschlag unter „Für welchen Termin?“ <b>„📅 Nächste/Übernächste Sitzung – Datum noch offen“</b> wählen. Sobald die Sitzung im Kalender steht, ordnet die App den Vorschlag selbst zu.", los: () => zeige("vorschlaege") },
  { id: "wildwest", sym: "🤠", t: "Gibt es ein Thema mit Cowboys und Indianern?", x: "Ja – das Thema <b>🤠 Wilder Westen</b>: Tipi mit Lagerfeuer, Indianer und Häuptling (aus seiner Friedenspfeife steigt dein Vorname in Rauchschrift auf), Kakteen, Steppenläufer, Cowboys, Postkutsche, ein Duell und zum Schluss die große Büffelherde. Unter ⚙️ → „✨ Effekte“ → 🤠 Wilder Westen gibt es eine Vorschau.", los: () => einstiegHin("effekte", "jzWahl") },
  { id: "seifenblasen", sym: "🫧", t: "Gibt es ein Thema mit Seifenblasen?", x: "Ja – das Thema <b>🫧 Seifenblasen</b>: Kinder pusten Seifenblasen, die platzen und die Scheibe verschmieren, dicke Blasen wirken kurz wie ein Fischauge – und der Fensterputzer putzt alles wieder sauber. Unter ⚙️ → „✨ Effekte“ → 🫧 Seifenblasen gibt es eine Vorschau.", los: () => einstiegHin("effekte", "jzWahl") },
  { id: "baustelle", sym: "🚧", t: "Gibt es ein Thema mit Bagger und Sprengung?", x: "Ja – das Thema <b>🚧 Baustelle</b>: Ein gelber Radlader schaufelt Erde auf einen Kipplaster, seine Abgase schreiben deinen Vornamen, Bauarbeiter laufen durch – und zum Schluss sprengt das Sprengkommando den ganzen Kopf in die Luft. Unter ⚙️ → „✨ Effekte“ → 🚧 Baustelle gibt es eine Vorschau.", los: () => einstiegHin("effekte", "jzWahl") },
  { id: "graffiti", sym: "🎨", t: "Gibt es ein Thema mit Graffiti?", x: "Ja – das Thema <b>🎨 Graffiti</b>: Sprayer sprühen eine Mauer bunt an (einer von der Leiter, einer am Seil, einer sprüht deinen Vornamen), dann kommt die Polizei mit Blaulicht und alle hauen ab – und die Männer der Stadt Werne waschen mit dem Hochdruckreiniger alles wieder weg. Es läuft nur, wenn du es auswählst. Unter ⚙️ → „✨ Effekte“ → 🎨 Graffiti gibt es eine Vorschau.", los: () => einstiegHin("effekte", "jzWahl") },
  { id: "wueste", sym: "🐪", t: "Gibt es ein Thema mit Pyramiden und Pharao?", x: "Ja – das Thema <b>🐪 Wüste</b>: Pyramiden, Oase, Karawane, der Pharao auf seiner Sänfte und ein Flaschengeist aus der Lampe, der deinen Vornamen aus Goldstaub in den Himmel schreibt – zum Schluss ein Sonnenuntergang mit Sternen. Unter ⚙️ → „✨ Effekte“ → 🐪 Wüste gibt es eine Vorschau.", los: () => einstiegHin("effekte", "jzWahl") },
  // 2.508.0 KC-CLUB-HILFE-NACHTRAG-3: Fragen zu den neuen Möglichkeiten (nur Mitglieder-Funktionen)
  { id: "dienst-uebersicht", sym: "📊", t: "Wo sehe ich, wer wann beim Weihnachtsmarkt kann?", x: "Tippe in <b>🗓️ Dienstpläne</b>, in <b>„Mein Dienst“</b> oder in den Dienstwünschen auf <b>📊</b>. Die Übersicht zeigt deine Zeiten und die der Mitglieder, die ihre Zeiten freigegeben haben.", los: () => zeige("dienste") },
  { id: "tippgeraeusche", sym: "⌨️", t: "Kann ich hören, wenn jemand tippt?", x: "Ja – wenn die andere Person <b>„Andere sehen live, was ich tippe“</b> eingeschaltet hat. Unter ⚙️ → „🔔 Benachrichtigungen“ → <b>„⌨️ Tippgeräusche“</b> wählst du Tastatur oder Schreibmaschine.", los: () => einstiegHin("benachrichtigung", "setTippTon") },
  { id: "kachel-ecken", sym: "📐", t: "Können die Kacheln runder oder eckiger sein?", x: "Ja: ⚙️ → „✨ Effekte“ → <b>„📐 Ecken der Kacheln“</b> – den Regler nach links schieben macht sie eckig, nach rechts fast rund. <b>↺ Standard</b> stellt die normalen Ecken wieder her. Gilt für dieses Gerät.", los: () => einstiegHin("effekte", "setKachelEcken") },
  { id: "schatten", sym: "🌗", t: "Kann ich Knöpfe und Kacheln mit Schatten versehen?", x: "Ja: ⚙️ → „✨ Effekte“ → <b>„🌗 Schatten“</b> einschalten und unter <b>„🌗 Schatten einstellen“</b> Stärke (leicht bis sehr kräftig), Farbe (automatisch, Schwarz, Braun, Weinrot, Blau, Grün, Gold oder eine eigene) und Position (unten, unten rechts/links, oben oder rundum) wählen. Gilt für dieses Gerät.", los: () => einstiegHin("effekte", "setSchatten") },
  { id: "kopf-effekt", sym: "🎪", t: "Kann der Kopf anders zugehen als mit der Jalousie?", x: "Ja: ⚙️ → „✨ Effekte“ → <b>„🪟 Anderer Effekt beim Einrollen des Kopfes“</b> – Lamellenvorhang, Climber, Theatervorhang, Servierglocke, Marktbude, Automatisch oder passend zum Thema. <b>▶ Ausprobieren</b> zeigt ihn sofort.", los: () => einstiegHin("effekte", "setKopfEffekt") },
  { id: "geburtstag-vogel", sym: "🎁", t: "Warum fliegt oben ein Vogel mit einem Paket?", x: "Dann hast du Geburtstag – oder hattest ihn in den letzten 5 Tagen! 🎂 Das Paket platzt, ein Blumenstrauß und „Happy Birthday“ erscheinen. Das Lied spielt nur am Geburtstag selbst (oder einmal nachträglich, wenn du die App erst später öffnest). Hat der Club dir eine Geburtstagskarte geschickt, öffnet <b>„Karte öffnen“</b> sie – dort kannst du dich auch bei allen bedanken. Die anderen Mitglieder sehen den Vogel nicht, sie bekommen nur den Hinweis auf die Karte zum Unterschreiben. Abschalten: ⚙️ → „✨ Effekte“ → <b>„🎁 Geburtstags-Vogel“</b>.", los: () => einstiegHin("effekte", "setGbVogel") },
  { id: "vorschlag-aendern", sym: "✏️", t: "Wie ändere ich meinen Vorschlag?", x: "Bei <b>🗳️ Vorschläge</b> an deinem offenen Vorschlag auf <b>„✏️ Bearbeiten“</b> tippen – Thema, Beschreibung, Termin und Anlagen lassen sich ändern.", los: () => zeige("vorschlaege") },
  { id: "protokoll-drucken", sym: "🖨️", t: "Wie drucke ich ein Protokoll?", x: "Protokoll öffnen und auf <b>„🖨️ Drucken / PDF“</b> tippen. Über das Teilen-Menü geht es auch als PDF.", los: () => zeige("protokolle") },
  { id: "link-vorschau", sym: "🔗", t: "Warum steht unter meinem Link eine Karte mit Bild?", x: "Das ist die <b>Link-Vorschau</b>: Die App holt zu einem Link Titel, kurzen Text und Bild der Seite – wie bei WhatsApp. Vor dem Senden kannst du sie mit <b>✖</b> an der Karte weglassen. Manche Seiten erlauben keine Vorschau, dann kommt nur der Link." },
  // 2.344.0 KC-CLUB-HILFE-NACHTRAG: häufige Fragen zu den neuen Möglichkeiten
  { id: "video-stimme", sym: "🗣️", t: "Die Stimme in den Videos klingt komisch – kann ich eine andere nehmen?", x: "Ja! Tippe im laufenden Video oben auf <b>🗣️</b> oder unten in der Liste der Erklär-Videos auf <b>🗣️ Stimme &amp; Tempo</b>. Mit <b>▶ Probe</b> hörst du jede Stimme, dann tippst du deine an. Besonders gut klingen die <b>⬇️ Stimmen zum Herunterladen</b> – ein Tipp lädt sie aufs Gerät. Auch das Tempo stellst du dort ein. Ist keine gut, steht dort, wie du eine bessere Stimme ins Handy lädst.", los: () => stimmenWahl() },
  { id: "video-verweis", sym: "🎬", t: "Das Video zeigt am Ende ein anderes Video an – was jetzt?", x: "Zu manchen Themen gibt es ein eigenes Erklär-Video, zum Beispiel zu Farben und Themen oder zum Eselsohr. Das Video läuft dabei ganz normal zu Ende – erst auf der Schlusskarte steht dann <b>🎬 Dazu gibt es ein eigenes Video</b>. <b>▶</b> mit dem Namen spielt es sofort ab. <b>⏰ Später</b> merkt es dir mit 📌 – in der Liste der Erklär-Videos ist es schon angehakt. <b>🔕 Nicht mehr fragen</b> schaltet den Hinweis ab; wieder an geht es unten in der Liste der Erklär-Videos." },
  { id: "aussehen", sym: "🎨", t: "Wie passe ich das Aussehen der App an?", x: "Am schnellsten mit einem <b>🎭 Thema</b>: ⚙️ → „🎨 Darstellung“ → Themen – ein Tipp stellt Farben, Bild im Kopf, Sende-Effekt und Schrift passend ein. Einzeln geht es auch: Farbdesign, Tag/Nacht, große Schrift (Darstellung) sowie Jahreszeiten-Bild, Deko an der Leiste und Effekte (⚙️ → „✨ Effekte“). Das Erklär-Video „🎨 Meine App nach meinem Geschmack“ zeigt alles.", los: () => rgListeAbspielen(["anpassen"]) },
  { id: "kopf-ruhig", sym: "🍂", t: "Warum bewegt sich oben im Kopf nichts?", x: "Dann ist entweder <b>„🍂 Jahreszeiten im Kopf“</b> aus (⚙️ → „✨ Effekte“), <b>„✨ Animierte Knöpfe“</b> aus – oder der <b>🐢 Sparmodus</b> hat sich eingeschaltet (⚙️ → „🎨 Darstellung“) – oder du hast 3 Minuten nichts angetippt: Dann ruht alles, um Akku zu sparen; einmal tippen, und es bewegt sich wieder. Tippst du in den Effekten eine Vorschau an, sagt die App dir den Grund und schaltet mit einem Tipp wieder ein.", los: () => einstiegHin("effekte", "jzWahl") },
  { id: "raetsel", sym: "🧩", t: "Wie spiele ich das Rätsel?", x: "Eselsohr unten rechts am Kopf doppelt antippen → Reiter <b>🧩 Rätsel</b>. Das Bild wird schärfer – erkannt? <b>Roten Buzzer</b> drücken und einen der 6 Tipps wählen. Das <b>🏆 Wochen-Rätsel</b> zählt für die Club-Bestenliste.", los: () => esOeffnen("raetsel") },
  { id: "nachricht", sym: "💬", t: "Wie schreibe ich jemandem eine Nachricht?", x: "Tippe auf <b>💬 Nachrichten</b> und dann auf <b>„＋ Neu“</b>. Wähle das Mitglied aus, schreib deinen Text und tippe auf Senden. Schneller geht es bei <b>👥 Mitglieder</b>: bei der Person auf die Sprechblase <b>💬</b> tippen.", los: () => zeige("nachrichten") },
  { id: "gruppen-admin", sym: "👑", t: "Was ist ein Gruppen-Admin?", x: "Der <b>👑 Gruppen-Admin</b> verwaltet eine Gruppe: Name und Symbol ändern, Mitglieder dazunehmen oder entfernen, die Gruppe löschen. Das ist, wer sie angelegt hat – und jeder, den er unter <b>✏️ Gruppe bearbeiten</b> mit <b>👑</b> dazu macht." },
  { id: "gruppe", sym: "👥", t: "Wie lege ich eine Gruppe an?", x: "Bei <b>💬 Nachrichten</b> auf <b>„👥 Gruppe“</b> tippen. <b>Name &amp; Symbol</b> wählen, bei <b>„Wer ist dabei?“</b> die Mitglieder anhaken und <b>„👥 Gruppe anlegen“</b> tippen.", los: () => zeige("gruppe") },
  { id: "foto-schicken", sym: "📷", t: "Wie schicke ich ein Foto im Chat?", x: "Im Chat unten auf die <b>Büroklammer 📎</b> bzw. das Kamera-Symbol tippen, Foto wählen oder aufnehmen und senden. Für alle sichtbar wird ein Foto im <b>📷 Fotoalbum</b> (dort <b>„＋ Neu“</b>).", los: () => zeige("nachrichten") },
  { id: "foto-album", sym: "📷", t: "Wie lade ich Fotos ins Fotoalbum?", x: "Tippe auf <b>📷 Fotoalbum</b> und dann auf <b>„＋ Neu“</b>. <b>🖼️ Aus der Galerie</b> oder <b>📷 Kamera</b>, ein Thema wählen und <b>⬆️ Hochladen</b>. Die App fragt noch, ob <b>💾 Platzsparend</b> oder in normaler Größe. Mit <b>„☑️ Auswählen“</b> legst du Bilder in ein eigenes Album, z. B. „Weihnachtsmarkt“. Videos lädst du oben unter <b>🎬 Videos</b> hoch.", los: () => zeige("fotos") },
  { id: "zusagen", sym: "✅", t: "Wie sage ich für einen Termin zu oder ab?", x: "Bei <b>📅 Termine</b> den Termin antippen und <b>✅ Ich komme</b>, <b>❓ Vielleicht</b> oder <b>❌ Kann nicht</b> wählen. Nochmal antippen nimmt die Antwort zurück.", los: () => zeige("termine") },
  { id: "termin-neu", sym: "📅", t: "Wie trage ich einen eigenen Termin ein?", x: "Bei <b>📅 Termine</b> auf <b>„＋ Neu“</b> tippen. Eigene Termine siehst nur du – außer du teilst sie selbst. Mit einer <b>Terminanfrage</b> fragst du andere Mitglieder, ob sie Zeit haben.", los: () => zeige("termine") },
  { id: "naechstes-treffen", sym: "📅", t: "Wann ist das nächste Treffen?", x: "Das nächste Treffen ist der erste Punkt im <b>📣 Info-Laufband</b> oben auf der Startseite – dort sagst du mit <b>✔ Zusagen</b> oder <b>✖</b> gleich zu oder ab. Alle Termine findest du unter <b>📅 Termine</b> – als Liste oder Kalender.", los: () => zeige("termine") },
  { id: "mitfahren", sym: "🚗", t: "Wie finde ich eine Mitfahrgelegenheit?", x: "Erst beim Termin <b>✅ Ich komme</b> tippen – danach kannst du eine <b>Mitfahrt suchen oder anbieten</b>.", los: () => zeige("termine") },
  { id: "anrufen", sym: "📞", t: "Wie rufe ich ein Mitglied an?", x: "Bei <b>👥 Mitglieder</b> die Person antippen. Hat sie ihre Nummer freigegeben, kannst du direkt anrufen. Sonst schreib ihr eine Nachricht mit <b>💬</b>.", los: () => zeige("mitglieder") },
  { id: "online", sym: "🟢", t: "Wer ist gerade in der App?", x: "Bei <b>👥 Mitglieder</b> zeigt ein <b>grüner Punkt</b>, wer gerade online ist. Mit der Hand <b>👋</b> kannst du dort anklopfen. Auf Wunsch sagt die App sogar an, wer gerade reinkommt (⚙️ → 🔔 Töne).", los: () => zeige("mitglieder") },
  // 2.396.0 KC-CLUB-HILFE-NEUHEITEN: Express, Zurückholen, Favoriten, Später senden
  // KC-CLUB-AUTOANTWORT (Wunschliste #101, 23.11.2026)
  { id: "autoantwort", sym: "🤖", t: "Kann die App automatisch antworten, wenn ich nicht da bin?", x: "Ja – mit der <b>🤖 Autoantwort</b>: In <b>💬 Nachrichten</b> oben auf <b>🤖</b> tippen (rot und pulsierend = an, nochmal tippen = aus). <b>Lange drücken</b> öffnet die Einstellungen: eigener Text oder Vorlage, Zeitraum von–bis und „auch automatisch, solange mein Status Urlaub, krank oder nicht erreichbar ist“. Sie antwortet nur in <b>Einzelchats</b>, höchstens <b>einmal in 12 Stunden</b> je Person und ist mit <b>🤖 Autoantwort</b> gekennzeichnet.", los: () => zeige("nachrichten") },
  { id: "express", sym: "🏎️", t: "Wie schicke ich eine Express-Nachricht – und wie viele darf ich?", x: "Im Chat über dem Schreibfeld <b>🏎️ Express</b> anhaken, dann senden. Sie kommt <b>sofort</b> an – auch nachts und bei stummem Chat – und beim Empfänger geht ein Fenster auf. Unter deiner Nachricht siehst du <b>„angekommen um …“</b> und <b>„gelesen um …“</b>. Pro Tag gehen <b>5 Express-Sendungen</b>; neben Express steht, wie viele du schon hattest (z. B. <b>2/5</b>).", los: () => zeige("nachrichten") },
  { id: "zurueckholen", sym: "↩️", t: "Ich habe mich vertippt – kann ich die Nachricht zurückholen?", x: "Ja, solange sie noch <b>niemand gelesen</b> hat: Nachricht antippen (am PC: rechte Maustaste) → <b>„↩️ Zurückholen und ändern“</b>. Sie verschwindet bei allen und steht wieder in deinem Schreibfeld – verbessern und neu senden. Ist sie schon gelesen, kannst du sie noch <b>✏️ bearbeiten</b>.", los: () => zeige("nachrichten") },
  { id: "favoriten", sym: "⭐", t: "Wie lege ich Favoriten an?", x: "Am einfachsten in <b>👥 Mitglieder</b>: beim Mitglied auf den Stern <b>☆</b> tippen – er wird gelb ⭐. Oder in <b>💬 Nachrichten</b> rechts am Chat auf <b>⋯</b> tippen → <b>„⭐ Als Favorit“</b>. Es ist <b>derselbe Stern</b>: Er erscheint in der Mitgliederliste und bei den Chats unter <b>⭐ Favoriten</b>. Nochmal tippen nimmt ihn weg.", los: () => { zeige("nachrichten"); uhFavAnsicht(true); } },
  { id: "ausweis", sym: "🪪", t: "Wo ist mein Ausweis-QR für Kasse und Stechuhr?", x: "Auf der Startseite neben <b>Schnellzugriff</b> auf <b>QR</b> tippen – oder <b>Meins → 🪪 Mein Ausweis-QR</b>. Darin steht deine <b>Mitgliedsnummer</b>, wie auf dem Plastik-Ausweis. Vor den Scanner an der Kasse oder Stechuhr halten, Bildschirm hell stellen.", los: () => ausweisZeigen() },
  { id: "spaeter", sym: "⏰", t: "Kann ich eine Nachricht später senden lassen?", x: "Ja: Nachricht schreiben, unten auf <b>⏰</b> tippen, Zeit wählen (z. B. morgen 8 Uhr) und wie oft (einmal, jeden Tag, jeden Montag …). Bis dahin steht sie blass im Chat – nur du siehst sie.", los: () => zeige("nachrichten") },
  { id: "zettel", sym: "📌", t: "Wie hänge ich einen Zettel an die Pinnwand?", x: "Tippe auf <b>📌 Pinnwand</b> und dann auf <b>„＋ Zettel“</b>. Text schreiben (oder 🎤 sprechen) und aufhängen. Auf Zettel anderer antwortest du mit Emojis.", los: () => zeige("pinnwand") },
  { id: "hilfe-suchen", sym: "🙋", t: "Ich brauche Hilfe von anderen – was tun?", x: "Unter <b>🤝 Helfen &amp; Leihen</b> → <b>🙋 Wer kann helfen?</b> mit <b>„＋ Neu“</b> einen Hilfe-Aufruf anlegen. Du wählst, ob er an die Pinnwand kommt, per Push oder per E-Mail rausgeht.", los: () => zeige("helfen") },
  { id: "leihen", sym: "📦", t: "Wie leihe ich etwas vom Club aus?", x: "Unter <b>🤝 Helfen &amp; Leihen</b> → <b>📦 Ausleihen</b> reservierst du Club-Sachen wie den Pavillon für deinen Tag.", los: () => zeige("helfen") },
  { id: "boerse", sym: "🛍️", t: "Wie biete ich privat etwas an oder suche etwas?", x: "Unter <b>🤝 Helfen &amp; Leihen</b> → <b>🛍️ Börse</b> mit <b>„＋ Neu“</b>: Biete oder Suche wählen, gern mit Foto. Ein Angebot bleibt 30 Tage stehen.", los: () => hlStart("boerse") },
  { id: "vorschlag", sym: "🗳️", t: "Wie mache ich einen Vorschlag für den Club?", x: "Bei <b>🗳️ Vorschläge</b> auf <b>„＋ Neu“</b> tippen und deine Idee beschreiben – die anderen können abstimmen.", los: () => zeige("vorschlaege") },
  { id: "dienstwunsch", sym: "📝", t: "Wie trage ich meine Dienstwünsche ein?", x: "Tippe auf <b>🗓️ Mein Dienst</b> → <b>„📝 Wünsche eintragen“</b> (in der einfachen und der erweiterten Ansicht gleich). Twinkey führt dich Tag für Tag durch: wann du kannst, wann lieber nicht. Gespeichert wird es für die Dienstplanung.", los: () => dwOeffnen() },
  { id: "dienstplan", sym: "🗓️", t: "Wo sehe ich den Dienstplan?", x: "Unter <b>🗓️ Dienstpläne</b> – Woche für Woche. Mit <b>‹ Woche</b> / <b>Woche ›</b> blätterst du, <b>„Heute“</b> springt zurück.", los: () => zeige("dienste") },
  { id: "protokoll", sym: "📄", t: "Wo finde ich die Protokolle?", x: "Unter <b>📄 Protokolle</b>. Neue sind markiert, bis du sie geöffnet hast. Ältere stehen auch im <b>🗄️ Archiv</b> nach Jahren.", los: () => zeige("protokolle") },
  { id: "archiv", sym: "🗄️", t: "Wo finde ich alte Sachen und meinen Ordner?", x: "Im <b>🗄️ Archiv</b>: je Thema ein Ordner, dazu Termine, Protokolle und Fotos nach Jahren, <b>Chronik &amp; Presse</b> zum Blättern – und dein <b>eigener Ordner</b>, den nur du siehst.", los: () => zeige("archiv") },
  { id: "handbuch", sym: "📚", t: "Gibt es eine Anleitung zum Lesen oder Drucken?", x: "Ja – unter <b>📚 Meine Dokumente</b> liegt die <b>Bedienungsanleitung</b> der Club-App. Dort kannst du sie lesen, drucken oder teilen.", los: () => zeige("dokumente") },
  { id: "geld", sym: "💶", t: "Wie bekomme ich ausgelegtes Geld zurück?", x: "Über <b>💶 Erstattung</b>: Fahrtkosten (die Kilometer rechnet die App aus), Einkauf, Parkgebühren, Kraftstoff (nur Miet- oder Clubfahrzeug), Kaution oder sonstige Auslagen eintragen, je Position angeben, ob ein Bon da ist (Foto, Papier oder nein), abschicken. Kassenwart und Clubsprecher bekommen den Antrag per Mail, du eine Kopie.", los: () => zeige("erstattung") },
  { id: "adresse", sym: "✏️", t: "Ich bin umgezogen – wie melde ich die neue Adresse?", x: "Tippe auf <b>✏️ Meine Daten haben sich geändert</b> (Register „Meins“) und dann auf <b>Neue Anschrift</b>. Die Meldung geht von selbst an die Richtigen im Club.", los: () => aeStart() },
  { id: "status", sym: "🙂", t: "Wie zeige ich, dass ich im Urlaub oder krank bin?", x: "Mit <b>„Mein Status“</b> oben auf der Startseite: z. B. 🏖️ Urlaub oder 🤒 krank wählen – die anderen sehen es bei deinem Namen.", los: () => statusBlatt() },
  { id: "geburtstag", sym: "🎂", t: "Wie gratuliere ich zum Geburtstag?", x: "Hat heute jemand Geburtstag, steht es vorn in der <b>Laufschrift</b> der Startseite – mit dem Knopf <b>„💬 Gratulieren“</b>. Ein Tipp, und der Glückwunsch steht schon im Chat; du musst nur noch senden. An der Pinnwand hängt dazu ein Geburtstags-Zettel.", los: () => hzZuEintrag("h:geburtstag_laufband") }, // KC-CLUB-HILFE-4820
  { id: "notfall", sym: "🆘", t: "Was mache ich im Notfall?", x: "Tippe auf <b>🆘 SOS</b>: oben stehen die <b>Notrufnummern</b> (112, 110) zum Anrufen, mit <b>📍 Wo bin ich?</b> siehst du deinen Standort zum Durchgeben. Bei Lebensgefahr immer zuerst <b>112</b> anrufen.", los: () => zeige("sos") },
  { id: "standort", sym: "📍", t: "Wie teile ich meinen Standort?", x: "Unter <b>📍 Standorte</b> oben auf <b>„📍 Teilen“</b> tippen und die Dauer wählen. Danach verschwindet dein Standort von selbst.", los: () => zeige("standort") },
  { id: "spielen", sym: "🎲", t: "Wie spiele ich gegen andere Mitglieder?", x: "Unter <b>🎲 Spiele</b> dein Spiel wählen und <b>👥 Gegen Mitglieder</b> tippen. Jemanden herausfordern – ihr zieht abwechselnd, du bekommst Bescheid, wenn du dran bist.", los: () => spStart() },
  { id: "diktieren", sym: "🎤", t: "Kann ich sprechen statt tippen?", x: "Ja – überall, wo ein <b>🎤</b> im Feld steht: antippen, sprechen, fertig. Im Chat gibt es dazu Sprachnachrichten." },
  { id: "kosten", sym: "💚", t: "Kostet die Club-App etwas?", x: "Nein. Die Köcheclub-App ist für alle Mitglieder <b>kostenlos</b> – ohne Werbung und ohne Abo." },
  { id: "daten", sym: "🔒", t: "Sind meine Daten sicher? Wer sieht was?", x: "Deine Daten sieht nur der Club. Was andere Mitglieder von dir sehen (z. B. Telefonnummer, „zuletzt da“), stellst du selbst unter <b>⚙️ Einstellungen</b> → Privatsphäre ein.", los: () => zeige("einstellungen") },
  { id: "update", sym: "🔄", t: "Wie bekomme ich die neueste Version?", x: "Die App holt Neuerungen von selbst. Steht oben ein Hinweis auf eine neue Version, einfach antippen. Hängt etwas, die App einmal ganz schließen und neu öffnen." },
  { id: "ruhe", sym: "🌙", t: "Wie stelle ich ein, dass mich nachts nichts stört?", x: "Unter <b>⚙️ Einstellungen</b> bei <b>„Nicht stören“</b> die Ruhezeit einschalten (z. B. 22–7 Uhr). In der Zeit kommt kein Push – was du verpasst, bekommst du danach gesammelt. Auch die Uhr zur vollen Stunde (Kuckuck, Big Ben …) bleibt dann still.", los: () => zeige("einstellungen") },
  { id: "feedback", sym: "💭", t: "Wie melde ich einen Fehler oder einen Wunsch?", x: "Unter <b>💭 Feedback</b> aufschreiben, was stört oder fehlt – es geht direkt an Hansi.", los: () => zeige("feedback") },
  { id: "mitglied-fragen", sym: "👥", t: "Kann ich auch andere Mitglieder etwas fragen?", x: "Ja – bei <b>🧑‍🍳 Frag Twinkey</b> auf <b>„👥 Lieber ein Mitglied fragen“</b> tippen. Frage schreiben (oder 🎤 sprechen), <b>alle</b> oder einzelne Mitglieder anhaken und wählen, wie die Frage ankommt: 📱 Club-App, 🔔 Push oder ✉️ E-Mail. Die Antworten siehst du bei Twinkey unter <b>„👥 Deine Fragen an Mitglieder“</b>. Wirst du selbst gefragt, antwortest du dort unter <b>„❓ Fragen an dich“</b> – oder tippst „🤷 Ich weiß es nicht“, „🔎 Ich recherchiere“ oder „🚫 Bitte nicht mehr fragen“.", los: () => mfFormular() },
  // 2.252.0 KC-CLUB-TWINKEY-BILD (Fund Hansi: Wilfried fragte „Kochbild“ – Twinkey kannte es nicht): eigenes Bild / Koch-Figur
  { id: "mein-bild", sym: "🧑‍🍳", t: "Wie bekomme ich ein Kochbild (Koch-Figur) statt meiner Buchstaben?", nur: () => frei("avatar"),
    x: "Im Register <b>Meins</b> auf <b>„🧑‍🍳 Mein Bild“</b> tippen. Unter <b>„🙂 Einfache Figuren“</b> (oder, sobald freigeschaltet, <b>„👑 Hochwertige Figuren“</b>) eine Koch-Figur antippen – oben siehst du sie groß – und <b>„✅ Übernehmen“</b>. Dein Bild erscheint bei den Mitgliedern, im Chat und bei „Wer ist online“. Mit <b>„Kein Bild“</b> hast du wieder deine Buchstaben.", los: () => avWahl() },
  // 2.415.0 KC-CLUB-AVATAR-HILFE: hochwertige Avatare, Schmuck, eigene Brille
  { id: "avatar-hochwertig", sym: "👑", t: "Was sind die hochwertigen Avatare?", nur: () => frei("avatar") && frei("avatar_premium"),
    x: "36 neue Koch-Figuren – 18 Köchinnen, 18 Köche – mit Licht und Schatten gezeichnet, jung und älter, mit Schmuck, Brillen, Mützen und vielen Kochjacken. Du findest sie in <b>„🧑‍🍳 Mein Bild“</b> unter <b>„👑 Hochwertige Figuren“</b>. Jede kannst du mit <b>„✏️ Bearbeiten“</b> anpassen. Deine bisherige Figur bleibt, bis du eine andere wählst.", los: () => avWahl() },
  { id: "avatar-schmuck", sym: "💎", t: "Kann meine Figur Ohrringe, Kette oder Piercing tragen?", nur: () => frei("avatar") && frei("avatar_baukasten"),
    x: "Ja: In <b>„🧑‍🍳 Mein Bild“</b> → <b>„🧩 Individuell anpassen“</b> auf <b>Ohrringe</b>, <b>Halskette</b> oder <b>Piercing</b> tippen – du landest direkt bei der Auswahl. Jede Möglichkeit siehst du als kleines Bild an deiner Figur. Zum Schluss <b>„💾 Speichern“</b>.", los: () => avBauen(undefined, "26") },
  { id: "avatar-brille", sym: "👓", t: "Kann ich meine eigene Brille verwenden?", nur: () => frei("avatar") && frei("avatar_baukasten"),
    x: "Im Baukasten gibt es viele Brillen – rund, eckig, randlos, Panto, Browline, Sonnenbrille und mehr, in vielen Farben. Ist deine nicht dabei, <b>mach ein Foto von deiner Brille und schick es an Hansi</b>: Sie wird als eigene Form nachgezeichnet – so ist „randlos“ nach Hansis Foto entstanden.", los: () => avBauen(undefined, "5") },
  { id: "figur-bauen", sym: "🧩", t: "Wie stelle ich meine Koch-Figur selbst zusammen oder ändere sie?", nur: () => frei("avatar") && frei("avatar_baukasten"),
    x: "In <b>„🧑‍🍳 Mein Bild“</b> auf <b>„🧩 Selbst zusammenstellen“</b> tippen – oder erst eine Figur antippen und dann <b>„✏️ Bearbeiten“</b>. Oben bringen dich die Kacheln direkt zur richtigen Stelle. Teil für Teil wählen: Koch oder Köchin, Haare, Kopfbedeckung (auch Nikolausmütze, Cowboyhut, Krone …), Bart, Gesicht, Brille, Schmuck, Kochjacke, Schürze, Hintergrund – und, sobald freigeschaltet, den Stil: klassisch oder hochwertig. Oben siehst du alles sofort. Zum Schluss <b>„💾 Speichern“</b>.", los: () => avBauen() },
  // 18.10.2026 KC-CLUB-HILFE-AKTUELL: Fragen zu den neuen Funktionen
  { id: "sonderstunden-melden", sym: "★", t: "Wie melde ich Sonderstunden von einem Einsatz?", x: "Unter <b>📝 Dienstwunsch</b> hilft dir Twinkey: <b>„Sonderstunden melden“</b> wählen, dann Einsatz, Tag, Zeit von zuhause bis zuhause, Tätigkeit und wer noch dabei war. Den Stand siehst du in <b>🗓️ Mein Dienst</b> → „★ Sonderstunden“.", los: () => mdStart() },
  { id: "wer-gelesen", sym: "✔️", t: "Wer hat meine Nachricht schon gelesen?", x: "Tipp im Chat auf die <b>Haken</b> an deiner Nachricht: Du siehst „Gelesen von“ (blaue ✓✓) und „Zugestellt an“ (graue ✓✓) mit Uhrzeit sowie „Noch nicht zugestellt“.", los: () => zeige("nachrichten") },
  { id: "kuckuck-still", sym: "🔊", t: "Warum höre ich den Kuckuck nicht?", x: "Das Handy gibt den Ton erst frei, wenn du in der App einmal getippt hast. Tipp zur vollen Stunde auf <b>„🔊 Antippen – der Kuckuck ruft …“</b>, dann ruft er hörbar. Während deiner Ruhezeit bei „Nicht stören“ (⚙️ Einstellungen) bleibt er absichtlich still – ohne Ruhezeit ruft er auch nachts. Ein- und ausschalten: ⚙️ → ✨ Effekte → „🕰️ Uhr zur vollen Stunde“.", los: () => einstiegHin("effekte", "setKuckuck") },
  // 2.300.0 KC-CLUB-RUECKSEITE-HILFE: Fragen zur Rückseite (Eselsohr)
  { id: "eselsohr", sym: "📄", t: "Was ist das Eselsohr am Kopf?", nur: () => esAn(), x: "Die umgeknickte Ecke unten rechts am grünen Kopf. <b>Doppelt tippen</b> – der Kopf dreht sich um: 🖼️ Diashow, 🖍️ Tafel, 📋 Flipchart, 🕰️ Uhr, 🎭 Bühne und 🪞 Spiegel. Nochmal doppelt tippen dreht zurück.", los: () => esOeffnen(null) },
  { id: "skizze", sym: "📋", t: "Wo kann ich etwas skizzieren oder aufmalen?", x: "Auf der Rückseite des Kopfes: <b>🖍️ Tafel</b> oder <b>📋 Flipchart</b> (umblättern, kariert oder liniert). Mit <b>„📤 Sichern“</b> ins Archiv oder als Nachricht.", los: () => esOeffnen("flip") },
  { id: "buehne", sym: "🎭", t: "Wie mache ich mit Twinkey Bewegung zu Musik?", x: "Kopf umdrehen (doppelt aufs Eselsohr) → <b>🎭 Bühne</b>: im Sitzen, im Stehen oder mit Küchenhelfern wählen, Dauer einstellen, <b>„▶️ Vorhang auf!“</b>. Twinkey turnt vor und feuert dich an.", los: () => esOeffnen("buehne") },
  { id: "buehne-laut", sym: "🎚️", t: "Die Musik oder Twinkeys Stimme ist zu laut oder zu leise", x: "Auf der Bühne: <b>rechts</b> der Regler für die Musik, <b>links</b> für die Stimme – hochziehen = lauter, runter = leiser. Unten aufs Symbol tippen = stumm, nochmal = wieder an.", los: () => esOeffnen("buehne") },
  { id: "grosse-uhr", sym: "🕰️", t: "Gibt es eine große Uhr?", x: "Ja – auf der Rückseite des Kopfes unter <b>🕰️ Uhr</b>: digital grün, Fallblatt mit Datum, Bahnhofsuhr oder groß &amp; klar.", los: () => esOeffnen("uhr") },
  { id: "diashow", sym: "🖼️", t: "Kann ich die Fotos als Diashow ansehen?", x: "Ja – am einfachsten im <b>📷 Fotoalbum</b> oben auf <b>„▶️ Diashow“</b>: 🎵 Musik an oder aus, Album antippen, los geht's. Oder Kopf umdrehen (doppelt aufs Eselsohr) → <b>🖼️ Diashow</b>. Aufs Foto tippen blendet alles andere aus; mit <b>🔇/🎵</b> läuft unser Club-Song dazu.", los: () => esOeffnen("dia") },
  { id: "spiegel", sym: "🪞", t: "Gibt es einen Spiegel mit Kamera?", x: "Ja – Kopf umdrehen (doppelt aufs Eselsohr) → <b>🪞 Spiegel</b> → <b>„📷 Kamera an“</b>. Mit „🐹 Pausbäckchen“ wird’s lustig. Nichts wird gespeichert oder verschickt.", los: () => esOeffnen("spiegel") }, // 2.314.0
  { id: "kachel_vorschlag_aus", sym: "💡", t: "Wie schalte ich die Vorschläge zur Startseite ab?", x: "Im Vorschlags-Fenster <b>„🔕 Keine Vorschläge mehr“</b> tippen – oder unter ⚙️ → „🧩 Startseite &amp; Ansicht“ den Schalter <b>„💡 Vorschläge zur Startseite“</b> ausschalten. Dort löscht <b>„🧹 Gemerktes löschen“</b> auch alles, was die App sich gemerkt hat.", los: () => suEinstellung("setKachelVorschlag") },
  { id: "einladung", sym: "🎭", t: "Wie schalte ich die Frage nach der Bewegungseinheit ab?", x: "Im Fenster <b>„🔕 Nicht mehr fragen“</b> tippen – oder unter ⚙️ → „🧩 Startseite &amp; Ansicht“ den Schalter <b>„🎭 Twinkey lädt zur Bewegung ein“</b> ausschalten.", los: () => suEinstellung("setBwEinladung") },
  { id: "ueber-twinkey", sym: "🧑‍🍳", t: "Wer ist Twinkey?", x: "Ich bin Twinkey, der Helfer der Köcheclub-App – früher waren auch viele von uns Küchenchefs. Frag mich in deinen Worten. Weiß ich etwas nicht, recherchiere ich und du bekommst die Antwort später." },
  // 3.33.0 KC-CLUB-HILFE-3330 (Wunsch Hansi 26.11.2026): Fragen zu den Neuheiten 2.955.0–3.32.0
  { id: "karte-schicken", sym: "💌", t: "Wie schicke ich jemandem eine Karte – Gute Besserung, Geburtstag oder Danke?", x: "Beim Mitglied auf <b>„💌 Karte schicken“</b> tippen: Anlass, Motiv und Spruch wählen (oder eigener Text), dann <b>„💬 In …s Chat legen“</b> und ➤ – oder <b>🖨️ Drucken</b>.", los: () => hzZuEintrag("h:karten_baukasten") },
  { id: "karte-unterschreiben", sym: "👥", t: "Wie unterschreibe ich die gemeinsame Karte vom Club?", x: "Auf die Frage beim Öffnen <b>„Ja, zur Karte“</b> tippen (oder die goldene Zeile im Info-Laufband), dann <b>„👆 Hier tippen – mit Name und Gesicht unterschreiben“</b>.", los: () => hzZuEintrag("h:karte_gemeinsam") },
  { id: "fuer-dich", sym: "📌", t: "Was bedeutet die Zeile „📌 Für dich“ oben im Chat?", x: "Dort sammelt die App, was in diesem Chat auf dich wartet – Fragen an dich, Umfragen, Aufgaben, Fotos fürs Album. Antippen zeigt die Liste, <b>✕</b> blendet sie aus. Abschalten: ⚙️ → „✨ Kluge Helfer im Chat“.", los: () => hzZuEintrag("h:kluge_helfer") },
  { id: "nachricht-erinnern", sym: "⏰", t: "Kann mich die App später an eine Nachricht erinnern?", x: "Ja: Nachricht antippen → <b>⏰ Erinnern</b> – heute Abend, morgen früh oder Wunschzeit. Dann kommt eine Push und bringt dich genau zu dieser Nachricht.", los: () => hzZuEintrag("h:kh_erinnern") },
  { id: "lieber-whatsapp", sym: "📱", t: "Jemand liest lieber WhatsApp – muss ich alles doppelt schreiben?", x: "Nein: Hat er <b>„📱 Ich lese lieber WhatsApp“</b> eingeschaltet, öffnet sich beim Senden im Einzelchat WhatsApp mit deinem Text – nur noch Senden.", los: () => hzZuEintrag("h:wa_lieber") },
  { id: "whatsapp-holen", sym: "📋", t: "Wie bekomme ich eine WhatsApp-Nachricht in die Club-App?", x: "In WhatsApp lange drücken → <b>Kopieren</b> → in der Club-App ins Schreibfeld einfügen. Oder in WhatsApp <b>Teilen → Köcheclub</b> (Android, App installiert): Chat wählen, dann mit ➤ senden – das geht auch mit Fotos und Dateien.", los: () => hzZuEintrag("h:wa_holen") },
  { id: "gruppe-vorhanden", sym: "👥", t: "Warum fragt die App, ob ich in eine schon vorhandene Gruppe schreiben will?", x: "Weil es schon einen Chat mit <b>genau diesen Personen</b> gibt. <b>„💬 Ja, dort schreiben“</b> hält alles an einem Ort – oder du machst trotzdem einen neuen Chat auf.", los: () => hzZuEintrag("h:chat_vorhanden") },
  { id: "foto-speichern", sym: "🖼️", t: "Wie speichere ich ein Foto aus dem Chat auf meinem Handy?", x: "Foto antippen – es öffnet sich groß. Darunter <b>⬇️ Auf dem Gerät speichern</b> (oder 📤 Teilen / Weiterleiten). Gespeichert wird das Bild selbst.", los: () => hzZuEintrag("h:chatfoto_speichern") },
  { id: "aufgabe-stand", sym: "📌", t: "Wie melde ich, wie weit ich mit meiner Aufgabe bin?", x: "Auf die Frage beim Öffnen antworten (<b>✅ Ja, erledigt</b> · <b>🔶 Teilweise</b> · <b>❌ Noch nicht</b>) – oder jederzeit in Protokolle → Offene Aufgaben auf <b>„📝 Stand melden“</b>. Eine Bemerkung ist freiwillig.", los: () => hzZuEintrag("h:aufgaben_stand") },
  { id: "laufband-liste", sym: "▾", t: "Wie sehe ich alle Meldungen der Laufschrift auf einmal?", x: "Oben am Rand der Laufschrift auf den kleinen Reiter <b>„▾“</b> mit der Zahl tippen – dann stehen alle Meldungen als Balken untereinander. <b>„▴“</b> klappt sie wieder zu.", los: () => hzZuEintrag("h:laufband_liste") },
  { id: "mitfahrt-laufband", sym: "🚗", t: "Warum steht eine Mitfahrgelegenheit in der Laufschrift?", x: "Damit alle sehen, wer eine Mitfahrt anbietet oder sucht – auch wenn sie ausgebucht ist. Antippen springt direkt zu „🚗 Mitfahren“ beim Termin.", los: () => hzZuEintrag("h:mitfahrt_laufband") },
  { id: "rollkartei", sym: "🛞", t: "Wie bediene ich die Rollkartei – und was macht das gelbe Schloss?", x: "Langsam wischen = eine Karte weiter, schnell wischen = mehrere. Bleibt eine Karte stehen, wird sie groß. Das <b>gelbe Schloss</b> hält die Karte fest (🔒), bis du es wieder öffnest (🔓).", los: () => hzZuEintrag("h:rollkartei") },
  { id: "dienstplan-drucken", sym: "📄", t: "Wo finde ich den Dienstplan Weihnachtsmarkt zum Ansehen und Drucken?", x: "Unter <b>Meins → 🗓️ Mein Dienst</b> oder oben in <b>Club → 🗓️ Dienstpläne</b>: Karte <b>„📄 Pläne Weihnachtsmarkt“</b> – sobald die Pläne freigegeben sind. Dort steht auch, von wann der Plan ist.", los: () => hzZuEintrag("h:dp_plaene") },
  { id: "dienst-nachricht", sym: "☀️", t: "Warum bekomme ich morgens eine Nachricht zu meinem Dienst?", x: "Am Diensttag schickt die App dir ab 8 Uhr deine Zeiten – mit dem Hinweis auf die Kochjacke (Samstag und Sonntag rot, sonst weiß). Am Vorabend ab etwa 17 Uhr kommt schon eine freundliche Erinnerung. Ändert sich dein Dienst im freigegebenen Plan, kommt ebenfalls eine Nachricht. Alles als Push – am besten Push einschalten.", los: () => hzZuEintrag("h:dp_gruss") },
  { id: "dienst-stempeln", sym: "🟢", t: "Wie melde ich mich zum Dienst an und ab?", nur: () => frei("dienst_stempel"), x: "Ab 60 Minuten vor deinem Dienst steht die Karte <b>„🟢 Dienst beginnen“</b> – antippen, wenn du da bist; am Ende <b>„🔴 Dienst beenden“</b>. Die Uhrzeit kannst du auch eintippen, und Vergessenes trägst du mit <b>„⏰ Ich war schon da – Kommen und Gehen nachtragen“</b> nach.", los: () => hzZuEintrag("h:dienst_stempeln") },
  { id: "andere-zeit", sym: "🕐", t: "Ich kann nur einen Teil der Zeit – wie sage ich das bei einer Terminanfrage?", x: "Mit <b>„🕐 Ja, aber zu anderer Zeit“</b> und Von/Bis – das zählt als Zusage, alle sehen deine Zeit.", los: () => hzZuEintrag("h:ta_andere_zeit") },
  { id: "tippspiel", sym: "⚽", t: "Gibt es ein Fußball-Tippspiel?", nur: () => frei("tippspiel"), x: "Ja – unter <b>🎲 Spiele → ⚽ Bundesliga-Tippspiel</b>. Tipps bis zum Anpfiff, 3/2/1 Punkte, mit Tabelle.", los: () => hzZuEintrag("h:tippspiel") },
  { id: "gemeinschaftsgericht", sym: "🍲", t: "Was ist das Gemeinschaftsgericht?", nur: () => frei("gemeinschaftsgericht"), x: "Jede/r gibt eine Zutat, ein Gewürz oder Kraut dazu – am Ende kocht der Club daraus ein Rezept, das alle als PDF bekommen. Ändern über die Kachel <b>„🍲 Gemeinschaftsgericht“</b>.", los: () => hzZuEintrag("h:gemeinschaftsgericht") },
  { id: "aenderung-bitte", sym: "✏️", t: "Die App bittet mich, meine neue Handynummer zu melden – was soll ich tun?", x: "<b>„✏️ Sofort erledigen“</b> öffnet gleich das passende Formular. Hat sich nichts geändert, tippst du <b>„Hat sich nichts geändert“</b>.", los: () => hzZuEintrag("h:aenderung_bitte") },
  { id: "push-glocke", sym: "🔔", t: "Was bedeutet die Glocke 🔔 oder 🔕 auf den Mitglieder-Kacheln?", x: "🔔 = das Mitglied hat Push eingeschaltet und bekommt deine Nachricht sofort; 🔕 = es sieht sie erst beim Öffnen der App oder per E-Mail.", los: () => hzZuEintrag("h:push_zeichen") },
  { id: "start-dauert", sym: "⏳", t: "Warum dauert der Start der App manchmal länger?", x: "Meist läuft gerade eine Sicherung oder Spiegelung der Daten. Die App sagt oben gelb, was gerade läuft und wie lange noch – sie lädt danach von selbst weiter.", los: () => hzZuEintrag("h:start_warum") },
  { id: "fehler-id", sym: "🧊", t: "Was bedeutet die Fehler-ID (KC-F-…) in dem Fenster?", x: "Sie sagt, welcher Fehler es war – das Fenster nennt Ursache und Lösung. Nennst du Hansi die Fehler-ID, weiß er gleich Bescheid.", los: () => hzZuEintrag("h:fehler_id") },
  { id: "lese-schreibtest", sym: "🧪", t: "Wie teste ich, ob die Verbindung zum Club klappt?", x: "Oben im Kopf auf die Lämpchen tippen → <b>„🧪 Lese- und Schreibtest“</b>. Dazu kommt ein Test-Push auf dein Gerät.", los: () => hzZuEintrag("h:lese_schreibtest") },
  { id: "schlafmodus", sym: "💤", t: "Warum ist die App auf einmal dunkel und zeigt nur Logo und Uhr?", x: "Das ist der <b>💤 Schlafmodus</b>: Nach 15 Minuten ohne Tippen schläft die offene App ein. Antippen weckt sie – du bist wieder dort, wo du warst. Einstellen: ⚙️ → „🎨 Darstellung“ → „💤 Schlafmodus“.", los: () => hzZuEintrag("h:schlafmodus") },
  { id: "sendebericht", sym: "📊", t: "Wie sehe ich, wer meine Einladung bekommen hat?", nur: () => !!(ICH?.vorstand || ICH?.admin), x: "Im <b>📊 Sendebericht</b> – nach dem Senden und im Büro unter „📊 Sendebericht der letzten Einladung“: je Person Push, E-Mail und Ruhezeit.", los: () => hzZuEintrag("h:sendebericht") },
  { id: "kundenpreisliste", sym: "📋", t: "Wie drucke ich die Preisliste für die Kunden am Stand?", nur: () => !!(ICH?.vorstand || ICH?.admin), x: "Büro → <b>🖨️ Drucker → 📋 Kundenpreisliste</b>: Preise und Allergene kommen automatisch aus den Kassen-Artikeln.", los: () => hzZuEintrag("h:kundenpreisliste") },
  // 3.34.0 KC-CLUB-HILFE-3340: Fahrten & Abrechnung, Parkausweis
  { id: "fahrtkosten", sym: "🚗", t: "Wie rechne ich meine Fahrten zum Stand ab?", x: "Einmal unter <b>Meins → 🚗 Fahrten &amp; Abrechnung</b> „🚗 Eigenes Auto“ und die km hin und zurück eintragen. Nach der Veranstaltung steht dort die fertige Abrechnung – prüfen und <b>✅ Abrechnung einreichen</b>.", los: () => hzZuEintrag("h:fahrten") },
  { id: "parkausweis", sym: "🅿️", t: "Wie bekomme ich einen Parkausweis für den Weihnachtsmarkt?", x: "Unter <b>Meins → 🚗 Fahrten &amp; Abrechnung → 🅿️ Parken</b>: 🚚 Auf- und Abbau (Ausnahmegenehmigung, ohne Gebühr) und/oder 🅿️ Parken in der Marktzeit (5 oder 10 Tage, 2 € je Tag) wählen, speichern (Kennzeichen freiwillig – das schreibt jeder selbst auf seinen Parkausweis). Der Kassenwart holt die Ausweise gesammelt in der Tourist-Info ab.", los: () => hzZuEintrag("h:parkausweis") },
  { id: "fahrten-freigeben", sym: "✅", t: "Wie gebe ich die Fahrtkosten-Abrechnungen frei – und wo ist die Parkausweis-Liste?", nur: () => fsDarfLeitung(), x: "<b>🗂️ Büro → 💶 Erstattung</b>: <b>🚗 Sammel-Freigabe</b>: anhaken, <b>✅ Alle … freigeben</b>. Im Reiter <b>🅿️ Parkausweise</b> → <b>📄 Liste für die Stadt drucken</b>.", los: () => hzZuEintrag("h:fahrten_leitung") },
  // 3.68.0 KC-CLUB-HILFE-3680 (Wunsch Hansi 29.11.2026): Fragen zu den Neuheiten 3.36.0–3.67.0 – nur, was Mitglieder (und die Clubleitung) bedienen
  { id: "zeit-geaendert", sym: "⚠️", t: "Bei einer Terminanfrage steht „Zeit geändert – passt es noch?“ – was soll ich tun?", x: "Deine Antwort bleibt stehen. Passt die neue Zeit, tippst du <b>„👍 Passt weiter“</b> – wer angefragt hat, erfährt es. Sonst antwortest du darunter einfach neu.", los: () => hzZuEintrag("h:ta_passt_weiter") },
  { id: "anfrage-absagen", sym: "🚫", t: "Wie sage ich meine Terminanfrage ab – und muss ich allen Bescheid geben?", x: "Auf <b>„🚫 Absagen“</b> tippen – dann wählst du <b>„📨 Absagen und Bescheid schicken“</b> oder <b>„🔕 Still absagen – ohne Info“</b>. Abgelaufene und abgesagte Anfragen löschst du mit <b>„🗑️ Löschen“</b>.", los: () => hzZuEintrag("h:ta_aufraeumen") },
  { id: "auto-weiterleiten", sym: "↪️", t: "Kann ich meine Nachrichten automatisch an eine andere E-Mail-Adresse oder einen anderen Chat weiterleiten?", x: "Ja: ⚙️ → „🔔 Benachrichtigungen“ → <b>„↪️ Automatisch weiterleiten“</b> → Einstellen. Ziel andere E-Mail (einmal mit Code bestätigen) oder der Chat mit einem anderen Mitglied, auf Wunsch auch Gruppen und mit Zeitraum. Die Nachricht bleibt auch bei dir.", los: () => hzZuEintrag("h:auto_weiterleitung") },
  { id: "foto-einfuegen", sym: "📋", t: "Wie füge ich ein kopiertes Foto in den Chat ein?", x: "Lange ins Schreibfeld drücken → <b>„Einfügen“</b> – das Foto wird als Anlage angehängt. Klappt das nicht: <b>📎</b> → <b>„📋 Kopiertes einfügen (Foto oder Text)“</b>. Dann mit ➤ senden.", los: () => hzZuEintrag("h:foto_einfuegen") },
  { id: "augen-chat", sym: "👀", t: "Was bedeuten die Augen oben im Chat?", x: "Die andere Person hat <b>gerade denselben Chat offen</b>. Verlässt sie ihn, gehen die Augen nach 3 Sekunden aus. Abschalten (gilt gegenseitig): ⚙️ → „🔒 Privatsphäre“ → „👀 Zeigen, dass ich im Chat bin“.", los: () => hzZuEintrag("h:augen_im_chat") },
  { id: "erstattung-speichern", sym: "📝", t: "Kann ich einen Erstattungsantrag speichern und später weitermachen?", x: "Ja – er wird <b>von selbst gespeichert</b>, auch für deine anderen Geräte. Beim nächsten Öffnen der Erstattung ist er wieder da; Positionen mit <b>✏️ Ändern</b> oder <b>🗑️ Löschen</b> bearbeiten, dann senden.", los: () => hzZuEintrag("h:erstattung_entwurf") },
  { id: "heimarbeit", sym: "🏠", t: "Wie trage ich Stunden ein, die ich zu Hause gearbeitet habe?", x: "Bist du für Heimarbeit eingeteilt: <b>Meins → ⏱️ Mein Stundenkonto → „➕ Stunden eintragen“</b> – Tag, Von–Bis, Pause, was gemacht. Bis der Planer bestätigt, kannst du den Eintrag noch ändern oder zurückziehen.", los: () => hzZuEintrag("h:heimarbeit") },
  { id: "club-garten", sym: "🏡", t: "Wie sehe ich, wer welche Pflanzen im Club-Garten hat?", nur: () => frei("garten"), x: "Im <b>🌱 Mein Garten</b> auf <b>🏡 Club-Garten</b>: nach Beeten geordnet. Oben wählst du <b>✂️ Reif &amp; bald reif</b>, <b>👤 Garten von …</b> oder <b>🔎 Wer hat …</b>. Bei Geburtstagsblumen zeigt <b>„📷 Echtes Foto“</b> die echte Blume.", los: () => hzZuEintrag("h:club_garten") },
  { id: "garten-rezepte", sym: "🥣", t: "Gibt es Rezepte für die Pflanzen in meinem Garten?", nur: () => frei("garten"), x: "Ja – für erntereife Kräuter, blühenden Lavendel, die Johannisbeere und den Apfelbaum (Apfelkompott mit Vanillemark). Ab 3 verschiedenen reifen Kräutern dazu die <b>Grüne Kräutersoße aus deinem Garten</b>. Das Rezept steht an der Pflanze.", los: () => hzZuEintrag("h:mein_garten") },
  { id: "alle-dienste", sym: "🗓️", t: "Warum sehe ich bei Mein Dienst nur ein paar Dienste?", x: "Oben stehen die nächsten 5 – darunter tippst du auf <b>„▾ Alle … Dienste anzeigen“</b>, dann siehst du alle kommenden.", los: () => hzZuEintrag("h:mein_dienst") },
  { id: "dienstplan-zeitraum", sym: "📅", t: "Kann ich den ganzen Dienstplan auf einmal sehen statt Woche für Woche?", x: "Ja: im 🗓️ Dienstplan neben „Heute“ auf <b>„📅 Ganzer Zeitraum“</b> tippen. Einen Balken antippen zeigt die volle Uhrzeit.", los: () => hzZuEintrag("h:dp_zeitraum") },
  { id: "zwei-dienste", sym: "🗓️", t: "Ich habe an einem Tag zwei Dienste – wird das richtig angezeigt?", x: "Ja: Beide Dienste stehen getrennt da – im Dienstplan als zwei Balken in deiner Zeile mit der Summe rechts, in der Morgen-Nachricht beide Zeiten.", los: () => hzZuEintrag("h:dp_plaene") },
  { id: "morgen-check", sym: "🧰", t: "Was ist der Morgen-Check am Stand?", x: "Wer am Markttag den ersten Dienst hat, bekommt eine Push und hakt im <b>🧰 Stand-Check</b> kurz ab: Router, Mini-PC, Tablets, Scanner, Fernseher, Wechselgeld.", los: () => hzZuEintrag("h:morgen_check") },
  { id: "adventskalender", sym: "🎄", t: "Gibt es einen Adventskalender?", nur: () => akSichtbar(), x: "Ja – vom 1. bis 24. Dezember öffnest du jeden Tag ein Türchen. Was drin ist, wird nicht verraten. Frühere Türchen kannst du nachholen.", los: () => hzZuEintrag("h:adventskalender") }, // Wunsch Hansi 29.11.: keine Inhalte verraten
  { id: "advent-gruss", sym: "🕯️", t: "Warum wünscht mir die App einen schönen Advent?", x: "An den Adventssonntagen – und einmal in der Woche danach – grüßt dich der Club beim Öffnen. Oben rechts brennen die Kerzen im Adventsgesteck (abschaltbar unter ⚙️ → ✨ Effekte).", los: () => hzZuEintrag("h:advents_gruss") },
  { id: "sonderstunden-ohne-einsatz", sym: "➕", t: "Ich habe ohne angelegten Einsatz gearbeitet (z. B. Hütte gestrichen) – wie melde ich die Stunden?", x: "Unter <b>📝 Dienstwunsch</b> → Twinkey → <b>„Sonderstunden melden“</b> ganz unten <b>„➕ Ohne Einsatz: …“</b> wählen – Hütte / Stand, Zu Hause, Einkauf / Transport oder Sonstiges. Dann wie gewohnt Tag (nicht in der Zukunft), Zeit von–bis, Tätigkeit und wer dabei war; was genau ihr gemacht habt, gehört in die Bemerkung. Der Planer bestätigt die Stunden, erst dann zählen sie im Stundenkonto. Mit Fahrt oder Auslagen geht es auch gleich in der <b>💶 Erstattung</b>: „⏱️ Zeit fürs Stundenkonto mitmelden?“ → „Wofür?“ → <b>„➕ Ohne Einsatz: …“</b>.", los: () => mdStart() },
  { id: "danke-einsatz", sym: "💚", t: "Die App bedankt sich für meinen Einsatz und fragt nach Stunden – was mache ich?", x: "<b>„⏱️ Ja, Stunden und km eintragen“</b> bringt dich direkt zu Twinkey bei „Sonderstunden melden“, danach geht es weiter zu Fahrtkosten. „⏰ Später“ fragt beim nächsten Öffnen wieder.", los: () => hzZuEintrag("h:start_danke") },
  { id: "terminfindung-aendern", sym: "✏️", t: "Wie ändere ich eine Terminfindung?", nur: () => !!(ICH?.vorstand || ICH?.admin), x: "Bei der offenen Terminfindung auf <b>„✏️ Ändern“</b>: Titel, Ort, Frist und die Vorschläge verschieben, streichen (✕) oder dazunehmen (＋). Kreuze an verschobenen Vorschlägen bleiben.", los: () => hzZuEintrag("h:tu_aendern") },
  { id: "druckordner", sym: "🗂️", t: "Wie drucke ich alles für den Weihnachtsmarkt auf einmal?", nur: () => !!(ICH?.vorstand || ICH?.admin), x: "Büro → <b>🖨️ Drucker → 🗂️ Druckordner</b>: Preislisten, Allergene, Etiketten und Kassen-Codes anhaken, Anzahl wählen, alles auf einmal drucken.", los: () => hzZuEintrag("h:druckordner") },
  { id: "abrechnung", sym: "🧾", nur: () => frei("abrechnung"), t: "Wo trage ich Stunden, km und Auslagen ein?", x: "Alles an einer Stelle: <b>Meins → 🧾 Stunden, km &amp; Auslagen</b>. Fünf Schritte untereinander – Fahrt einmal wählen, Budendienst bestätigen, Sondereinsätze schnell eintragen, Auslagen mit Bon sammeln, am Ende <b>eine</b> Abrechnung einreichen.", los: () => awStart() },
  // 4.66.0 KC-CLUB-HILFE-4660 (Wunsch Hansi 16.12.2026): Fragen zu den Neuheiten 3.69.0–4.65.0 – nur, was Mitglieder (und die Clubleitung) bedienen
  { id: "dienst-tauschen", sym: "🔁", t: "Ich kann meinen Dienst nicht machen – wie tausche ich?", nur: () => frei("dienst_tausch"), x: "Unter <b>Meins → 🗓️ Mein Dienst</b> auf <b>„🔁 Tauschbörse“</b>: Dienst anbieten. Wer kann, tippt <b>„🙋 Ich übernehme“</b>. Der Planer bestätigt – erst dann ist der Dienst übergeben.", los: () => hzZuEintrag("h:dienst_tausch") },
  { id: "teil-uebernehmen", sym: "✂️", t: "Kann ich von einem angebotenen Dienst nur einen Teil übernehmen?", nur: () => frei("dienst_tausch"), x: "Ja – in der Tauschbörse auf <b>„✂️ Nur einen Teil“</b>, Von und Bis wählen (mindestens 2 Stunden). Den Rest bietet die App von selbst wieder an.", los: () => hzZuEintrag("h:dienst_tausch") },
  { id: "gehen-vergessen", sym: "🕓", t: "Ich habe vergessen, mich vom Dienst abzumelden – was tun?", nur: () => frei("ist_rueckfrage"), x: "Auf der Startseite steht dann die Karte <b>„Du bist seit … eingebucht“</b>. Antippen und <b>„✅ Jetzt gegangen“</b> oder <b>„✏️ Andere Uhrzeit“</b> wählen. Bist du noch da: <b>„🙋 Bin noch da“</b>.", los: () => hzZuEintrag("h:gehen_fehlt") },
  { id: "kochjacke", sym: "👨‍🍳", t: "Welche Kochjacke ziehe ich zum Dienst an?", x: "<b>Samstag und Sonntag rot</b> (sofern vorhanden), an den übrigen Tagen <b>weiß</b>. Es steht auch in der Erinnerung am Vorabend, im Morgengruß und im Fenster beim Öffnen am Diensttag.", los: () => hzZuEintrag("h:dp_gruss") },
  { id: "dienst-erinnerung-abend", sym: "🗓️", t: "Wann erinnert mich die App an meinen Dienst?", x: "Am Vorabend ab etwa 17 Uhr („🗓️ Morgen hast du Dienst“) und am Diensttag morgens ab 8 Uhr – mit deinen Zeiten. Die Erinnerung kommt als Push; schalte Push ein, damit sie ankommt.", los: () => hzZuEintrag("h:dienst_erinnerung") },
  { id: "dienst-bewerten", sym: "📝", t: "Wer liest meine Notiz zur Dienst-Bewertung?", nur: () => frei("ist_rueckfrage"), x: "Die Bewertung nach dem Dienst ist freiwillig. Deine <b>Notiz</b> sieht auch die Clubleitung – so steht es am Feld. Leer lassen ist in Ordnung.", los: () => hzZuEintrag("h:ist_zeiten") },
  { id: "km-zum-dienst", sym: "🚗", t: "Wie trage ich die Kilometer für die Fahrt zu meinem Dienst ein?", nur: () => frei("ist_rueckfrage"), x: "Nach dem Bestätigen deiner Dienstzeit fragt die App: <b>„🚗 Ja, km erfassen“</b> – die Fahrt ist dann schon vorbereitet, du trägst nur die Kilometer ein und tippst <b>„📨 Antrag senden“</b>. Übersprungen? Auf der Startseite steht bis zu zwei Tage die Karte „km für deinen Dienst erfassen?“.", los: () => hzZuEintrag("h:ist_zeiten") },
  { id: "antrag-direkt", sym: "📨", t: "Muss ich bei der Erstattung erst „Position hinzufügen“ tippen?", x: "Nein. Bei nur einer Position füllst du oben aus und tippst gleich <b>„📨 Antrag senden“</b>. <b>„＋ Position hinzufügen“</b> brauchst du nur, wenn noch etwas dazukommt.", los: () => hzZuEintrag("h:erstattung") },
  { id: "mail-ging-nicht", sym: "✅", t: "Nach dem Senden steht „nur die Mail ging gerade nicht raus“ – ist mein Antrag weg?", x: "Nein. Der Antrag ist gespeichert und liegt im Büro. Bitte <b>nicht noch einmal senden</b>.", los: () => hzZuEintrag("h:erstattung_entwurf") },
  { id: "uhrzeit-eintippen", sym: "⌨️", t: "Kann ich beim An- und Abmelden zum Dienst die Uhrzeit eintippen?", nur: () => frei("dienst_stempel"), x: "Ja – unter den Knöpfen −5 / +5 steht <b>„⌨️ oder Uhrzeit eintippen“</b>. Vergessenes trägst du mit <b>„⏰ Ich war schon da – Kommen und Gehen nachtragen“</b> nach.", los: () => hzZuEintrag("h:dienst_stempeln") },
  { id: "ein-tag-drucken", sym: "📅", t: "Wie drucke ich vom Dienstplan nur einen Tag?", x: "In der Karte <b>„📄 Pläne Weihnachtsmarkt“</b> den Dienstplan oder Wunschplan öffnen und bei <b>„📅 Nur einen Tag drucken“</b> den Tag wählen – er kommt allein auf ein Blatt. Leer lassen druckt alle Tage.", los: () => hzZuEintrag("h:dp_plaene") },
  { id: "kontoauszug", sym: "🧾", t: "Wie bekomme ich einen Kontoauszug meiner Stunden?", x: "Unter <b>Meins → ⏱️ Mein Stundenkonto</b> auf <b>„🧾 Kontoauszug einfach“</b> (eine Seite, nur deine Stunden) oder <b>„🔍 Kontoauszug erweitert“</b> (mit Wunsch, Einteilung und Bildern): Zeitraum wählen, Vorschau ansehen, dann drucken, als PDF teilen oder mit <b>„🗄️ In meinem Ordner ablegen“</b> aufheben. Die Liste aller Einträge gibt es weiter unter „📄 Liste als PDF / Drucken“.", los: () => hzZuEintrag("h:stundenkonto") }, // KC-CLUB-HILFE-4820: einfach/erweitert (4.71.0)
  // KC-CLUB-HILFE-4820: Neuheiten 4.71.0–4.82.0
  { id: "kontoauszug-einfach", sym: "🧾", t: "Kontoauszug einfach oder erweitert – was ist der Unterschied?", x: "<b>Einfach</b> passt auf eine Seite: Stunden insgesamt, Tage dabei, km, ein Säulendiagramm und die Liste deiner Einsätze. <b>Erweitert</b> zeigt zusätzlich Tag für Tag, was du dir gewünscht hast und wie du eingeteilt warst, mit Bildern. Die Stunden sind bei beiden gleich. Darunter steht bei beiden deine <b>km-Erstattung</b>: jede eingereichte Fahrt mit km und Betrag – oder „Keine km-Erstattung eingereicht“. Im Druckfenster kannst du oben bei „Ansicht“ noch umschalten.", los: () => hzZuEintrag("h:stundenkonto") },
  { id: "geburtstag-pinnwand", sym: "📌", t: "Warum hängt an der Pinnwand ein Geburtstags-Zettel?", x: "Hat ein Mitglied Geburtstag und zeigt ihn den anderen, hängt die App kurz nach Mitternacht von selbst einen Zettel auf. Mit <b>„🎂 Ich möchte auch gratulieren“</b> öffnest du den Chat – der Glückwunsch steht schon da. Am nächsten Tag ist der Zettel wieder weg.", los: () => hzZuEintrag("h:gratulieren") },
  { id: "blume-eselsohr", sym: "🌸", t: "Wo finde ich meine Geburtstagsblume im Eselsohr?", nur: () => frei("garten"), x: "Doppelt auf das Eselsohr unten rechts am Kopf tippen, dann oben auf den Reiter <b>🎂</b>. In den ersten Tagen nach dem Säen bringt dich auch die Laufschrift hin: <b>„🌸 Ansehen“</b>. Dort steht deine Blume ein Jahr lang.", los: () => hzZuEintrag("h:gebblume_laufband") },
  { id: "ableger-verschenken", sym: "🌱", t: "Wie verschenke ich einen Ableger meiner Geburtstagsblume?", nur: () => frei("garten"), x: "Vier Monate nach dem Säen fragt dich die App von selbst. Tippe <b>„🎁 Ja, verschenken“</b> und wähle <b>„👥 An alle“</b> oder hake einzelne an. Später geht es auch im Eselsohr beim Reiter 🎂: <b>„🌱 Ableger verschenken“</b> – bis die Blume ein Jahr alt ist.", los: () => hzZuEintrag("h:gebblume_ableger") },
  { id: "ableger-bekommen", sym: "🎁", t: "Ich habe einen Ableger geschenkt bekommen – was mache ich damit?", nur: () => frei("garten"), x: "Tippe im Fenster oder in der Laufschrift auf <b>„🌱 Ja, einpflanzen“</b>. Du hast 7 Tage Zeit, danach verwelkt er. Der Ableger wächst in deinem <b>🌱 Ablegerbeet</b> und blüht nach gut 3 Wochen. Er nimmt keinen Platz im Garten weg. Du kannst auch „🙂 Nein, danke“ sagen – das erfährt niemand.", los: () => hzZuEintrag("h:gebblume_ableger") },
  { id: "heft-klammern", sym: "📖", t: "Wo kommen beim gedruckten Club-Küche-Heft die Klammern hin?", nur: () => frei("magazin"), x: "Druckst du die <b>„Druckbögen A4 quer“</b> selbst, stehen außen auf dem Umschlag zwei kurze hellgraue Striche (Klammermarken) – genau dort klammerst du im Falz. Die Stelle ist bei jedem Heft gleich. Die ganze Anleitung steht im Fenster unter „So wird es ein Heft“.", los: () => hzZuEintrag("h:club_kueche") },
  { id: "karte-danke", sym: "🙏", t: "Wie bedanke ich mich für die Geburtstagskarte vom Club?", x: "Karte öffnen (Knopf in der Nachricht oder beim Geburtstags-Vogel) und <b>„🙏 Danke an alle sagen“</b> tippen: Vorschlag nehmen, ändern oder selbst schreiben, dann <b>„🙏 Danke senden“</b> – das geht an alle, die unterschrieben haben.", los: () => hzZuEintrag("h:karte_danke") },
  { id: "weihnachtskarte", sym: "🎄", t: "Warum zeigt die App an Weihnachten eine Karte?", x: "An Heiligabend und an den beiden Weihnachtstagen begrüßt dich die App beim ersten Öffnen: erst ein Bild mit Musik (Baum, Krippe oder Festtafel, ab 8 Sekunden „Weiter“), dann eine Weihnachtskarte. <b>„🎄 Danke, frohe Weihnachten!“</b> schließt sie.", los: () => hzZuEintrag("h:weihnachtskarte") },
  { id: "register-symbole", sym: "🗂️", t: "Was bedeuten die Symbole oben an den Registern?", x: "Drei Figuren = <b>Club</b>, eine Figur = <b>Meins</b>, Werkzeug = <b>Technik</b>. Am gewählten Register stehen darunter der Name und die Zahl der Kacheln.", los: () => hzZuEintrag("h:register_wischen") },
  { id: "geburtstagsblume", sym: "🎂", t: "Was ist das Geburtstagsgeschenk im Garten?", nur: () => frei("garten"), x: "Zum Geburtstag schenkt dir der Club ein Samentütchen für eine ganz seltene Blume. Aussuchen kannst du sie am Geburtstag und bis zu 5 Tage danach – auf deiner Geburtstagskarte, beim Vogel oder oben in <b>🌱 Mein Garten</b>. Die Blume ist <b>virtuell</b> – sie wächst nur in der App, eine echte gibt es nicht.", los: () => hzZuEintrag("h:geburtstagsblume") },
  { id: "streifenhoernchen", sym: "🐿️", t: "Was hat es mit dem Streifenhörnchen und den Walnüssen auf sich?", nur: () => frei("hoernchen"), x: "Für je 30 Tage in der Club-App und für besondere Taten gibt es 3 Walnüsse. Damit fütterst du das Streifenhörnchen, das oben durchs Bild läuft. Bei „Später“ bleiben die Nüsse im Vorrat: <b>Meins → 🐿️ Streifenhörnchen</b>.", los: () => hzZuEintrag("h:hoernchen") },
  { id: "club-kueche", sym: "📰", t: "Wie lese ich die Club-Küche – und wie mache ich mit?", nur: () => frei("magazin"), x: "Kachel <b>„📰 Club-Küche“</b>: <b>„📖 Ausgabe lesen“</b> öffnet das aktuelle Heft, <b>„📚 Alle Ausgaben“</b> die früheren. Mit <b>„✉️ Beitrag einsenden“</b> schickst du ein Rezept, ein Foto oder eine Geschichte an die Redaktion.", los: () => hzZuEintrag("h:club_kueche") },
  // 4.190.0 KC-CLUB-HILFE-4890: Fragen zu den Neuheiten 4.83.0–4.189.0
  { id: "foto-status", sym: "📷", t: "Wie mache ich einen Status mit Foto oder Text?", nur: () => fstDarf(), x: "Oben im Kopf auf deinen Status tippen → <b>„📷 Eigener Status (Foto/Text) …“</b> → <b>„➕ Neuen Status erstellen“</b>. Foto oder Text wählen, Dauer und Empfänger festlegen, <b>„📤 Status veröffentlichen“</b>.", los: () => hzZuEintrag("h:foto_status") },
  { id: "foto-status-ansehen", sym: "🟢", t: "Was bedeuten die Bilder mit dem grünen Ring auf der Startseite?", nur: () => fstDarf(), x: "Das ist der Foto-Status der anderen: <b>grün</b> = neu, <b>grau</b> = schon gesehen. Antippen zeigt ihn groß, festhalten macht Pause.", los: () => hzZuEintrag("h:foto_status_ansehen") },
  { id: "status-angesehen", sym: "👁", t: "Wer hat meinen Foto-Status angesehen?", nur: () => fstDarf(), x: "Oben im Kopf auf deinen Status tippen → <b>„📷 Eigener Status (Foto/Text) …“</b>. Neben jedem Status steht <b>👁</b> mit der Zahl – antippen zeigt, wer es war. Das siehst nur du.", los: () => hzZuEintrag("h:foto_status") },
  { id: "foto-vergroessern", sym: "🔍", t: "Wie mache ich ein Foto größer?", x: "Foto antippen, dann <b>zwei Finger auseinanderziehen</b> oder <b>doppelt tippen</b>. Oder oben rechts <b>−</b> und <b>＋</b> nehmen.", los: () => hzZuEintrag("h:foto_zoom") },
  { id: "grusskarte-senden", sym: "💌", t: "Wie verschicke ich eine Weihnachts-, Neujahrs- oder Osterkarte?", x: "Kachel <b>💌 Grußkarten</b> öffnen und der blinkenden Überschrift folgen: An wen, Anlass, Karte, Überschrift, Gruß, Unterschrift, Wann. Die Kachel gibt es, solange ein Anlass offen ist.", los: () => hzZuEintrag("h:weihnachtsgruss_schritte") },
  { id: "grusskarte-spaeter", sym: "🕒", t: "Kann ich eine Grußkarte heute schreiben und später senden?", x: "Ja: bei <b>„7. Wann senden?“</b> auf <b>„🕒 Später“</b> tippen und Tag und Uhrzeit wählen. Löschen geht bis dahin unter „📬 Meine Weihnachtspost“ (nach Weihnachten: „Meine Neujahrspost“).", los: () => hzZuEintrag("h:grusskarte_spaeter") },
  { id: "grusskarte-aussen", sym: "🌍", t: "Kann ich eine Grußkarte an jemanden schicken, der nicht im Club ist?", x: "Ja: bei „An wen?“ <b>„🌍 Jemand außerhalb“</b> wählen. Dann <b>„📤 Karte teilen“</b> (z. B. WhatsApp) oder <b>„⬇️ Als Bild speichern“</b>.", los: () => hzZuEintrag("h:grusskarte_spaeter") },
  { id: "grusskarte-foto", sym: "🔮", t: "Kann ich mein eigenes Foto auf die Weihnachtskarte setzen?", x: "Ja: bei <b>„3. Karte“</b> auf <b>„📷 Eigenes Foto“</b> tippen, Foto wählen und mit dem Finger zurechtschieben – zum Beispiel in die Glaskugel.", los: () => hzZuEintrag("h:weihnachtsgruss_kugel") },
  { id: "weihnachtswand", sym: "🎄", t: "Was ist die Weihnachtswand?", x: "Dort hängen alle Karten, die an den ganzen Club gegangen sind. Öffnen über die Laufschrift oder <b>💌 Grußkarten → „🎄 Weihnachtswand“</b>.", los: () => hzZuEintrag("h:weihnachtswand") },
  { id: "osterwand", sym: "🐣", t: "Gibt es auch Osterkarten und eine Osterwand?", x: "Ja, ab <b>14 Tage vor Ostern</b> bis Ostermontag: Kachel <b>💌 Grußkarten → 2. Anlass → „🐣 Ostern“</b>. Karten an alle hängen an der <b>🐣 Osterwand</b>.", los: () => hzZuEintrag("h:osterkarte") },
  { id: "baum-krippe", sym: "🌟", t: "Wie sehe ich den großen Weihnachtsbaum noch einmal?", x: "Bis zum 6.1. oben im Kopf auf den kleinen <b>🎄 Weihnachtsbaum</b> tippen – dann kommt der große mit Musik. Am 25.12. ist es die Krippe, am 26.12. die Festtafel.", los: () => hzZuEintrag("h:festbilder") },
  { id: "neujahr-gruss", sym: "🐷", t: "Was kommt an Neujahr in der App?", x: "Beim ersten Öffnen das <b>Glücksschwein</b> mit Feuerwerk, danach der Neujahrsgruß. Warst du am 1.1. nicht da, kommt beides bis zum 6.1. einmal nach.", los: () => hzZuEintrag("h:jahreswechsel_gruss") },
  { id: "neujahr-tuetchen", sym: "🍀", t: "Wie bekomme ich den Glücksklee in meinen Garten?", nur: () => frei("garten"), x: "Im Neujahrsgruß (1. bis 6. Januar) liegt ein Samentütchen. <b>„🌱 Jetzt aussäen“</b> tippen und den Glücksklee wählen. Das Tütchen verfällt nicht.", los: () => hzZuEintrag("h:neujahrstuetchen") },
  { id: "termine-gelb-rot", sym: "🔴", t: "Warum ist die Zahl an der Termine-Kachel gelb oder rot?", x: "Ein Club-Termin steht bevor: <b>gelb</b> ab 4 Tagen vorher, <b>rot</b> ab 2 Tagen vorher. Mit <b>„❌ Kann nicht“</b> zählt der Termin nicht mehr mit.", los: () => hzZuEintrag("h:termin_farbe") },
  { id: "termin-startseite", sym: "📌", t: "Wie kommt mein eigener Termin auf die Startseite?", x: "Beim Termin unter <b>„Mehr“</b> das Häkchen <b>„📌 Auf der Startseite“</b> setzen. Dort steht er nur bei dir.", los: () => hzZuEintrag("h:privat_laufband") },
  { id: "termin-teilen", sym: "👥", t: "Kann ich einen eigenen Termin mit anderen teilen?", nur: () => ptDarfTeilen(), x: "Ja: Termin öffnen und unter <b>„Wer sieht den Termin?“</b> Alle, eine Gruppe oder Einzelne wählen – zum Ansehen oder zum Ändern.", los: () => hzZuEintrag("h:termin_teilen") },
  { id: "kueche-teilen", sym: "📤", t: "Wie gebe ich die Club-Küche an Familie oder Freunde weiter?", nur: () => frei("magazin"), x: "Kachel <b>„📰 Club-Küche“</b> → <b>„📤 Teilen“</b>. Die App macht das Heft als PDF fertig, dann wählst du E-Mail, WhatsApp, Speichern oder Drucken. Bitte nur privat weitergeben.", los: () => hzZuEintrag("h:club_kueche_teilen") },
  { id: "kueche-umschlag", sym: "📘", t: "Kann ich beim Heft den Umschlag extra drucken?", nur: () => frei("magazin"), x: "Ja: im Druckfenster der Club-Küche <b>„📘 Nur Umschlag“</b> auf festes Papier, danach <b>„📄 Nur Innenteil“</b> auf normales.", los: () => hzZuEintrag("h:club_kueche") },
  { id: "zwei-browser", sym: "📱", t: "Warum sagt die App „Bitte nicht in zwei Browsern“?", x: "Für die App ist jeder Browser ein eigenes Gerät mit eigenen Einstellungen. Am besten einmal installieren und immer über die <b>Kochmütze</b> öffnen. Stimmt es nicht, tippst du <b>„📲 Das ist ein anderes Gerät“</b>.", los: () => hzZuEintrag("h:zwei_fenster") },
  { id: "kaefer-klee", sym: "🐞", t: "Was machen der Marienkäfer und das Kleeblatt?", x: "Sie kommen ab und zu auf der Startseite vorbei. Steht <b>„Tipp mich an!“</b> darüber, tippst du sie an und bekommst einen Glücksspruch.", los: () => hzZuEintrag("h:kaefer") },
  { id: "ort-hinweise", sym: "📍", t: "Sieht jemand meinen Standort, wenn ich „Hinweise am Ort“ einschalte?", nur: () => frei("ort_hinweis"), x: "Nein, dein Standort bleibt auf deinem Gerät. Nur wenn du etwas antippst – z. B. „📍 Ich bin da“ –, wird er einmal geprüft und nicht gespeichert.", los: () => hzZuEintrag("h:ort_hinweis") },
  { id: "radar", sym: "📡", t: "Was zeigt das Radar?", nur: () => frei("ort_hinweis"), x: "Orte des Clubs mit Richtung und Entfernung, und am Clubabend, wer schon eingetragen ist. Wo andere gerade sind, zeigt es nicht.", los: () => hzZuEintrag("h:radar") },
];
// KC-CLUB-EIN-WEG: Antworten zum alten Weg nur, solange er gilt (danach erklärt „abrechnung“ den einen Weg)
for (const e of TW_FAQ) if (["geld", "fahrtkosten", "erstattung-speichern", "sonderstunden-melden", "sonderstunden-ohne-einsatz", "antrag-direkt", "mail-ging-nicht"].includes(e.id) && !e.nur) e.nur = () => !einWegFuerAlle();
const twNorm = (t) => String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9 ]+/g, " ");
const twStamm = (w) => (w.length > 4 ? w.replace(/(ungen|ung|en|er|es|e|n|s)$/, "") : w);
const twWoerter = (t) => twNorm(t).split(/\s+/).filter((w) => w.length > 1 && !TW_STOP.has(w));
const TW_GRUPPE = (() => { const m = new Map(); TW_SYN.forEach((g, i) => g.forEach((w) => m.set(twStamm(w), i))); return m; })();
function twAbstand(a, b) { // Tippfehler: höchstens 1 Buchstabe anders (ersetzt, fehlt, zu viel)
  if (Math.abs(a.length - b.length) > 1) return 2; let i = 0, j = 0, f = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++f > 1) return 2; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return f + (a.length - i) + (b.length - j);
}
function twEintraege() { // Hilfen + Twinkeys Fragen + Gelerntes (w:) – alles in einer Liste
  const gelernt = (TW.wissen || []).map((w) => ({ id: "w:" + w.id, thema: "twinkey", sym: "🧑‍🍳", t: w.frage, x: twTextHtml(w.antwort), los: null, gelernt: true }));
  return [...gelernt, ...TW_FAQ.filter((e) => !e.nur || e.nur()).map((e) => ({ id: "f:" + e.id, thema: "twinkey", sym: e.sym, t: e.t, x: e.x, los: e.los || null })), ...hzEintraege()];
}
function twIndex() {
  if (TW_INDEX) return TW_INDEX;
  const div = document.createElement("div"), roh = (h) => { div.innerHTML = h || ""; return div.textContent || ""; };
  TW_INDEX = twEintraege().map((e) => { const tw = twWoerter(e.t).map(twStamm), xw = twWoerter(roh(e.x)).map(twStamm);
    return { e, titel: new Set(tw), text: new Set(xw), gruppen: new Set([...tw, ...xw].map((w) => TW_GRUPPE.get(w)).filter((g) => g !== undefined)), tgruppen: new Set(tw.map((w) => TW_GRUPPE.get(w)).filter((g) => g !== undefined)) }; });
  return TW_INDEX;
}
// passt das Wort q (oder ein Wort derselben Bedeutungsgruppe, ein Tippfehler, ein Teilwort) zu diesem Eintrag?
const TW_SCHWACH = new Set(["gemacht", "macht", "mache", "machen", "tun", "tut", "geht", "gehen", "klappt", "funktioniert", "leicht", "einfach", "schnell", "richtig", "gut", "neu", "alle", "alles", "immer", "bitte", "danke", "hallo", "gibt", "geben", "sehen", "seh", "sieht", "erstellen", "erstelle", "erstellt", "anlegen", "lege", "neue", "neuen", "neuer", "neues", "moechte", "will", "wollen", "brauche", "kann", "koennen", "darf", "muss", "soll"].map((x) => twStamm(x)));
function twTrifft(x, q, g) {
  return x.titel.has(q) || x.text.has(q) || (g !== undefined && (x.tgruppen.has(g) || x.gruppen.has(g)))
    || (q.length >= 5 && [...x.titel, ...x.text].some((t) => t.length >= 5 && twAbstand(q, t) <= 1));
}
function twFinden(fr) {
  const w = [...new Set(twWoerter(fr).map(twStamm))]; if (!w.length) return [];
  // 2.54.0: Wörter, die nirgends in der App vorkommen („Pizza“, „Döner“) – ist das mindestens die Hälfte, geht es nicht um die App
  const fremd = w.filter((q) => !TW_SCHWACH.has(q) && !twIndex().some((x) => twTrifft(x, q, TW_GRUPPE.get(q))));
  if (fremd.length && fremd.length >= w.length - fremd.length) return [];
  const treffer = twIndex().map((x) => {
    let p = 0, n = 0;
    for (const q of w) {
      const g = TW_GRUPPE.get(q);
      if (x.titel.has(q)) p += 3; else if (x.text.has(q)) p += 1.2;
      else if (q.length >= 5 && [...x.titel].some((t) => t.length >= 5 && twAbstand(q, t) <= 1)) p += 2; // Tippfehler
      else if (q.length >= 5 && [...x.text].some((t) => t.length >= 5 && twAbstand(q, t) <= 1)) p += 0.6;
      if (g !== undefined) p += x.tgruppen.has(g) ? 2 : x.gruppen.has(g) ? 0.8 : 0; // anderes Wort für dasselbe
      if (q.length >= 6 && ![...x.titel].includes(q) && [...x.titel].some((t) => t.length >= 5 && ((q.includes(t) && t.length >= q.length * .55) || (t.includes(q) && q.length >= t.length * .55)))) p += 1.2; // zusammengesetzte Wörter („Terminanfrage“ ↔ „Termin“); 2.54.0: nicht „Weihnachten“ ↔ „nachts“
      if (twTrifft(x, q, g)) n++;
    }
    // KC-CLUB-TWINKEY-STRENGER (2.54.0, Fund Hansi „Wie wird Pizza gemacht?“ → „Weitersagen leicht gemacht“): mindestens die Hälfte
    // der wichtigen Wörter muss passen, und nie nur ein Allerweltswort – sonst lieber „Das weiß ich noch nicht“ (→ an den Admin)
    if (n < Math.ceil(w.length / 2) || !w.some((q) => !TW_SCHWACH.has(q) && twTrifft(x, q, TW_GRUPPE.get(q)))) return { e: x.e, p: 0 };
    if (x.e.gelernt) p += 0.6; else if (x.e.id.startsWith("f:")) p += 0.4; else if (x.e.id.startsWith("h:")) p += 0.3; // Gelerntes und Twinkeys Fragen zuerst
    return { e: x.e, p: p / Math.sqrt(w.length) };
  }).filter((t) => t.p >= 1.6).sort((a, b) => b.p - a.p);
  return treffer.slice(0, 4);
}
let TW_TAKT = null;
const TW_MF_KNOPF = `<p class="hinweis" style="margin:8px 0 4px">Vielleicht weiß es jemand aus dem Club?</p><button type="button" class="knopf klein" onclick="mfFormular(($('twFrage')?.value || '').trim())">👥 Ein Mitglied fragen</button>`;
async function twFrageStart(vorgabe = "") {
  const f = blattAuf("twBlatt", `<h3 style="margin:0">🧑‍🍳 Frag Twinkey</h3>
    <p class="hinweis" style="margin:0">Stell deine Frage in eigenen Worten – tippen oder 🎤 sprechen. Zum Beispiel: <i>„Wie ändere ich die Farben?“</i> oder <i>„Wie stelle ich eine Terminanfrage?“</i></p>
    <div class="tw-zeile"><input id="twFrage" data-diktat="einmal" class="hz-suche" type="search" enterkeyhint="send" autocomplete="off" placeholder="Deine Frage …" value="${esc(vorgabe)}" oninput="clearTimeout(TW_TAKT);TW_TAKT=setTimeout(twAntworten,450)" onkeydown="if(event.key==='Enter'){event.preventDefault();twAntworten(null,true)}"><button type="button" class="knopf haupt tw-fragen" onclick="twAntworten(null,true)">➤ Fragen</button></div>
    <button type="button" class="tw-nicht" onclick="mfFormular(($('twFrage')?.value || '').trim())">👥 Lieber ein Mitglied fragen</button>
    <div id="twAntwort"></div><div id="twMf"></div><div id="twMeine"></div><div id="twAdmin"></div>
    <button class="knopf" onclick="$('twBlatt').remove()">Schließen</button>`);
  f.classList.add("tw-blatt");
  if (vorgabe) twAntworten(); else setTimeout(() => $("twFrage")?.focus(), 120);
  await twLaden(); if (!$("twBlatt")) return;
  twMeineZeigen(); twAdminKnopf(); mfZeigen();
  if (($("twFrage")?.value || "").trim()) twAntworten();
}
const TW_HILFETEXT = { "f:mein-bild": "h:mein_bild", "f:figur-bauen": "h:mein_bild", "f:verschluesseln": "h:verschluesselt", "f:schluessel-frage": "h:verschluesselt", "f:schluessel-oeffnen": "h:verschluesselt", "f:schluesselbund": "h:schluesselbund", "f:geheimagent": "h:boten", "f:versand-leiste": "h:versand_leiste", "f:schreibt-dir": "h:schreibt_hinweis", "f:graue-haken": "h:haken" }; // 2.533.0: + Verschlüsseln & Co.
function twVideosHtml(e) {
  const v = (TW_VIDEOS[e.id] || []).map((id) => RUNDGAENGE.find((r) => r.id === id && (!r.nur || r.nur()))).filter(Boolean);
  const h = TW_HILFETEXT[e.id] && hzEintraege().some((x) => x.id === TW_HILFETEXT[e.id]) ? TW_HILFETEXT[e.id] : null;
  if (!v.length) return "";
  return `<div class="tw-videos"><p style="margin:8px 0 6px">📖 Du kannst es ${h ? "im Hilfetext" : "hier oben"} nachlesen. Es gibt aber auch ${v.length === 1 ? "ein Erklär-Video" : "Erklär-Videos"} mit Ton. <b>Was möchtest du dir ansehen?</b></p>
    <div class="tw-video-knoepfe">${h ? `<button type="button" class="knopf" onclick="twHilfetext('${h}')">📖 Hilfetext lesen</button>` : ""}${v.map((r) => `<button type="button" class="knopf" onclick="twVideo('${r.id}')">🎬 ${esc(r.t)}</button>`).join("")}</div></div>`;
}
function twVideo(id) { $("twBlatt")?.remove(); rundgangStart(false, id); }
function twHilfetext(id) { $("twBlatt")?.remove(); hzZuEintrag(id); }
function twAntworten(wahl, gefragt = false) {
  const fr = ($("twFrage")?.value || "").trim(), z = $("twAntwort"); if (!z) return;
  if (twNorm(fr).replace(/\s/g, "").length < 4) { z.innerHTML = gefragt ? '<p class="hinweis">✍️ Bitte erst deine Frage eintippen – oder auf 🎤 tippen und sprechen.</p>' : ""; return; } // 2.481.0 (TÜV B-11): „Fragen“ ohne Text tat nichts
  const t = twFinden(fr), best = (wahl && t.find((x) => x.e.id === wahl)) || t[0];
  if (!best) {
    z.innerHTML = gefragt ? `<div class="karte kc-antwort"><div class="kc-chef">🧑‍🍳 Das ist eine gute Frage.</div><p id="twWeiter" style="margin:4px 0 0">Ich werde recherchieren und dir bei Gelegenheit eine Antwort zukommen lassen.</p>${TW_MF_KNOPF}</div>`
      : `<p class="hinweis" style="margin:4px 0">🤔 Dazu weiß ich noch nichts. Tippe auf <b>➤ Fragen</b> – dann kümmere ich mich darum.</p>`;
    if (gefragt) twWeitergeben(fr);
    return;
  }
  const e = best.e, andere = t.filter((x) => x !== best).slice(0, 3), bew = /^[hte]:/.test(e.id) ? hzBewHtml(e.id) : "";
  z.innerHTML = `<div class="karte kc-antwort vorlese-karte"><div class="kc-chef">🧑‍🍳 ${e.gelernt ? "Das weiß ich inzwischen:" : "Das geht so:"}</div><h3 style="margin:4px 0">${e.sym || "💡"} ${esc(e.t)}</h3><p style="margin:0 0 8px">${e.x}</p>
      <div class="knoepfe">${e.los ? `<button class="knopf haupt" onclick="twZeig('${e.id}')">👉 Zeig es mir</button>` : ""}${VORLESE_KNOPF}</div>${twVideosHtml(e)}${bew}
      <button type="button" class="tw-nicht" onclick="twNichtGefunden()">🙋 Das beantwortet meine Frage nicht</button></div>
    ${andere.length ? `<div class="kc-andere"><b>Oder meintest du:</b>${andere.map((x) => `<button class="ti-zeile" onclick="twAntworten('${x.e.id}')">${x.e.sym || "💡"} <span>${esc(x.e.t)}</span><b>›</b></button>`).join("")}</div>` : ""}`;
}
function twNichtGefunden() {
  const fr = ($("twFrage")?.value || "").trim(), z = $("twAntwort"); if (!z || !fr) return;
  z.innerHTML = `<div class="karte kc-antwort"><div class="kc-chef">🧑‍🍳 Das ist eine gute Frage.</div><p id="twWeiter" style="margin:4px 0 0">Ich werde recherchieren und dir bei Gelegenheit eine Antwort zukommen lassen.</p>${TW_MF_KNOPF}</div>`;
  twWeitergeben(fr);
}
async function twWeitergeben(fr) { // erst nach ausdrücklichem „➤ Fragen“ – nie beim bloßen Tippen
  const p = $("twWeiter");
  try {
    const r = await api("twinkey_frage", { frage: fr });
    if (p && r?.schonDa) p.insertAdjacentHTML("beforeend", "<br><small class=\"hinweis\">Diese Frage hatte ich mir schon notiert.</small>");
    await twLaden(); twMeineZeigen();
  } catch (e) { if (p) p.innerHTML = `⚠️ ${esc(fehlerText(e, "Gerade keine Verbindung."))} Versuch es später noch einmal.`; }
}
function twZeig(id) {
  const e = twEintraege().find((x) => x.id === id); $("twBlatt")?.remove(); if (!e) return;
  if (e.los) { try { e.los(); } catch { if (/^[hte]:/.test(id)) hzZuEintrag(id); } } else if (/^[hte]:/.test(id)) hzZuEintrag(id);
}
function twMeineZeigen() { // „📬 Deine Fragen“ – offen oder mit Antwort
  const z = $("twMeine"); if (!z) return;
  const m = TW.meine || []; if (!m.length) { z.innerHTML = ""; return; }
  z.innerHTML = `<details class="tw-meine"${m.some((x) => x.status === "beantwortet" && !x.gelesen) ? " open" : ""}><summary>📬 Deine Fragen (${m.length})</summary>
    ${m.map((x) => `<div class="tw-frage-zeile"><b>${x.status === "beantwortet" ? (x.gelesen ? "✅" : "🆕") : "⏳"} ${esc(x.frage)}</b>
      ${x.status === "beantwortet" ? `<p style="margin:2px 0 0">${twTextHtml(x.antwort)}</p>` : `<small class="hinweis">Twinkey recherchiert noch …</small>`}</div>`).join("")}</details>`;
  if (m.some((x) => x.status === "beantwortet" && !x.gelesen)) api("twinkey_gelesen").catch(stillFehler);
}

// ---------- KC-CLUB-MITGLIEDER-FRAGEN (2.23.51, Wunsch Hansi): „👥 Ein Mitglied fragen“ ----------
// An alle, einzelne oder mehrere – per 📱 Club-App, 🔔 Push, ✉️ E-Mail. Die Gefragten antworten mit eigenem Text oder einem Tipp:
// „🤷 Ich weiß es nicht“, „🔎 Ich recherchiere und antworte dir“, „🚫 Bitte nicht mehr fragen“ (umkehrbar). Verschickt wird nur mit „Frage senden“.
const MF_STATUS = { offen: ["📨", "gefragt"], gelesen: ["👁️", "gelesen"], weiss_nicht: ["🤷", "weiß es nicht"], recherchiere: ["🔎", "recherchiert"], beantwortet: ["💡", "hat geantwortet"], nicht_fragen: ["🚫", "möchte nicht gefragt werden"] };
const MF = { alle: false, personen: [], wege: ["app", "push"] };
async function mfFormular(vorgabe = "") {
  try { await zeMitglieder(); } catch (e) { return meldeFehler(e); }
  MF.alle = false; MF.personen = [];
  $("twBlatt")?.remove();
  const f = blattAuf("mfBlatt", `<h3 style="margin:0">👥 Ein Mitglied fragen</h3>
    <p class="hinweis" style="margin:0">Deine Frage geht an die Mitglieder, die du auswählst. Sie können antworten – oder mit einem Tipp sagen, dass sie es nicht wissen.</p>
    <label class="hinweis">Deine Frage<textarea id="mfFrage" rows="3" maxlength="300" data-diktat placeholder="z. B. Wer hat ein gutes Rezept für Pizzateig?">${esc(vorgabe)}</textarea></label>
    <div class="hl-frage">👤 An wen?</div>
    <div class="hl-chips" id="mfSchnell"></div>
    <input id="mfSuche" type="search" placeholder="🔍 Name suchen …" oninput="mfListe()" style="margin:4px 0">
    <div class="ta-liste wahlliste" id="mfListe"></div><div class="hinweis" id="mfWer"></div>
    <div class="hl-frage">📣 Wie soll die Frage ankommen? <small class="hinweis">(mehrere möglich)</small></div>
    <div class="hl-chips" id="mfWege"></div>
    <button class="knopf haupt" id="mfSenden">📤 Frage senden</button><button class="knopf" onclick="$('mfBlatt').remove()">Abbrechen</button>`);
  f.querySelector("#mfSenden").onclick = function () { einmal(this, mfSenden); };
  mfListe(); setTimeout(() => (vorgabe ? $("mfSuche") : $("mfFrage"))?.focus(), 150);
}
function mfListe() {
  const q = ($("mfSuche")?.value || "").toLowerCase(), andere = MITGLIEDER.filter((m) => m.person_id !== ICH.person_id), frei = andere.filter((m) => sammelOk(m) && okFrei(m));
  $("mfSchnell").innerHTML = `<button type="button" class="chip${MF.alle ? " an" : ""}" onclick="MF.alle=!MF.alle;MF.personen=[];mfListe()">${MF.alle ? "☑️" : "⬜"} 👥 Alle Mitglieder</button>`
    + `<button type="button" class="chip" onclick="MF.alle=false;MF.personen=[];mfListe()">✖ Keiner</button>`;
  $("mfListe").innerHTML = andere.filter((m) => !q || m.name.toLowerCase().includes(q)).map((m) => `<label${okKl(m, MF.personen.includes(m.person_id))}>
    <input type="checkbox"${okAttr(m, MF.personen.includes(m.person_id))} ${(MF.alle && sammelOk(m) && okFrei(m)) || MF.personen.includes(m.person_id) ? "checked" : ""} onchange="mfPerson('${m.person_id}', this.checked)"><span style="flex:1">${esc(m.name)}${okZusatz(m)}</span></label>`).join("") || '<p class="hinweis">Niemand gefunden.</p>'; // KC-CLUB-RC-PRUEFUNG (20.10.2026): leere Suche sichtbar machen
  const n = MF.alle ? frei.length : MF.personen.length;
  $("mfWer").innerHTML = `An: <b>${MF.alle ? "alle Mitglieder" : !n ? "noch niemand gewählt" : n <= 3 ? esc(MF.personen.map(zeName).join(", ")) : n + " Mitglieder"}</b>`;
  $("mfWege").innerHTML = TW_WEGE.map(([k, t]) => `<button type="button" class="chip${MF.wege.includes(k) ? " an" : ""}" aria-pressed="${MF.wege.includes(k)}" onclick="MF.wege=MF.wege.includes('${k}')?MF.wege.filter((x)=>x!=='${k}'):[...MF.wege,'${k}'];mfListe()">${MF.wege.includes(k) ? "☑️" : "⬜"} ${t}</button>`).join("");
}
function mfPerson(pid, an) {
  if (MF.alle) { MF.alle = false; MF.personen = MITGLIEDER.filter((m) => m.person_id !== ICH.person_id && sammelOk(m) && okFrei(m)).map((m) => m.person_id); }
  MF.personen = an ? [...new Set([...MF.personen, pid])] : MF.personen.filter((x) => x !== pid); mfListe();
}
async function mfSenden() {
  const text = ($("mfFrage")?.value || "").trim();
  if (text.length < 3) { melde("✍️ Bitte erst die Frage schreiben."); return $("mfFrage")?.focus(); }
  if (!MF.alle && !MF.personen.length) return melde("👤 Bitte mindestens ein Mitglied wählen – oder „Alle Mitglieder“.");
  if (!MF.wege.length) return melde("📣 Bitte wählen, wie die Frage ankommen soll.");
  try {
    const r = await api("mf_senden", { frage: text, an_alle: MF.alle, personen: MF.alle ? [] : MF.personen, kanaele: MF.wege });
    $("mfBlatt")?.remove();
    melde(`📤 Frage an ${r.empfaenger} ${r.empfaenger === 1 ? "Mitglied" : "Mitglieder"} geschickt${r.ausgenommen ? ` (${r.ausgenommen} möchten nicht gefragt werden)` : ""}.`);
    twFrageStart();
  } catch (e) { meldeFehler(e); }
}
function mfZeigen() {
  const z = $("twMf"); if (!z) return;
  const an = TW.mf?.anMich || [], meine = (TW.mf?.meine || []).filter((f) => f.status === "offen");
  const offenAnMich = an.filter((x) => ["offen", "gelesen", "recherchiere"].includes(x.status));
  z.innerHTML = (an.length ? `<details class="tw-meine"${offenAnMich.length ? " open" : ""}><summary>❓ Fragen an dich (${offenAnMich.length})</summary>
      ${an.map((x) => `<div class="tw-frage-zeile mf-an" data-id="${esc(x.id)}"><b>${esc(x.von.vorname)} fragt: „${esc(x.frage)}“</b> <small class="hinweis">${esc(zeitKurz(x.erstellt_am))}</small>
        ${x.status === "beantwortet" ? `<p style="margin:2px 0 0">💡 Deine Antwort: ${twTextHtml(x.antwort)}</p>` : x.status === "weiss_nicht" || x.status === "nicht_fragen" ? `<p class="hinweis" style="margin:2px 0 0">${MF_STATUS[x.status].join(" ")}</p>` : ""}
        ${["offen", "gelesen", "recherchiere"].includes(x.status) ? `${x.status === "recherchiere" ? `<p class="hinweis" style="margin:2px 0">🔎 Du recherchierst – schreib die Antwort, wenn du sie hast.</p>` : ""}
          <div class="mf-knoepfe"><button type="button" class="knopf haupt klein" data-mf="antwort">✍️ Antworten</button>${x.status !== "recherchiere" ? `<button type="button" class="knopf klein" data-mf="recherchiere">🔎 Ich recherchiere und antworte dir</button>` : ""}<button type="button" class="knopf klein" data-mf="weiss_nicht">🤷 Ich weiß es nicht</button><button type="button" class="knopf klein" data-mf="nicht_fragen">🚫 Bitte nicht mehr fragen</button></div>` : ""}</div>`).join("")}</details>` : "")
    + (TW.mf?.aus ? `<p class="hinweis mf-aus">🚫 Du bekommst keine Fragen von Mitgliedern. <button type="button" class="tw-nicht" onclick="mfAus(false)">Wieder fragen lassen</button></p>` : "")
    + (meine.length ? `<details class="tw-meine" open><summary>👥 Deine Fragen an Mitglieder (${meine.length})</summary>
      ${meine.map((f) => `<div class="tw-frage-zeile"><b>„${esc(f.frage)}“</b> <small class="hinweis">${esc(zeitKurz(f.erstellt_am))}${f.an_alle ? " · an alle" : ""}</small>
        ${f.empfaenger.filter((e) => e.status === "beantwortet").map((e) => `<div class="mf-antw">💡 <b>${esc(e.name)}:</b> ${twTextHtml(e.antwort)}</div>`).join("")}
        <details class="mf-stand"><summary class="hinweis">${Object.entries(MF_STATUS).map(([k, [sym]]) => { const n = f.empfaenger.filter((e) => e.status === k).length; return n ? `${sym} ${n}` : ""; }).filter(Boolean).join(" · ")}</summary>
          ${f.empfaenger.map((e) => `<div>${MF_STATUS[e.status]?.[0] || "📨"} ${esc(e.name)} <small class="hinweis">${MF_STATUS[e.status]?.[1] || ""}</small></div>`).join("")}</details>
        <button type="button" class="tw-nicht" onclick="mfErledigt('${esc(f.id)}')">✅ Erledigt – Frage schließen</button></div>`).join("")}</details>` : "");
  z.querySelectorAll(".mf-an [data-mf]").forEach((b) => (b.onclick = () => mfAntwort(b.closest(".mf-an").dataset.id, b.dataset.mf)));
  const ungelesen = an.filter((x) => x.status === "offen").map((x) => x.id);
  if (ungelesen.length) api("mf_gelesen", { ids: ungelesen }).catch(stillFehler);
}
async function mfAntwort(id, art) {
  const x = (TW.mf?.anMich || []).find((y) => y.id === id); if (!x) return;
  let antwort = "";
  if (art === "antwort") {
    const r = await eingabe(`Deine Antwort an ${x.von.vorname}:\n„${x.frage}“`, "", { mehrzeilig: true }); if (r === null) return;
    antwort = r.trim(); if (!antwort) return melde("✍️ Bitte eine Antwort schreiben.");
  }
  if (art === "nicht_fragen" && !(await frage("Keine Fragen mehr bekommen?\nDu bekommst dann keine Fragen von Mitgliedern mehr. Unter „Frag Twinkey“ kannst du das jederzeit wieder einschalten.", { ja: "🚫 Nicht mehr fragen", gefahr: false }))) return;
  try {
    await api("mf_antwort", { id, art, antwort });
    melde({ antwort: `💡 Antwort an ${x.von.vorname} geschickt`, recherchiere: `🔎 ${x.von.vorname} weiß Bescheid, dass du recherchierst`, weiss_nicht: `🤷 ${x.von.vorname} weiß Bescheid`, nicht_fragen: "🚫 Du wirst nicht mehr gefragt" }[art]);
    await twLaden(); mfZeigen();
  } catch (e) { meldeFehler(e); }
}
async function mfAus(aus) { try { await api("mf_aus", { aus }); await twLaden(); mfZeigen(); melde(aus ? "🚫 Du wirst nicht mehr gefragt" : "👥 Mitglieder dürfen dich wieder fragen"); } catch (e) { meldeFehler(e); } }
async function mfErledigt(id) { try { await api("mf_erledigt", { id }); await twLaden(); mfZeigen(); melde("✅ Frage geschlossen"); } catch (e) { meldeFehler(e); } }

// Admin: offene Fragen beantworten (Push / E-Mail / Club-App) und Twinkey lernen lassen
function twAdminKnopf() {
  const z = $("twAdmin"); if (!z) return;
  const n = (TW.offen || []).length;
  z.innerHTML = ICH?.admin && TW.offen ? `<button type="button" class="knopf tw-admin-knopf" onclick="twOffenStart()">📥 Fragen an Twinkey beantworten${n ? ` (${n})` : " (keine offen)"}</button>` : "";
}
const TW_WEGE = [["app", "📱 In der Club-App"], ["push", "🔔 Push"], ["email", "✉️ E-Mail"]];
async function twOffenStart() {
  if (!ICH?.admin) return;
  $("twBlatt")?.remove(); await twLaden();
  const o = TW.offen || [];
  blattAuf("twOffenBlatt", `<h3 style="margin:0">📥 Fragen an Twinkey</h3>
    <p class="hinweis" style="margin:0">Diese Fragen konnte Twinkey nicht beantworten. Antwort schreiben (oder 🎤 sprechen), Weg wählen, senden. Verschickt wird erst mit <b>📤 Antwort senden</b>.</p>
    ${o.length ? o.map((x) => `<div class="karte tw-offen" data-id="${esc(x.id)}">
      <div><b>${esc(x.name)}</b> <small class="hinweis">${esc(zeitKurz(x.erstellt_am))}</small></div>
      <label class="hinweis">Frage <small>(für Twinkeys Wissen gern allgemein formulieren)</small><input class="tw-f" maxlength="300" value="${esc(x.frage)}"></label>
      <label class="hinweis">Antwort<textarea class="tw-a" data-diktat rows="4" maxlength="2000" placeholder="Deine Antwort …"></textarea></label>
      <div class="hl-chips">${TW_WEGE.map(([k, t]) => `<button type="button" class="chip${k !== "email" ? " an" : ""}" data-weg="${k}" aria-pressed="${k !== "email"}">${k !== "email" ? "☑️" : "⬜"} ${t}</button>`).join("")}</div>
      <button type="button" class="chip tw-wissen" aria-pressed="false">⬜ 🧠 Twinkey merkt sich das (für alle)</button><small class="hinweis" style="display:block;margin:2px 0 6px">Nur anhaken, wenn die Antwort für alle passt – nicht bei persönlichen Antworten wie „Hallo Wilfried …“.</small><!-- 2.257.0 KC-CLUB-TWINKEY-MERKEN-AUS (Wunsch Hansi): Standard aus -->
      <div class="knoepfe"><button type="button" class="knopf haupt" data-tw="senden">📤 Antwort senden</button><button type="button" class="knopf" data-tw="weg">🗑️ Verwerfen</button></div></div>`).join("")
      : `<p>🎉 Keine offenen Fragen.</p>`}
    <div id="twBeantwortet"></div><div id="twGelernt"></div>
    <button class="knopf" onclick="$('twOffenBlatt').remove()">Schließen</button>`);
  twBeantwortetZeigen(); twGelerntZeigen();
  document.querySelectorAll("#twOffenBlatt .chip").forEach((c) => (c.onclick = () => { const an = !c.classList.contains("an"); c.classList.toggle("an", an); c.setAttribute("aria-pressed", an); c.textContent = (an ? "☑️" : "⬜") + c.textContent.slice(c.textContent.indexOf(" ")); }));
  document.querySelectorAll("#twOffenBlatt [data-tw]").forEach((b) => (b.onclick = () => twOffenAktion(b.closest(".tw-offen"), b.dataset.tw, b)));
}
// KC-CLUB-TWINKEY-BEANTWORTET (2.255.0, Wunsch Hansi „hat Wilfried die Push bekommen? Wo sehe ich das?“): die letzten 30 Antworten –
// Text, Wege, Versandergebnis, in der App gelesen. Unbekannt bleibt unbekannt (Regel 11): ohne Versand-Eintrag „Ergebnis unbekannt“, nie ✅.
function twBeantwortetZeigen() {
  const z = $("twBeantwortet"); if (!z || !ICH?.admin) return;
  const b = TW.beantwortet || [];
  const wegTxt = (x) => {
    const v = x.versand, raus = (x.kanaele || []).filter((k) => k !== "app"), t = [];
    if (raus.length) t.push(`${raus.map((k) => k === "push" ? "🔔 Push" : "✉️ E-Mail").join(" + ")}: ${!v ? "❔ Ergebnis unbekannt" : v.fehler ? `⚠️ ${v.gesendet || 0} gesendet, ${v.fehler} Fehler` : v.gesendet ? "✅ gesendet" : "⚠️ nichts gesendet (kein Empfangsweg)"}`);
    if ((x.kanaele || []).includes("app")) t.push(`📱 Club-App: ${x.gelesen ? "👀 gelesen" : "⏳ noch nicht gelesen"}`);
    return t.join(" · ");
  };
  z.innerHTML = `<details class="karte tw-gelernt"><summary><b>📤 Beantwortet (${b.length})</b></summary>
    <p class="hinweis" style="margin:4px 0 8px">Deine letzten Antworten: wer gefragt hat, was du geschrieben hast, wie sie rausging und ob sie gelesen wurde. Eine Kopie bekommst du außerdem per E-Mail.</p>
    ${b.length ? b.map((x) => `<div class="tw-gelernt-eintrag"><div><b>${esc(x.name)}</b> <small class="hinweis">${esc(zeitKurz(x.beantwortet_am))}${x.wissen ? " · 🧠 gemerkt" : ""}</small></div>
      <div><small class="hinweis">Frage:</small> ${esc(x.frage)}</div><div class="tw-antwort-text">${twTextHtml(x.antwort || "")}</div><small>${wegTxt(x)}</small></div>`).join("") : '<p class="hinweis" style="margin:0">Noch keine Antworten.</p>'}</details>`;
}
// KC-CLUB-TWINKEY-VERGESSEN (2.253.0, Wunsch Hansi nach „Kochbild“ doppelt gemerkt): Liste „🧠 Was Twinkey gelernt hat“ mit „Vergessen“.
// Vergessen nimmt die Antwort nur aus Twinkeys Wissen – die fragende Person behält ihre Antwort unter „📬 Deine Fragen“.
function twGelerntZeigen() {
  const z = $("twGelernt"); if (!z || !ICH?.admin) return;
  const w = TW.wissen || [];
  z.innerHTML = `<details class="karte tw-gelernt"${w.length && w.length <= 5 ? " open" : ""}><summary><b>🧠 Was Twinkey gelernt hat (${w.length})</b></summary>
    <p class="hinweis" style="margin:4px 0 8px">Diese Antworten zeigt Twinkey allen – vor seinen eigenen. Doppelt, veraltet oder an eine Person gerichtet? Dann <b>🗑️ Vergessen</b>. Die fragende Person behält ihre Antwort.</p>
    ${w.length ? w.map((x) => `<div class="tw-gelernt-eintrag"><b>${esc(x.frage)}</b><div class="hinweis">${twTextHtml(String(x.antwort || "").slice(0, 220))}${String(x.antwort || "").length > 220 ? " …" : ""}</div>
      <button type="button" class="knopf klein" onclick="twVergessen('${esc(x.id)}', this)">🗑️ Vergessen</button></div>`).join("") : '<p class="hinweis" style="margin:0">Twinkey hat noch nichts gelernt.</p>'}</details>`;
}
async function twVergessen(id, knopf) {
  const x = (TW.wissen || []).find((w) => w.id === id); if (!x) return;
  if (!(await frage(`Twinkey soll das vergessen?

„${x.frage}“

Twinkey zeigt diese Antwort dann niemandem mehr. Die fragende Person behält ihre Antwort.`, { ja: "🗑️ Vergessen" }))) return;
  knopf.disabled = true;
  try { await api("twinkey_vergessen", { id }); TW.wissen = TW.wissen.filter((w) => w.id !== id); TW_INDEX = null; lsSetzen(TW_DATEN_KEY, JSON.stringify(TW.wissen)); twGelerntZeigen(); melde("🧠 Twinkey hat das vergessen."); }
  catch (e) { knopf.disabled = false; meldeFehler(e); } // Regel 11: nicht still als erledigt melden
}
async function twOffenAktion(k, was, knopf) {
  if (!k) return; const id = k.dataset.id;
  if (was === "weg") {
    if (!(await frage("Frage verwerfen?\nSie verschwindet aus der Liste. Die fragende Person bekommt keine Antwort.", { ja: "🗑️ Verwerfen" }))) return;
    try { await api("twinkey_verwerfen", { id }); k.remove(); melde("🗑️ Frage verworfen."); } catch (e) { melde("⚠️ " + (e?.message || "Ging nicht.")); }
    return;
  }
  const antwort = k.querySelector(".tw-a").value.trim(), kanaele = [...k.querySelectorAll("[data-weg].an")].map((c) => c.dataset.weg);
  if (antwort.length < 2) { melde("✍️ Bitte erst eine Antwort schreiben."); k.querySelector(".tw-a").focus(); return; }
  if (!kanaele.length && !(await frage("Keinen Weg gewählt?\nDie Antwort wird nur gespeichert – die Person bekommt keinen Hinweis.", { ja: "Trotzdem speichern" }))) return;
  knopf.disabled = true;
  try {
    await api("twinkey_antworten", { id, antwort, kanaele, frage: k.querySelector(".tw-f").value.trim(), wissen: k.querySelector(".tw-wissen").classList.contains("an") });
    k.remove(); TW_INDEX = null;
    melde(`📤 Antwort gesendet${kanaele.length ? " – " + kanaele.map((x) => TW_WEGE.find(([k2]) => k2 === x)[1]).join(" + ") : ""}.`);
  } catch (e) { knopf.disabled = false; melde("⚠️ " + (e?.message || "Ging nicht.")); }
}
const SU_ZEITRAUM = [["", "Jederzeit"], ["30", "Letzte 30 Tage"], ["jahr", "Dieses Jahr"], ["vorjahr", "Letztes Jahr"], ["eigen", "Von – bis …"]];
try { const f = JSON.parse(localStorage.getItem("kc_club_suche_filter") || "null"); if (f) Object.assign(SU, { bereiche: f.bereiche || SU.bereiche, sortierung: f.sortierung || "datum" }); } catch (e) { stillFehler(e); }
const suMerken = () => { try { localStorage.setItem("kc_club_suche_filter", JSON.stringify({ bereiche: SU.bereiche, sortierung: SU.sortierung })); } catch (e) { stillFehler(e); } };
const suLetzte = () => { try { return JSON.parse(localStorage.getItem("kc_club_suche_letzte") || "[]"); } catch { return []; } };
function suLetzteMerken(q) { try { const l = [q, ...suLetzte().filter((x) => x !== q)].slice(0, 5); localStorage.setItem("kc_club_suche_letzte", JSON.stringify(l)); } catch (e) { stillFehler(e); } }
// App-Funktionen: ohne Server, aus den Kacheln + Einstellungen
// 2.23.94 (Wunsch Hansi): diese Admin-Werkzeuge erscheinen nie in der Suche – auch nicht beim Admin selbst
const SU_NIE = new Set(["ad-inkognito"]);
function suAppListe() {
  const ein = (id) => () => suEinstellung(id);
  const feste = [
    ["🔔", "Push-Benachrichtigungen", "push benachrichtigung mitteilung handy", ein("pushStatus")], ["🔊", "Ton", "ton klingel laut", ein("setTon")],
    ["🌙", "Nicht stören (Ruhezeit)", "nicht stören ruhezeit nacht stumm", ein("ruheAn")], ["🔠", "Schriftgröße", "schrift gross groß lesen", ein(einfach() ? "setGrossE" : "setGross")],
    ["🎨", "Farbe & Design", "farbe design aussehen", ein(einfach() ? "designWahlE" : "designWahl")], ["🌗", "Tag/Nacht umschalten", "dunkel hell nacht tag", () => dunkelUmschalten()],
    ["🎂", "Geburtstag anzeigen", "geburtstag", ein("setGeburtstag")], ["🎉", "Runde Geburtstage (Alter für die Clubleitung)", "runder geburtstag alter jubiläum", ein("setRundGeburtstag")], ["🟢", "Online sichtbar", "online sichtbar unsichtbar", ein("setOnline")], ["🗣️", "Stimme zum Vorlesen", "stimme vorlesen sprache ansage roboter klang", ein("setStimme")], ["🎲", "Spiele: herausfordern erlauben", "spiele spiel tic tac toe schach bauernskat skat karten küchenterror quiz herausfordern", ein("setSpiele")], ["🎲", "Spiel-Einladung beim Start", "spiel einladung start lust partie keine spiele", ein("setSpielEinl")], ["🎓", "Einweisung beim ersten Öffnen", "einweisung erklärung hilfe anleitung neu", ein("setEinw")], ["🕒", "Zuletzt da anzeigen", "zuletzt da online gesehen", ein("setZuletzt")],
    ["🆘", "Notfallkontakt", "notfall kontakt", ein("nfName")], ["📆", "Kalender verbinden (Handy-Kalender: iPhone, Google, Outlook)", "kalender abo handy ical verbinden webcal iphone ipad mac google outlook termine automatisch", () => kalVerbinden()],
    ["📱", "Meine Geräte", "geräte handy tablet abmelden", () => geraeteBlatt()], ["📡", "Verbindung prüfen", "verbindung internet led server", () => verbindungBlatt()],
    ["🔄", "Update prüfen", "update version neu", () => updateKachel()], ["🟢", "Mein Status", "status urlaub verfügbar krank", () => statusBlatt()],
    ["👨‍🍳", "Über die App (Entwickler)", "über app entwickler hansi koch info autor wer gebaut", () => entwicklerZeigen()], // KC-CLUB-ENTWICKLER (2.23.32)
    ["🖨️", "Leeren Wunschbogen drucken (Dienstwünsche)", "wunschbogen bogen drucken dienstwunsch matrix papier qr", () => wbStart()], // KC-CLUB-WUNSCHBOGEN (2.23.28)
    ["👀", "Ansicht wechseln (einfach/erweitert)", "ansicht einfach erweitert kacheln", () => ansichtWechseln()], ["🧪", "Test an mich", "test push mail ausprobieren", () => testAnMichStarten()],
    ["🆘", "Problem melden", "problem fehler hilfe melden", () => fpProblemMelden()], ["👥", "Wer ist online?", "online wer", () => onlineBlatt()],
    ["📍", "Standort teilen", "standort teilen wo bin ich", () => stBlatt()],
    // 2.508.0 KC-CLUB-HILFE-NACHTRAG-3: neue Möglichkeiten direkt über die Lupe
    ["📊", "Dienstzeiten-Übersicht (wer kann wann)", "dienstzeiten übersicht weihnachtsmarkt wer kann wann dienst plan balken", () => dvStart()],
    ["📐", "Ecken der Kacheln (eckig bis rund)", "ecken kacheln rund eckig abgerundet regler slider radius form", () => einstiegHin("effekte", "setKachelEcken")],
    ["🌗", "Schatten einstellen (Stärke, Farbe, Position)", "schatten schattenfarbe schattenstärke schattenposition knöpfe kacheln kopf tiefe 3d", () => einstiegHin("effekte", "setSchatten")],
    ["🎪", "Kopf-Effekt wählen (Jalousie, Vorhang, Glocke …)", "kopf effekt jalousie vorhang theater servierglocke marktbude climber einrollen", () => einstiegHin("effekte", "setKopfEffekt")],
    ["⌨️", "Tippgeräusche (Tastatur, Schreibmaschine)", "tippgeräusche tastatur schreibmaschine tippen hören live", () => einstiegHin("benachrichtigung", "setTippTon")],
    ["🎁", "Geburtstags-Vogel ansehen", "geburtstag vogel geschenk happy birthday blumenstrauß", () => gbvVorschau()],
    ["🍽️", "Clubabend (Tagesordnung, Anwesende)", "clubabend sitzung tagesordnung anwesend abhaken", () => caOeffnen(!!ICH?.vorstand)], // 2.569.0 KC-CLUB-CLUBABEND: Clubleitung auch vorher als Vorschau
    ["🖼️", "Chat: nur den Hintergrund zeigen (Nachrichten ausblenden)", "hintergrund chat nachrichten ausblenden verstecken nur meine nur andere filter bild ansehen", () => hzZuEintrag("h:chat_filter")], // 2.591.0
    ["🧭", "Einstellungen erklärt (alle Einstellungen wie im Explorer)", "einstellungen erklärt erklärung übersicht alle einstellungen explorer wegweiser anleitung voreinstellungen was bewirkt bedeutet schritt für schritt", () => ewStart()], // 2.534.0
    // 2.955.0 KC-CLUB-HILFE-2955 (Wunschliste #92): Neuheiten 2.885.0–2.954.0 – auch per 🎤 Sprachsuche; Admin/Clubleitung nur mit der Rolle
    ["⌃", "Kopf einfahren (ein Knopf, vier Stufen)", "kopf einrollen einfahren einklappen zuklappen aufklappen knopf pfeil punkte stufen felder laufschrift leds statusleiste lange drücken platz jalousie", () => hzZuEintrag("h:kopf_knopf")],
    ["👀", "Ausgeblendete Kacheln anzeigen (👀 / 🙈)", "ausgeblendet ausgeblendete verborgen versteckt kacheln anzeigen zeigen hervorholen augen affe umschalten knopf oben verbergen einblenden", () => hzZuEintrag(einfach() ? "h:kachel_aus" : "h:ka_kopf_toggle")],
    ["🇬🇧", "Sprache: Deutsch oder English (Flagge)", "sprache englisch english deutsch flagge fahne language britisch umschalten übersetzen", () => hzZuEintrag("h:sprache_flagge")],
    ["📶", "Verbindungs-Balken oben rechts (WLAN, Mobilfunk)", "verbindung balken striche signal empfang wlan mobilfunk netz schwach gut 5g 4g internet", () => hzZuEintrag("h:netz_balken")],
    ["⏳", "Erinnerung vor Fristen (Protokoll, Abstimmung, Terminumfrage)", "frist fristen erinnerung erinnern einspruch protokoll abstimmung abstimmen terminumfrage läuft ab morgen vorher", ein("fristTage")],
    ["🔴", "„… ist offline“-Meldung (nach etwa 1 Minute)", "offline abgemeldet verlassen weg push meldung an- und abmelden online", () => hzZuEintrag("h:offline_push")],
    ["📤", "Kontakt weiterleiten (auch an Personen außerhalb des Clubs)", "kontakt weiterleiten weitergeben telefonnummer adresse fremde außerhalb extern visitenkarte vcf teilen", () => hzZuEintrag("h:kontakt_extern")],
    ["✏️", "Terminanfrage ändern / ergänzen", "terminanfrage anfrage ändern ergänzen nachtragen punkte dazu bescheid geben bearbeiten", () => hzZuEintrag("h:ta_aendern")],
    ["📋", "Terminanfrage als Tagesordnung / Besprechungsvorlage", "tagesordnung besprechung besprechungsvorlage vorlage punkte top terminanfrage drucken schreiblinien", () => hzZuEintrag("h:ta_tagesordnung")],
    ["📝", "Besprechungs-Protokoll schreiben (PDF auf Briefkopf)", "protokoll besprechung besprechungsprotokoll terminanfrage pdf briefkopf kopie an mich so sieht ergebnis wer bis wann", () => hzZuEintrag("h:ta_protokoll")],
    ["🔄", "Gegenvorschlag bei Terminanfragen erlauben", "gegenvorschlag erlauben andere zeit vorschlagen zeit fest terminanfrage schloss", () => hzZuEintrag("h:anfrage_status")],
    ["↔️", "Gegenvorschlag zu einem Thema (A oder B)", "gegenvorschlag vorschlag thema andere idee alternative a oder b unterstützen stimme wandert tagesordnung", () => hzZuEintrag("h:gegenvorschlag_thema")],
    ...(ICH?.vorstand || ICH?.admin ? [["📒", "Buchungsliste der Erstattungen (Kassenwart)", "buchungsliste buchung erstattungen kassenwart summen km fahrtkosten bar überwiesen excel csv", () => hzZuEintrag("h:buchungsliste")],
      ["🏷️", "Preisetiketten drucken", "preisetiketten etiketten preis preise etikett kasse warengruppe qr pfand bar drucken", () => hzZuEintrag("h:preis_etiketten")]] : []),
    // 2.855.0 KC-CLUB-HILFE-NACHTRAG-6: Neuheiten 2.672.0–2.847.0 (nur Mitglieder-Funktionen) – auch per 🎤 Sprachsuche
    ["✔️", "Lese-Stand in der Chat-Übersicht (17 → ✓✓ 10 · ✓✓ 4)", "lesestand übersicht chatliste empfänger angekommen gelesen blaue haken zahlen deine letzte", () => hzZuEintrag("h:lesestand_liste")],
    ["🎬", "Videos im Fotoalbum (Handy-Video hochladen, ansehen)", "video videos handyvideo film filmen aufnehmen hochladen fotoalbum abspielen speichern", () => { zeige("fotos"); setTimeout(() => faArt("videos"), 300); }],
    ["💾", "Fotos platzsparend hochladen", "platzsparend platz klein speicher normale größe foto hochladen album voll", () => hzZuEintrag("h:foto_platz")],
    ["🔤", "Text fett, kursiv, durchgestrichen oder farbig", "fett kursiv durchgestrichen hervorheben markieren farbe textmarker sternchen formatieren", () => hzZuEintrag("h:fett")],
    ["🗄️", "Archiv: drucken, senden, in einen Ordner legen (⋮)", "archiv clubleben anhang drucken senden teilen speichern ordner ablegen kopie protokoll pdf", () => hzZuEintrag("h:archiv_mehr")],
    ["✏️", "Angefangene Nachricht fortsetzen (Entwurf)", "entwurf angefangen fortsetzen verwerfen weg verloren halb geschrieben", () => hzZuEintrag("h:entwurf")],
    ["§", "Impressum", "impressum anbieter anschrift kontakt verantwortlich rechtliches", () => impressumZeigen()],
    ["💡", "Meine Tipps (von der Clubleitung)", "tipp tipps meine lösung rückmeldung geholfen unterstützung clubleitung", () => tippMeine()],
    ["🗂️", "Erledigte Vorschläge", "vorschlag vorschläge erledigt alt weg verschwunden protokoll behandelt", () => hzZuEintrag("h:vorschlag_erledigt")],
    ["✏️", "Register im eigenen Ordner umbenennen", "register umbenennen ordner archiv name ändern", () => hzZuEintrag("h:register_umbenennen")],
    ["📖", "Umblättern wie im Prospekt", "umblättern blättern seite umklappen buch prospekt effekt", () => hzZuEintrag("h:umblaettern")],
    ["🧮", "Rechnen per Sprache (Tischrechner)", "rechnen rechne rechner taschenrechner prozent ausrechnen mal plus minus", () => rechnerOeffnen()],
    ["📌", "Neue Zettel an der Pinnwand (Zahl, Info-Laufband)", "pinnwand neu zettel geht nicht auf von selbst öffnen pulsiert zahl", () => hzZuEintrag("h:pinnwand_neu_puls")],
    ["🚪", "Beim Verlassen: „du hast noch …“", "verlassen schließen beenden rückfrage noch offen später erinnern", () => hzZuEintrag("h:app_schliessen")],
    ["🗂️", "Chat-Liste gliedern (Zeit, Art, Name) / lange Liste", "gliederung nachrichten übersicht abschnitte aufklappen zuklappen zeit art name ungelesen oben lange liste sortieren", ein("setUhGlied")],
    ["↕️", "Abschnitte der Chat-Liste verschieben (z. B. Einzelchats nach oben)", "abschnitt verschieben reihenfolge einzelchats gruppen oben unten pfeil chat liste", () => hzZuEintrag("h:nachrichten_reihe")],
    ["🔣", "Knöpfe oben in Nachrichten (Symbol oder Text)", "knöpfe oben nachrichten symbol symbole text leiste gemerkt lesezeichen favoriten", ein("setKomSym")],
    ["💬", "Knopf Nachrichten blinkt (grün, orange, rot)", "blinkt blinken nachrichten knopf unten leiste grün orange rot ungelesen alt farbe zahl", () => hzZuEintrag("h:nachrichten_blinkt")],
    ["✍️", "Grußformel einsetzen (Liebe Grüße, Danke und Gruß …)", "grußformel gruss gruß grüße liebe grüße danke und gruß freundliche grüße bis bald unterschrift abschluss chat", () => hzZuEintrag("h:grussformel")],
    ["🟢", "Namen der Online-Mitglieder oben im Kopf", "online namen kopf laufschrift wer ist da grün antippen chat", () => hzZuEintrag("h:online_namen")],
    ["🔢", "App-PIN / Sichtschutz", "pin app-pin sperre sichtschutz verdeckt gesperrt code zahlen schutz vergessen", ein("pinKnopf")],
    ["⚠️", "„Vorsicht“ an einem Link", "vorsicht link warnung verdächtig gefährlich betrug phishing", () => hzZuEintrag("h:link_vorsicht")],
    ["📱", "„Neues Gerät – warst du das?“", "neues gerät warst du das fremd anmeldung sicherheit abmelden", () => hzZuEintrag("h:neues_geraet")],
    ["📞", "Sehen, wer telefoniert / anklopfen zum Dazukommen", "telefoniert telefonat gespräch anklopfen dazukommen konferenz hörer", () => hzZuEintrag("h:gespraeche")],
    ["📞", "Telefonate für andere sichtbar (ein/aus)", "telefonieren sichtbar privat gespräche zeigen", ein("setGespraeche")],
    ["✍️", "Protokoll schreiben (Schriftführer, vertagt, Info an Mitglieder)", "protokoll schreiben entwurf schriftführer wird noch geklärt vertagt verschoben nicht geschafft tagesordnung info an mitglieder", () => hzZuEintrag("h:protokoll_schreiben")],
    ["🗄️", "Vorschlag, Spende oder Abstimmung in Ordner ablegen", "vorschlag spende abstimmung in ordner ablegen archiv aufheben register ergebnis speichern", () => hzZuEintrag("h:vorschlag_ordner")],
    ["🧹", "Film: Deine App – so, wie du sie willst (aufräumen)", "film app zu voll aufräumen kacheln ausblenden verschieben einfach erweitert kachelgröße kopf einrollen startmeldungen", () => filmZeigen("ansichtfilm")],
    ["🕰️", "Stunden-Uhr schließen oder ausschalten (rotes ✕)", "stundenuhr uhr schließen ausschalten rotes x big ben gong", () => hzZuEintrag("h:stundenuhren")],
    // 2.671.0 KC-CLUB-HILFE-NACHTRAG-5: Neuheiten 2.534.0–2.668.0 (nur Mitglieder-Funktionen) – auch per 🎤 Sprachsuche
    ["🧑‍🍳", "Twinkey hilft von selbst (Hilfe-Angebot an/aus)", "hilfe von selbst twinkey meldet sich hilfestellung angebot nervt abschalten video hilfe lesen nicht mehr anbieten", () => einstiegHin("ansagen", "setHs")], // 2.710.0
    ["🕰️", "Fallblatt-Uhr in der Termin-Kachel (Countdown wie am Bahnhof)", "fallblatt falluhr fallblattuhr blätteruhr klappuhr klappkarten bahnhof bahnhofsuhr countdown termin terminkachel kachel info feld rechts tage zähler darstellung normal", () => einstiegHin("startseite", "cdWahl")], // 2.701.0 (Hansi: Suche fand sie nicht)
    ["⏰", "Wecker, Stoppuhr, Timer (große Uhr)", "wecker wecken stoppuhr timer eieruhr kurzzeitwecker countdown alarm klingeln uhr runden", () => esOeffnen("uhr")],
    ["🔊", "Wecker/Timer ohne Ton („Antippen für Ton“)", "wecker timer stumm kein ton leise hört nichts antippen für ton klingelt nicht", () => hzZuEintrag("h:wecker_ton")],
    ["🎬", "Effekt beim Register-Wechsel (Kachel-Zug, Hereindrehen …)", "kachel effekt register wechsel hereindrehen kachelzug zug spielautomat seifenblasen magnet pfanne einfliegen fallblatt abwechselnd zufall", () => einstiegHin("effekte", "regEffektWahl")],
    ["📤", "„Wie verschicken?“ – Voreinstellung (E-Mail, Push, WhatsApp, nur App)", "wie verschicken versand wahl voreinstellung nicht mehr fragen nervt nur email nur push nur in der app whatsapp alles anhang mehrere empfänger chat merken", () => einstiegHin("benachrichtigung", "vwVorwahlWahl")],
    ["➕", "Weitere Empfänger dazunehmen (➕ auch an)", "weitere empfänger auch an plus hinzufügen dazu runde mehrere personen chat erweitern", () => hzZuEintrag("h:weitere_empfaenger")],
    ["✏️", "Nachricht oder Bildunterschrift ändern", "nachricht ändern bearbeiten bildunterschrift unterschrift foto text korrigieren vertippt", () => hzZuEintrag("h:nachricht_aendern")],
    ["⏳", "Sanduhr an der Nachricht (Warteschlange)", "sanduhr warteschlange wartet senden nochmal fehler ausrufezeichen hängt", () => hzZuEintrag("h:sende_schlange")],
    ["📩", "Geplante Nachricht vorher abrufen", "geplant vorher abrufen jetzt abrufen zeitgesteuert später senden wecker", () => hzZuEintrag("h:geplant_vorab")],
    ["👋", "Anklopfen: schreiben oder sprechen", "anklopfen schreiben sprechen klopfen blass deaktiviert nicht online verpasst zurück anklopfen", () => hzZuEintrag("h:anklopfen_wahl")],
    ["🧹", "Zettel nur bei Lesern abnehmen", "zettel abnehmen pinnwand gelesen leser nur bei manchen teilweise", () => hzZuEintrag("h:pinnwand_teil_ab")],
    ["📋", "Abstimmung mit mehreren Fragen / Ankreuzbogen", "abstimmung mehrere fragen überschrift umfrage freie antwort ankreuzbogen ergebnis drucken fragebogen", () => hzZuEintrag("h:abstimmung_mehrere")],
    ["💬", "Ausdruck in der Club-App senden (PDF)", "ausdruck pdf in der club-app senden druckvorschau anlage schicken", () => hzZuEintrag("h:druck_pdf")],
    ["🍽️", "Clubabend Live (am Abend)", "clubabend live heute abend tagesordnung wer ist da fotos", () => hzZuEintrag("h:clubabend_live")],
    ["📸", "Mein Clubmoment (Unser Clubjahr)", "clubmoment clubjahr heft foto einreichen schönster moment weihnachtsessen", () => hzZuEintrag("h:clubmoment")],
    ["✨", "Chats mit Neuem markiert (golden)", "golden markiert neue nachrichten übersicht rahmen pulsiert", () => hzZuEintrag("h:chat_neu_markiert")],
    // 2.533.0 KC-CLUB-HILFE-NACHTRAG-4: Verschlüsseln, Schlüsselbund, Versand-Leiste, Teilen, Diashow, PDF – auch per 🎤 Sprachsuche
    ["🔒", "Nachricht verschlüsselt senden (Schloss, Schlüssel)", "verschlüsseln verschlüsselt verschlüsselung geheim schloss schlüssel kennwort passwort code geheimnachricht sicher senden", () => hzZuEintrag("h:verschluesselt")],
    ["🔑", "Schlüsselbund (verschlüsselt ohne Eintippen)", "schlüsselbund schlüssel bund datei einlesen partner zweier chat verschlüsselt automatisch", () => hzZuEintrag("h:schluesselbund")],
    ["🕵️", "Erklär-Video: Geheim schreiben (verschlüsseln)", "video geheim verschlüsseln verschlüsselt schlüssel schlüsselbund geheimagent agent erklär", () => rgListeAbspielen(["geheim"])],
    ["✉️", "Ich will gar nicht verschlüsseln (Schloss aus)", "schloss aus versehen schlüssel eingeben nicht verschlüsseln normal senden ausschalten", () => hzZuEintrag("h:verschluesselt")],
    ["📝", "Normal, Wichtig, Express (Leiste über dem Schreibfeld)", "versand leiste versandleiste normal wichtig express immer zeigen ausrufezeichen dringend", () => einstiegHin("benachrichtigung", "setWichtigFrage")],
    ["🔇", "Tippgeräusch im Chat schnell aus (Lautsprecher)", "lautsprecher tippgeräusch tippton aus stumm klein zeile chat", () => hzZuEintrag("h:tippgeraeusche")],
    ["✍️", "„… schreibt dir gerade“ (Hinweis oben)", "schreibt dir gerade diktiert sprachnachricht hinweis oben tippt stift", () => hzZuEintrag("h:schreibt_hinweis")],
    ["📥", "Teilen → Köcheclub (Ablagekorb)", "teilen ablagekorb galerie whatsapp mail dateimanager datei foto schicken hochladen dublette", () => hzZuEintrag("h:ablagekorb")],
    ["▶️", "Diashow aus dem Fotoalbum (mit Musik)", "diashow fotoalbum album fotos musik club-song abspielen", () => { melde("▶️ Im Fotoalbum oben auf „▶️ Diashow“ tippen – Musik wählen, Album antippen"); zeige("fotos"); }],
    ["📄", "PDF aus der Druckvorschau (z. B. Erstattung)", "pdf drucken ausdrucken druckvorschau briefbogen erstattung antrag speichern teilen", () => hzZuEintrag("h:druck_pdf")],
    ["⭐", "Gemerkte Nachrichten", "gemerkt merken stern favorit", () => { zeige("nachrichten"); gemerktZeigen(); }],
    // 2.396.0 KC-CLUB-HILFE-NEUHEITEN
    ["⭐", "Favoriten (Lieblings-Chats)", "favoriten favorit stern sternchen lieblings chat wichtig oft", () => { zeige("nachrichten"); uhFavAnsicht(true); }],
    ["🤖", "Autoantwort (wenn ich nicht da bin)", "autoantwort abwesend abwesenheit urlaub krank automatisch antworten nicht da roboter", () => { zeige("nachrichten"); setTimeout(() => aaFenster(), 300); }], // KC-CLUB-AUTOANTWORT
    ["🏎️", "Express-Nachricht (5 am Tag)", "express eilig dringend sofort rennwagen schnell 5 tag zähler", () => { melde("🏎️ Im Chat über dem Schreibfeld „🏎️ Express“ anhaken – daneben steht, wie viele du heute schon hattest (z. B. 2/5)"); zeige("nachrichten"); }],
    ["↩️", "Nachricht zurückholen", "zurückholen zurueckholen vertippt zurücknehmen ändern korrigieren falsch", () => { melde("↩️ Nachricht antippen (PC: rechte Maustaste) → „Zurückholen und ändern“ – geht, solange sie noch niemand gelesen hat"); zeige("nachrichten"); }],
    ["⏰", "Nachricht später senden", "später senden planen zeit morgen montag wiederholen", () => { melde("⏰ Nachricht schreiben, unten auf ⏰ tippen und Zeit wählen"); zeige("nachrichten"); }],
    ["📨", "Offene Terminanfragen", "terminanfrage anfrage termin offen antworten einladung", () => zeige("termine")],
    // 18.10.2026 KC-CLUB-HILFE-AKTUELL: neue Funktionen seit 2.416.0 auch über die Lupe
    ["📣", "Info-Laufband auf der Startseite", "info laufband infoband infofeld meldungen startseite wichtig erledigen zusagen gratulieren ausblenden", () => hzZuEintrag("h:info_laufband")],
    ["🕰️", "Uhr zur vollen Stunde (Kuckuck, Big Ben, Kölner Dom …)", "kuckuck kuckucksuhr uhr volle stunde stundenschlag glocke glockenspiel big ben dom michel schiffsglocke standuhr ton", ein("setKuckuck")],
    ["✌️", "Schrift mit zwei Fingern größer/kleiner (an/aus)", "zoom zoomen zwei finger schrift größer kleiner auseinanderziehen ziehen geste", () => einstiegHin("darstellung")],
    ["⌨️", "Tastatur im Chat ein- und ausblenden", "tastatur einblenden ausblenden wegnehmen mehr nachrichten sehen chat", () => hzZuEintrag("h:tastatur_knopf")],
    ["▾", "Schreibbereich im Chat einklappen", "schreibbereich einklappen wegklappen schreibfeld kleiner mehr nachrichten", () => hzZuEintrag("h:schreiben_klappen")],
    ["✔️", "Gelesen von / Zugestellt an (Haken)", "gelesen zugestellt haken lesebestätigung wer hat gelesen blau grau angekommen", () => hzZuEintrag("h:gelesen_von")],
    ["📎", "Anlage an Vorschlag, Spende oder Terminanfrage", "anlage anhang foto pdf datei flyer skizze vorschlag spende terminfindung terminanfrage", () => hzZuEintrag("h:anlage_mitschicken")],
    ["🌐", "Clubtermin mit Webseite und Prospekt", "termin link webseite prospekt flyer anlage veranstalter laufband ankündigen", () => hzZuEintrag("h:termin_link_prospekt")],
    ["👋", "Ansage, wer gerade da ist", "wer ist da online ansage reinkommen öffnen ansagen stimme", () => einstiegHin("ansagen")],
    ["★", "Sonderstunden melden und Stand sehen", "sonderstunden sondereinsatz stunden melden stundenkonto gutgeschrieben einsatz grünkohl ohne einsatz hütte streichen spontan arbeit", () => mdStart()],
    ["📥", "Eingangskorb (Dokument annehmen, Ordner wählen)", "eingangskorb eingang dokument annehmen ablehnen ordner register archiv urkunde", () => hzZuEintrag("h:eingangskorb_mitglied")],
    ["👪", "Hinweise an Eltern (was Eltern bekommen)", "eltern elternhandy eltern-handy kind kinder hinweis push eltern", () => einstiegHin("privat")],
    ["🔬", "Internet-Tiefentest (Leitung prüfen)", "internet langsam hängt sanduhr schnecke wlan router leitung aussetzer störung speedtest test tiefentest kabel", () => ttOeffnen()],
    ["🕐", "Erinnerung an die Zeitumstellung", "zeitumstellung sommerzeit winterzeit uhr umstellen vor zurück", () => hzZuEintrag("h:zeitumstellung")],
    ["🪪", "Mein Ausweis-QR", "ausweis qr code mitgliedsnummer kasse stechuhr scanner bediener anmelden mitgliedsausweis karte", () => ausweisZeigen()], // 2.443.0
    ["📊", "Abstimmung im Chat", "abstimmung umfrage chat wer kommt", () => { melde("Im Chat auf 📎 tippen → „📊 Abstimmung“"); zeige("nachrichten"); }],
    ["🛡️", "Sicherheits-Check", "sicherheit sicher datenschutz verschlüsselung sicherung prüfen test", () => sicherheitStart()],
    ["🔕", "Chat stummschalten", "stumm stummschalten leise chat gruppe", () => { melde("Im Chat oben auf ⋮ tippen → 🔕 Stummschalten"); zeige("nachrichten"); }],
    ["⚡", "Schnellstart-Symbole auswählen", "schnellstart symbole schnell kachel", ein("ssWahl")], ["👋", "Anklopfen erlauben / Anklopfton", "anklopfen klopfen ton klingel", ein("setAnklopfen")],
    ["🙋", "Hilfe suchen (Wer kann helfen?)", "hilfe helfen helfer aufruf aufbau abbau tische tragen kochen spülen einkauf fahrdienst verkauf stand", () => { hlStart("helfen"); hilfeNeu(); }],
    ["📦", "Etwas ausleihen", "ausleihen leihen verleih stehtisch bierzelt garnitur pavillon zapfanlage glühwein kühlbox bräter warmhalte kabeltrommel", () => { hlStart("leihen"); leihNeu(); }],
    ["💝", "Spendenprojekt vorschlagen", "spende spenden spendenprojekt kinderhospiz geld verein", () => { zeige("vorschlaege"); vorschlagForm("spende"); }],
    ...(ICH?.buero ? [["🗂️", "Büro – Sitzung vorbereiten, Einladung", "büro buero sitzung vorbereiten tagesordnung einladung protokoll vorlage drucken eingang", () => buStart()]] : []),
    ["📸", "Bildschirmfoto der App", "bildschirmfoto screenshot foto bildschirm aufnahme zeigen problem", () => bfStart()],
    ...(frei("avatar") ? [["🧑‍🍳", "Mein Bild (Kochbild, Koch-Figur)", "kochbild profilbild profilfoto benutzerbild avatar avatare kochfigur koch-figur figur bild foto selfie baukasten bisherige einfache hochwertige hochwertig premium neue figuren bearbeiten ändern zuletzt früheres bild zurück verlauf mütze foto rahmen", () => avWahl()]] : []),
    ...(frei("avatar") && frei("avatar_baukasten") ? [["🧩", "Figur anpassen (Baukasten: Frisur, Brille, Schmuck, Kochjacke)", "anpassen individuell zusammenstellen baukasten frisur haare haarfarbe bart brille eigene brille ohrringe ohrring kette halskette piercing schmuck mütze kopfbedeckung kochjacke jacke schürze muster hintergrund halstuch falten stil", () => avBauen()]] : []), // 2.415.0 KC-CLUB-AVATAR-HILFE // 2.260.0 KC-CLUB-SUCHE-KOCHBILD (Fund Hansi)
    // 2.300.0 KC-CLUB-RUECKSEITE-HILFE (Wunsch Hansi „Suchfunktion bei der Lupe anpassen“): die Rückseite des Kopfes
    ["📄", "Eselsohr: Kopf umdrehen (Rückseite)", "eselsohr rückseite rueckseite kopf umdrehen ecke umgeknickt", () => esOeffnen(null)],
    ["🖼️", "Diashow (Fotos groß zeigen)", "diashow dia fotos bilder vollbild schau album musik club-song lied", () => esOeffnen("dia")],
    ["🖍️", "Tafel zum Skizzieren", "tafel kreide skizze zeichnen malen schwamm", () => esOeffnen("tafel")],
    ["📋", "Flipchart (umblättern, kariert, liniert)", "flipchart flip skizze zeichnen malen marker umblättern kariert liniert blanko papier", () => esOeffnen("flip")],
    ["🕰️", "Große Uhr", "uhr uhrzeit große uhr bahnhofsuhr fallblatt digital datum", () => esOeffnen("uhr")],
    ["🎭", "Bühne: Bewegung mit Twinkey", "bühne buehne bewegung turnen gymnastik sport übungen musik twinkey küche sitzen stehen", () => esOeffnen("buehne")],
    ["🎤", "Club-Song „Seit einundneunzig“ (Karaoke)", "club song lied hymne singen karaoke seit einundneunzig 1991 köcheclub werne schlager", () => { esOeffnen("buehne"); setTimeout(() => { if (ES.offen) bwClubSong(); }, 900); }], // 2.316.0
    ["🧩", "Rätsel: Wie gut kennst du Werne? (Bilderrätsel, Bestenliste)", "rätsel raetsel spiel quiz bilderrätsel pixel buzzer werne rathaus küche gewürze bestenliste wochen-rätsel", () => esOeffnen("raetsel")], // 2.339.0
    ["🪞", "Spiegel (Kamera, Pausbäckchen)", "spiegel kamera selfie pausbäckchen pausbacken dick gesicht", () => esOeffnen("spiegel")], // 2.314.0
    ["🎭", "Einladung zur Bewegung beim Start", "einladung bewegung start fragen bewegungseinheit sport frage", () => suEinstellung("setBwEinladung")],
    ["☑️", "Kacheln auswählen (anhaken, was auf die Startseite soll)", "kacheln auswählen anhaken haken kästchen verbergen ausblenden einblenden startseite club meins technik auswahl", () => suEinstellung("kaAuswahl")], // 2.421.0
    ["💡", "Vorschläge zur Startseite (Kacheln ausblenden, Funktionen freischalten)", "vorschlag vorschläge kacheln ausblenden verbergen freischalten nutzung gemerkt adaptiv startseite löschen", () => suEinstellung("setKachelVorschlag")], // 2.418.0
    ["🎚️", "Bühne: Musik / Stimme lauter oder leiser", "lautstärke lauter leiser regler musik stimme stumm bühne", () => esOeffnen("buehne")],
    // 2.344.0 KC-CLUB-HILFE-NACHTRAG: alle Möglichkeiten, die App anzupassen, auch über die Lupe
    ["🎭", "Thema wählen (Weihnachten, Herbst, Oktoberfest …)", "thema themen weihnachten herbst indian summer oktoberfest sim-jü simjue karneval halloween ostern karibik unterwasser weltraum sterne planet rakete astronaut ufo bauernhof kuh schwein hahn traktor stall kegeln kegelabend kegel bowling alle neune wild west wilder westen cowboy büffel tipi lagerfeuer kutsche meer fische taucher silvester winter sommer frühling paket kalender club-thema disco disko diskokugel dj schwarzlicht nebel tanzen tanzfläche", ein("themaWahl")],
    ["✍️", "Schrift des Themas (Begrüßung)", "schrift schriftart fraktur thema begrüßung", ein("themaSchriftAn")],
    ["🍂", "Jahreszeiten-Bild im Kopf (fest oder automatisch)", "jahreszeit jahreszeiten kopf bild herbst winter frühling sommer advent silvester laub schnee schneemann eichhörnchen iglu vorschau", ein("jzWahl")],
    ["🎏", "Deko an der Leiste (Wimpel, Lichterkette, Laternen)", "deko dekoration wimpel wimpelkette lichterkette lichter laternen lampions girlande leiste", ein("jzDekoWahl")],
    ["✨", "Ruhige oder lebendige Knöpfe (Animationen)", "animation animiert ruhig bewegung effekte knöpfe", ein("setAnimiert")],
    ["🪟", "Kachel- und Sende-Effekt (Jalousie, Papierflieger …)", "kachel effekt jalousie kartenstapel umdrehen hereindrehen wirbel drehen spielautomat walze seifenblasen magnet pfanne abwechselnd welle wackeln abschied senden papierflieger brieftaube uhu eule postauto", ein("regEffektWahl")],
    ["🐢", "Sparmodus / Akku sparen", "sparmodus sparen akku batterie strom langsam netz datensparen", ein("sparWahl")],
    ["🎨", "Erklär-Video: Meine App nach meinem Geschmack", "anpassen einstellen aussehen geschmack video themen farben jahreszeiten deko schrift", () => rgListeAbspielen(["anpassen"])],
    ["🗣️", "Videos: Stimme und Tempo wählen", "stimme video tempo langsam schneller vorlesen klingt komisch roboter sprecher erklär videos herunterladen thorsten dii", () => stimmenWahl()], // 2.348.0
    ["🎬", "Videos: Nachfrage nach eigenem Video (ein/aus, Später-Liste)", "video verweis nachfrage später gemerkt nicht mehr fragen erklär videos liste eigenes video", () => erklaerVideos()], // 2.346.0
    ["⏱", "Trainingsuhr auf der Bühne", "uhr training trainingsuhr zeit schon noch bühne twinkey", () => esOeffnen("buehne")],
    ["📧", "Dienstwünsche: Bestätigung per E-Mail", "dienstwunsch dienstwünsche bestätigung e-mail mail fertig zusammenfassung", () => dwOeffnen()],
    // 3.33.0 KC-CLUB-HILFE-3330: Neuheiten 2.955.0–3.32.0 – auch per 🎤 Sprachsuche; Clubleitung nur mit der Rolle, keine Admin-Funktionen
    ["💌", "Karte schicken (Gute Besserung, Geburtstag, Danke …)", "karte karten grußkarte genesungskarte gute besserung geburtstag glückwunsch danke hochzeit geburt beileid motiv spruch drucken", () => hzZuEintrag("h:karten_baukasten")],
    ["👥", "Gemeinsame Karte unterschreiben", "gemeinsame karte unterschreiben unterschrift club gesicht gute wünsche genesung", () => hzZuEintrag("h:karte_gemeinsam")],
    ["✨", "Kluge Helfer im Chat (Für dich, offene Fragen, noch nicht gelesen)", "kluge helfer für dich frage umfrage fotos album nachfragen noch nicht gelesen erinnern", ein("setKhFuerDich")],
    ["⏰", "Nachricht später erinnern / als Aufgabe übernehmen / Schnellantwort", "erinnern erinnerung nachricht später aufgabe übernehmen to-do schnellantwort bin dabei sprachnachricht text", () => hzZuEintrag("h:kh_erinnern")],
    ["📱", "„Ich lese lieber WhatsApp“", "whatsapp lieber lese wa automatisch öffnen doppelt schreiben", ein("setWaLieber")],
    ["📋", "WhatsApp-Nachrichten in die Club-App holen", "whatsapp holen einfügen kopieren teilen übernehmen wa nachricht", () => hzZuEintrag("h:wa_holen")],
    ["👥", "Schon eine Gruppe mit genau diesen Personen?", "gruppe vorhanden schon dort schreiben gleiche personen neuer chat weitere empfänger", () => hzZuEintrag("h:chat_vorhanden")],
    ["🖼️", "Foto aus dem Chat speichern / Anlage bereit", "foto speichern herunterladen bild chat gerät anlage hochladen senden gesperrt", () => hzZuEintrag("h:chatfoto_speichern")],
    ["📌", "Stand meiner Aufgabe melden", "aufgabe stand melden erledigt teilweise noch nicht protokoll sitzung wie steht's", () => hzZuEintrag("h:aufgaben_stand")],
    ["▾", "Alle Meldungen der Laufschrift als Liste", "laufschrift laufband liste alle meldungen pfeil aufklappen balken", () => hzZuEintrag("h:laufband_liste")],
    ["🚗", "Mitfahrgelegenheiten in der Laufschrift", "mitfahrt mitfahrgelegenheit laufschrift laufband ausgebucht sucht bietet", () => hzZuEintrag("h:mitfahrt_laufband")],
    ["🛞", "Rollkartei: rollen, Karte groß, Schloss", "rollkartei kartei rolle einrasten wischen karte groß schloss festhalten rastgeräusch rad", ein("setRkRolle")],
    ["📄", "Pläne Weihnachtsmarkt: Dienstplan und Wunschplan drucken", "dienstplan wunschplan pläne weihnachtsmarkt drucken pdf stand aktuell", () => hzZuEintrag("h:dp_plaene")],
    ["☀️", "Nachricht am Diensttag und bei Änderungen", "dienst nachricht morgen morgens diensttag änderung zeiten push", () => hzZuEintrag("h:dp_gruss")],
    ...(frei("dienst_stempel") ? [["🟢", "Zum Dienst an- und abmelden (Stempeluhr)", "stempeln stempeluhr stechuhr dienst beginnen beenden anmelden abmelden kasse", () => hzZuEintrag("h:dienst_stempeln")]] : []),
    ["🕐", "Terminanfrage: Ja, aber zu anderer Zeit", "andere zeit später kommen früher gehen terminanfrage zusage teilweise", () => hzZuEintrag("h:ta_andere_zeit")],
    ...(frei("tippspiel") ? [["⚽", "Bundesliga-Tippspiel", "tippspiel bundesliga fußball tipp spieltag tabelle punkte", () => tpStart()]] : []),
    ...(frei("gemeinschaftsgericht") ? [["🍲", "Gemeinschaftsgericht (meine Zutat)", "gemeinschaftsgericht zutat zutaten gewürz kraut rezept", () => hzZuEintrag("h:gemeinschaftsgericht")]] : []),
    ["✏️", "„Bitte melde deine neue Handynummer“", "änderung erbitten handynummer adresse melden sofort erledigen", () => hzZuEintrag("h:aenderung_bitte")],
    ["🔔", "🔔/🔕 auf den Mitglieder-Kacheln", "glocke push mitglieder kachel durchgestrichen eingeschaltet", () => hzZuEintrag("h:push_zeichen")],
    ["⏳", "Start dauert länger – warum?", "start dauert lange warten langsam sicherung spiegelung", () => hzZuEintrag("h:start_warum")],
    ["🧊", "Fenster mit Fehler-ID (KC-F-…)", "fehler-id fehlerid fehlernummer hänger hängt kc-f ursache lösung", () => hzZuEintrag("h:fehler_id")],
    ["🧪", "Lese- und Schreibtest", "lese schreibtest test verbindung lesen schreiben push test led lämpchen", () => verbindungBlatt()],
    ["💤", "Schlafmodus (Bildschirmschoner)", "schlafmodus schlafen schläft bildschirmschoner dunkel uhr logo aufwecken", ein("schlafWahl")],
    ...(ICH?.vorstand || ICH?.admin ? [["📊", "Sendebericht (wer wurde erreicht?)", "sendebericht erreicht push e-mail einladung zustellung", () => hzZuEintrag("h:sendebericht")],
      ["📋", "Kundenpreisliste Weihnachtsmarkt", "kundenpreisliste preisliste preise allergene stand drucken", () => hzZuEintrag("h:kundenpreisliste")],
      ["👥", "Gemeinsame Karte starten", "gemeinsame karte starten club unterschreiben", () => hzZuEintrag("h:karte_starten")]] : []),
    // 3.34.0 KC-CLUB-HILFE-3340
    ["🚗", "Fahrtkosten zum Stand abrechnen (Fahrtprofil)", "fahrtkosten fahrt fahrten abrechnung km kilometer auto stand fahrtprofil sammelabrechnung einreichen", () => hzZuEintrag("h:fahrten")],
    ["🅿️", "Parkausweis Weihnachtsmarkt", "parkausweis parken parkplatz kennzeichen nummernschild auto weihnachtsmarkt anlieferschein ausnahmegenehmigung", () => hzZuEintrag("h:parkausweis")],
    // 3.68.0 KC-CLUB-HILFE-3680: Neuheiten 3.36.0–3.67.0 – auch per 🎤 Sprachsuche; Clubleitung nur mit der Rolle, keine Admin-Funktionen
    ["✏️", "Terminanfrage ändern (Tag, Uhrzeit, Ort)", "terminanfrage ändern verlegen verschieben uhrzeit zeit tag datum ort bei mir karte anlass notiz", () => hzZuEintrag("h:ta_aendern")],
    ["⚠️", "„Zeit geändert – passt es noch?“", "zeit geändert passt weiter verlegt neue zeit bestätigen terminanfrage", () => hzZuEintrag("h:ta_passt_weiter")],
    ["🗑️", "Terminanfrage absagen / Abgelaufene löschen", "absagen absage info still löschen abgelaufen aufräumen terminanfrage", () => hzZuEintrag("h:ta_aufraeumen")],
    ["↪️", "Nachrichten automatisch weiterleiten", "weiterleitung automatisch weiterleiten e-mail mail anderer chat kopie umleiten urlaub", ein("setWlStand")],
    ["📋", "Kopiertes Foto oder Text einfügen", "einfügen kopieren kopiert zwischenablage foto bild text chat büroklammer", () => hzZuEintrag("h:foto_einfuegen")],
    ["👀", "Augen oben im Chat", "augen auge chat gleichzeitig im chat anwesend zeigen dass ich im chat bin", ein("setImChat")],
    ["📝", "Erstattung: Entwurf speichern, später senden", "erstattung entwurf speichern später weitermachen angefangen ändern löschen position verwerfen", () => hzZuEintrag("h:erstattung_entwurf")],
    ["🏠", "Heimarbeit-Stunden eintragen", "heimarbeit zuhause zu hause stunden eintragen vorbereitung mischung stundenkonto", () => hzZuEintrag("h:heimarbeit")],
    ["📅", "Dienstplan: ganzer Zeitraum / volle Uhrzeit", "dienstplan ganzer zeitraum alle tage woche balken uhrzeit abgeschnitten", () => hzZuEintrag("h:dp_zeitraum")],
    ["🗓️", "Mein Dienst: alle Dienste / zwei Dienste am Tag", "mein dienst alle dienste anzeigen aufklappen zwei dienste zweiter dienst", () => hzZuEintrag("h:mein_dienst")],
    ["🧰", "Morgen-Check am Stand", "morgen check morgencheck stand check abhaken router mini-pc kasse scanner wechselgeld abend", () => hzZuEintrag("h:morgen_check")],
    ["🕯️", "Adventsgruß / Adventsgesteck", "advent adventsgruß adventssonntag adventswoche kerze kerzen gesteck flackern", () => hzZuEintrag("h:advents_gruss")],
    ["💚", "„Danke für deinen Einsatz“ – Stunden eintragen", "danke einsatz lob stunden eintragen sonderstunden kilometer", () => hzZuEintrag("h:start_danke")],
    ...(frei("garten") ? [["🏡", "Club-Garten: Beete, wer hat was", "club-garten clubgarten beet beete wer hat garten von reif ernte pflanzen", () => hzZuEintrag("h:club_garten")],
      ["🥣", "Garten-Rezepte (Kräuter, Lavendel, Johannisbeere, Apfelbaum)", "rezept rezepte garten kräuter kräutersoße lavendel johannisbeere apfel apfelbaum apfelkompott kompott vanille ernte", () => hzZuEintrag("h:mein_garten")]] : []),
    ...(akSichtbar() ? [["🎄", "Adventskalender", "adventskalender advent türchen kalender öffnen nachholen", () => hzZuEintrag("h:adventskalender")]] : []),
    ...(ICH?.vorstand || ICH?.admin ? [["✏️", "Terminfindung ändern", "terminfindung ändern vorschläge verschieben streichen", () => hzZuEintrag("h:tu_aendern")],
      ["🗂️", "Druckordner Weihnachtsmarkt", "druckordner drucken alles preisliste etiketten kassen codes allergene", () => hzZuEintrag("h:druckordner")]] : []),
    ...(fsDarfLeitung() ? [["✅", "Sammel-Freigabe Fahrtkosten / Parkausweis-Liste", "sammel freigabe fahrtkosten alle freigeben parkausweise liste drucken kassenwart", () => hzZuEintrag("h:fahrten_leitung")]] : []),
    // 4.66.0 KC-CLUB-HILFE-4660: Neuheiten 3.69.0–4.65.0 – auch per 🎤 Sprachsuche; Freigaben und Clubleitung nur mit Recht
    ...(frei("dienst_tausch") ? [["🔁", "Dienst tauschen (Tauschbörse)", "dienst tauschen tausch tauschbörse ersatz übernehmen abgeben anbieten teil vertretung kann nicht", () => hzZuEintrag("h:dienst_tausch")]] : []),
    ...(frei("ist_rueckfrage") ? [["🕓", "Schon Feierabend? Gehen nachtragen", "feierabend gehen vergessen abmelden ausbuchen eingebucht gegangen uhrzeit nachtragen", () => hzZuEintrag("h:gehen_fehlt")],
      ["🚗", "km für die Fahrt zum Dienst erfassen", "km kilometer fahrt dienst erfassen fahrtkosten budendienst bewertung notiz zufrieden", () => hzZuEintrag("h:ist_zeiten")]] : []),
    ["👨‍🍳", "Kochjacke: rot oder weiß?", "kochjacke jacke rot weiß weiss samstag sonntag kleidung anziehen dienst", () => hzZuEintrag("h:dp_gruss")],
    ["🗓️", "Erinnerung an den Dienst (Vorabend, Morgengruß)", "erinnerung dienst vorabend morgen morgengruß bereitschaft push", () => hzZuEintrag("h:dienst_erinnerung")],
    ["📅", "Dienstplan: nur einen Tag drucken", "dienstplan wunschplan drucken ein tag einzelner tag blatt pdf", () => hzZuEintrag("h:dp_plaene")],
    ["🧾", "Kontoauszug einfach oder erweitert (Mein Stundenkonto)", "kontoauszug einfach erweitert stundenkonto stunden auszug nachweis pdf drucken ablegen", () => hzZuEintrag("h:stundenkonto")],
    ["🎂", "Geburtstage in der Laufschrift (Gratulieren)", "geburtstag geburtstage heute laufschrift laufband gratulieren glückwunsch zettel pinnwand", () => hzZuEintrag("h:geburtstag_laufband")], // KC-CLUB-HILFE-NACHZUG 4.71–4.73
    ["📨", "Erstattung: Antrag gleich senden", "erstattung antrag senden position hinzufügen direkt mail kassenwart clubsprecher kopie", () => hzZuEintrag("h:erstattung")],
    ["⏱️", "Zeit ohne angelegten Einsatz melden", "ohne einsatz zeit stunden melden wofür planer bestätigt hütte stand zu hause einkauf transport", () => hzZuEintrag("h:erstattung_zeit")],
    ["🙏", "Geburtstagskarte vom Club: Danke sagen", "geburtstagskarte karte club danke bedanken dank sagen unterschrieben geburtstag", () => hzZuEintrag("h:karte_danke")],
    ["🎄", "Weihnachtskarte an den Feiertagen", "weihnachtskarte weihnachten heiligabend feiertage karte gruß", () => hzZuEintrag("h:weihnachtskarte")],
    ["🗂️", "Symbole an den Registern (Club, Meins, Technik)", "register symbol symbole figuren werkzeug club meins technik zahl", () => hzZuEintrag("h:register_wischen")],
    ["🎨", "Thema Graffiti", "graffiti thema sprayer mauer polizei", () => hzZuEintrag("h:graffiti")],
    ...(frei("dienst_stempel") ? [["⌨️", "Dienst anmelden: Uhrzeit eintippen / nachtragen", "dienst anmelden abmelden beginnen beenden uhrzeit eintippen nachtragen kommen gehen ändern stempeln", () => hzZuEintrag("h:dienst_stempeln")]] : []),
    ...(frei("garten") ? [["🎂", "Geburtstagsgeschenk: seltene Blume", "geburtstagsgeschenk geburtstagsblume seltene blume samentütchen geschenk garten edelweiß", () => hzZuEintrag("h:geburtstagsblume")]] : []),
    ...(frei("hoernchen") ? [["🐿️", "Streifenhörnchen füttern", "streifenhörnchen hörnchen walnuss walnüsse nüsse füttern", () => hzZuEintrag("h:hoernchen")]] : []),
    ...(frei("magazin") ? [["📰", "Club-Küche: Magazin lesen, Beitrag einsenden", "club-küche clubküche magazin heft zeitung ausgabe lesen beitrag einsenden rezept roman", () => hzZuEintrag("h:club_kueche")]] : []),
    // KC-CLUB-HILFE-4820: Neuheiten 4.71.0–4.82.0 – auch per 🎤 Sprachsuche; Garten und Magazin nur mit Freigabe
    ["📌", "Geburtstags-Zettel an der Pinnwand", "geburtstag zettel pinnwand mitternacht gratulieren geburtstagszettel", () => hzZuEintrag("h:gratulieren")],
    ...(frei("garten") ? [["🌸", "Geburtstagsblume im Eselsohr ansehen", "geburtstagsblume eselsohr blüht ansehen reiter rückseite schleife schild laufschrift", () => hzZuEintrag("h:gebblume_laufband")],
      ["🌱", "Ableger der Geburtstagsblume verschenken / einpflanzen", "ableger verschenken schenken geschenk einpflanzen setzling ablegerbeet geburtstagsblume verwelkt", () => hzZuEintrag("h:gebblume_ableger")]] : []),
    ...(frei("magazin") ? [["📖", "Club-Küche als Heft drucken: wo klammern?", "club-küche clubküche heft drucken broschüre klammer klammern heftklammer falz falten druckbögen markierung", () => hzZuEintrag("h:club_kueche")]] : []),
    // KC-CLUB-HILFE-4820 Ende
    // KC-CLUB-HILFE-4890: Neuheiten 4.83.0–4.189.0 – auch per 🎤 Sprachsuche; Freigaben und Clubleitung nur mit Recht
    ...(fstDarf() ? [["📷", "Foto-Status erstellen (Foto oder Text)", "foto status story eigener status foto text selfie veröffentlichen angesehen auge", () => hzZuEintrag("h:foto_status")],
      ["🟢", "Foto-Status der anderen ansehen", "status ansehen ring grün grau leiste story antworten", () => hzZuEintrag("h:foto_status_ansehen")]] : []),
    ["🔍", "Fotos vergrößern", "foto bild größer vergrößern zoom ziehen zwei finger doppelt tippen", () => hzZuEintrag("h:foto_zoom")],
    ["🖼️", "Foto aus dem Chat speichern oder teilen", "foto chat speichern teilen weiterleiten groß öffnen", () => hzZuEintrag("h:chatfoto_speichern")],
    ["📲", "Aus WhatsApp oder Galerie in einen Club-Chat teilen", "teilen whatsapp galerie club-chat chat foto datei ablagekorb schicken holen", () => hzZuEintrag("h:ablagekorb")],
    ["💌", "Grußkarte senden: Schritt für Schritt", "grußkarte weihnachtskarte neujahrskarte gruß senden schicken karte aussuchen", () => hzZuEintrag("h:weihnachtsgruss_schritte")],
    ["🥂", "Neujahrskarte verschicken", "neujahr neujahrskarte silvester prosit gruß karte", () => hzZuEintrag("h:weihnachtsgruss_neujahr")],
    ["🐣", "Osterkarte verschicken und Osterwand", "ostern osterkarte osterwand osterpost ostergruß osterhase gruß karte", () => hzZuEintrag("h:osterkarte")],
    ["🔮", "Eigenes Foto auf der Weihnachtskarte", "eigenes foto weihnachtskugel glaskugel karte rahmen", () => hzZuEintrag("h:weihnachtsgruss_kugel")],
    ["👥", "Grußkarte im Plural: Wir wünschen euch", "plural wir euch familie zu zweit gruß spruch", () => hzZuEintrag("h:weihnachtsgruss_plural")],
    ["🕒", "Grußkarte später senden oder nach außen schicken", "grußkarte später planen einplanen außerhalb familie freunde bild speichern teilen", () => hzZuEintrag("h:grusskarte_spaeter")],
    ["🎄", "Weihnachtswand und Weihnachtspost", "weihnachtswand wand karten alle weihnachtspost post erhalten danke", () => hzZuEintrag("h:weihnachtswand")],
    ["🔎", "Weihnachtskarte vergrößern", "weihnachtskarte größer vergrößern lesen zoom", () => hzZuEintrag("h:weihnachtskarte_zoom")],
    ["🌟", "Baum, Krippe, Festtafel, Glücksschwein", "weihnachtsbaum baum krippe stern festtafel fee kerzen glücksschwein feuerwerk musik", () => hzZuEintrag("h:festbilder")],
    ["🎆", "Silvester- und Neujahrsgruß", "silvester neujahr guten rutsch countdown frohes neues jahr spruch", () => hzZuEintrag("h:jahreswechsel_gruss")],
    ["🔴", "Zahl an der Termine-Kachel: gelb oder rot", "termine zahl gelb rot pulsiert blinkt kachel erinnerung", () => hzZuEintrag("h:termin_farbe")],
    ["🎪", "Club-Termine in der kleinen Terminkachel", "club-termine kachel rechts countdown nächste wochen essen", () => hzZuEintrag("h:club_termine_kachel")],
    ["📌", "Eigene Termine auf der Startseite", "eigener termin startseite laufschrift laufband häkchen privat", () => hzZuEintrag("h:privat_laufband")],
    ["✅", "Zu Veranstaltungen zu- oder absagen", "veranstaltung zusagen absagen komme vielleicht kann nicht", () => hzZuEintrag("h:veranstaltung_zusage")],
    ["📱", "Bitte nicht in zwei Browsern", "zwei browser doppelt chrome safari icon installieren anderes gerät", () => hzZuEintrag("h:zwei_fenster")],
    ["🐞", "Marienkäfer antippen", "marienkäfer käfer glücksspruch tipp mich an", () => hzZuEintrag("h:kaefer")],
    ["🍀", "Glücksklee antippen", "kleeblatt klee glücksklee glücksspruch tipp mich an", () => hzZuEintrag("h:klee")],
    ...(ptDarfTeilen() ? [["👥", "Eigenen Termin mit anderen teilen", "termin teilen gruppe einzelne alle ansehen ändern wer sieht", () => hzZuEintrag("h:termin_teilen")]] : []),
    ...(frei("garten") ? [["🎁", "Neujahrsgeschenk: Samentütchen und Glücksklee", "neujahr samentütchen glücksklee garten geschenk säen", () => hzZuEintrag("h:neujahrstuetchen")]] : []),
    ...(frei("magazin") ? [["📤", "Club-Küche teilen (PDF)", "club-küche clubküche magazin heft teilen weitergeben pdf whatsapp mail", () => hzZuEintrag("h:club_kueche_teilen")],
      ["📘", "Club-Küche: Umschlag und Innenteil getrennt drucken", "club-küche clubküche heft drucken umschlag innenteil festes papier rätsel", () => hzZuEintrag("h:club_kueche")]] : []),
    ...(frei("ort_hinweis") ? [["📍", "Hinweise am Ort: Du bist angekommen", "ort standort hinweise angekommen zuhause ich bin da", () => hzZuEintrag("h:ort_hinweis")],
      ["📡", "Radar: Orte und wer ist da", "radar orte nähe entfernung richtung wer ist da", () => hzZuEintrag("h:radar")]] : []),
    ...(ICH?.vorstand ? [["⏳", "Abstimmung vorbereiten und später freischalten", "abstimmung planen geplant freischalten später zeitpunkt", () => hzZuEintrag("h:abstimmung_geplant")]] : []),
    // KC-CLUB-HILFE-4890 Ende
    ...((ICH?.vorstand || ICH?.admin) ? [["📇", "Mitgliederliste drucken (auch mit Kennzeichen)", "mitgliederliste liste drucken alle daten kfz kennzeichen telefon adressen", () => hzZuEintrag("h:mitgliederliste_kfz")],
      ["🚗", "Anfahrt zum Markt: echte km eintragen", "anfahrt markt km kilometer echte strecke luftlinie eintragen", () => hzZuEintrag("h:anfahrt_km")]] : []),
    ["🆘", "Wo bin ich? (SOS)", "wo bin ich adresse standort notfall sos", () => sosStart()], ["🪪", "Mein Notfallpass", "notfallpass allergien medikamente blutgruppe notfall", () => { sosStart(); nfpBearbeiten(); }],
  ].map(([sym, t, w, fn]) => ({ sym, t, w, fn }));
  const kach = Object.values(KACHELN).flat().filter((k) => !k.bald && (!k.nur || k.nur()) && !SU_NIE.has(k.id))
    .map((k) => ({ sym: k.sym, t: k.t, w: typeof k.u === "string" ? k.u : "", fn: () => (k.aktion ? new Function(k.aktion)() : zeige(k.v)) }));
  return [...kach, ...feste];
}
function suWoerter() { return SU.genau ? [SU.q.trim()] : SU.q.trim().split(/\s+/).filter(Boolean); }
// Treffer im Text markieren (Umlaut-tolerant)
function suMuster() { return suMusterFuer(suWoerter()); }
// Ausschnitt rund um den ersten Treffer
function suAusschnitt(text, muster, n = 110) {
  const t = String(text || "").replace(/\s+/g, " ").trim(); if (!t) return "";
  muster && (muster.lastIndex = 0); const m = muster ? muster.exec(t) : null; muster && (muster.lastIndex = 0);
  if (!m || t.length <= n) return t.length > n ? t.slice(0, n) + " …" : t;
  const a = Math.max(0, m.index - 35); return (a ? "… " : "") + t.slice(a, a + n) + (a + n < t.length ? " …" : "");
}
function sucheAuf(start) {
  if (!$("suFenster")) {
    const f = document.createElement("div"); f.id = "suFenster"; f.className = "su-fenster versteckt"; f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-label", "Suche");
    f.innerHTML = `<div class="su-innen">
      <div class="su-kopf"><span class="su-lupe" aria-hidden="true">🔍</span><input id="suEingabe" data-diktat="einmal" type="search" enterkeyhint="search" autocomplete="off" placeholder="Suchen … (ab 2 Buchstaben)" oninput="suTippen(this.value)" onkeydown="if(event.key==='Escape')sucheZu();if(event.key==='Enter'){this.blur();suJetzt()}">
        <button type="button" class="knopf haupt such-knopf" onclick="suSucheKnopf()">🔍 Suchen</button><button class="su-filterknopf" id="suFilterKnopf" onclick="suFilterUmschalten()" title="Erweiterte Suche mit Filtern">⚙️<span>Filter</span></button><button class="su-zu" onclick="sucheZu()" aria-label="Suche schließen">✕</button></div>
      <div id="suFilter" class="su-filter versteckt"></div><div id="suErgebnis" class="su-ergebnis"></div></div>`;
    f.onclick = (e) => { if (e.target === f) sucheZu(); };
    document.body.appendChild(f);
  }
  if (!SU.offen) { SU.offen = true; history.pushState({ ...(history.state || {}), suche: true }, "", location.href); nzZaehlen("suche"); }
  $("suFenster").classList.remove("versteckt"); document.body.classList.add("su-auf");
  SU.q = start != null ? start : ""; SU.ergebnis = null; // neu öffnen = leeres Feld + „Zuletzt gesucht“
  $("suEingabe").value = SU.q; suFilterZeigen(); suZeigen();
  setTimeout(() => $("suEingabe").focus(), 50);
  if (SU.q.trim().length >= 2) suJetzt();
}
function suSucheKnopf() { // KC-CLUB-SUCHEN-KNOPF (2.23.56)
  const f = $("suEingabe"), q = (f?.value || "").trim();
  if (suNorm(q).replace(/\s/g, "").length < 2) { melde("✍️ Bitte mindestens 2 Buchstaben eintippen."); return f?.focus(); }
  SU.q = q; f.blur(); suJetzt();
}
function suTippen(v) { SU.q = v; clearTimeout(SU.timer); if (suNorm(v).replace(/\s/g, "").length < 2) { SU.ergebnis = null; return suZeigen(); } SU.timer = setTimeout(suJetzt, 300); }
async function suJetzt() {
  clearTimeout(SU.timer);
  const q = SU.q.trim(); if (suNorm(q).replace(/\s/g, "").length < 2) return;
  const nr = ++SU.nr; $("suErgebnis").classList.add("laedt");
  const z = suZeitraum(), server = SU.bereiche.filter((b) => b !== "app");
  try {
    const r = server.length ? await api("suche", { q, schnell: !SU.filter, bereiche: server, geteilt: true, genau: SU.genau, anhang: SU.anhang, autor: SU.autor || undefined, von: z.von, bis: z.bis, sortierung: SU.sortierung }) : { bereiche: [] };
    if (nr !== SU.nr) return; // inzwischen weitergetippt
    SU.ergebnis = r.bereiche; SU.vorschlag = r.vorschlag || null; SU.fehler = null; suLetzteMerken(q);
  } catch (e) { if (nr !== SU.nr) return; SU.ergebnis = []; SU.fehler = e.message; }
  $("suErgebnis").classList.remove("laedt"); suZeigen();
}
function suZeitraum() {
  const heute = heuteIso(), j = heute.slice(0, 4);
  if (SU.zeitraum === "30") return { von: tagPlus(heute, -30), bis: heute };
  if (SU.zeitraum === "jahr") return { von: j + "-01-01", bis: j + "-12-31" };
  if (SU.zeitraum === "vorjahr") return { von: (j - 1) + "-01-01", bis: (j - 1) + "-12-31" };
  if (SU.zeitraum === "eigen") return { von: SU.von || undefined, bis: SU.bis || undefined };
  return {};
}
function suFilterAktiv() { return (SU.bereiche.length !== Object.keys(SU_BEREICHE).length ? 1 : 0) + (SU.zeitraum ? 1 : 0) + (SU.autor ? 1 : 0) + (SU.anhang ? 1 : 0) + (SU.genau ? 1 : 0); }
async function suFilterUmschalten() {
  SU.filter = !SU.filter;
  if (SU.filter && !MITGLIEDER) try { await mitgliederHolen(); } catch (e) { stillFehler(e); }
  suFilterZeigen(); if (SU.q.trim().length >= 2) suJetzt();
}
function suFilterZeigen() {
  const n = suFilterAktiv();
  $("suFilterKnopf").classList.toggle("an", SU.filter);
  $("suFilterKnopf").innerHTML = `⚙️<span>Filter${n ? ` <b>${n}</b>` : ""}</span>`;
  $("suFilter").classList.toggle("versteckt", !SU.filter);
  if (!SU.filter) return;
  const alleAn = SU.bereiche.length === Object.keys(SU_BEREICHE).length;
  $("suFilter").innerHTML = `
    <div class="su-gruppe"><div class="su-titel"><b>Wo suchen?</b><button class="knopf klein" onclick="SU.bereiche=${alleAn ? "[]" : "Object.keys(SU_BEREICHE)"};suMerken();suFilterZeigen();suJetzt()">${alleAn ? "Keine" : "Alle"}</button></div>
      <div class="su-kaestchen">${Object.entries(SU_BEREICHE).filter(([b]) => b !== "protokolle" || ICH?.protokolle !== false).map(([b, [sym, t]]) => `<label><input type="checkbox" ${SU.bereiche.includes(b) ? "checked" : ""} onchange="suBereich('${b}', this.checked)"><span>${sym} ${esc(t)}</span></label>`).join("")}</div></div>
    <div class="su-gruppe su-zwei">
      <label class="feld">Zeitraum<select onchange="SU.zeitraum=this.value;suFilterZeigen();suJetzt()">${SU_ZEITRAUM.map(([w, t]) => `<option value="${w}" ${SU.zeitraum === w ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <label class="feld">Von wem<select onchange="SU.autor=this.value;suFilterZeigen();suJetzt()"><option value="">Egal</option>${ICH ? `<option value="${ICH.person_id}" ${SU.autor === ICH.person_id ? "selected" : ""}>Von mir</option>` : ""}${(MITGLIEDER || []).filter((m) => m.person_id !== ICH?.person_id).map((m) => `<option value="${m.person_id}" ${SU.autor === m.person_id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select></label>
      ${SU.zeitraum === "eigen" ? `<label class="feld">von<input type="date" value="${SU.von}" onchange="SU.von=this.value;suJetzt()"></label><label class="feld">bis<input type="date" value="${SU.bis}" onchange="SU.bis=this.value;suJetzt()"></label>` : ""}
    </div>
    <div class="su-gruppe su-schalter">
      <label><input type="checkbox" ${SU.anhang ? "checked" : ""} onchange="SU.anhang=this.checked;suFilterZeigen();suJetzt()"><span>📎 nur mit Datei/Anhang</span></label>
      <label><input type="checkbox" ${SU.genau ? "checked" : ""} onchange="SU.genau=this.checked;suFilterZeigen();suJetzt()"><span>„ “ genau diese Wortfolge</span></label>
      <label class="feld">Sortieren<select onchange="SU.sortierung=this.value;suMerken();suJetzt()"><option value="datum" ${SU.sortierung === "datum" ? "selected" : ""}>Neueste zuerst</option><option value="relevanz" ${SU.sortierung === "relevanz" ? "selected" : ""}>Beste Treffer zuerst</option></select></label>
      ${n ? `<button class="knopf klein" onclick="suZuruecksetzen()">↺ Filter zurücksetzen</button>` : ""}
    </div>`;
}
function suBereich(b, an) { SU.bereiche = an ? [...new Set([...SU.bereiche, b])] : SU.bereiche.filter((x) => x !== b); suMerken(); suFilterZeigen(); suJetzt(); }
function suZuruecksetzen() { Object.assign(SU, { bereiche: Object.keys(SU_BEREICHE), zeitraum: "", von: "", bis: "", autor: "", anhang: false, genau: false, sortierung: "datum", reiter: "" }); suMerken(); suFilterZeigen(); suJetzt(); }
function suAppTreffer() {
  if (!SU.bereiche.includes("app") || SU.anhang || SU.autor || SU.zeitraum) return [];
  const w = suWoerter().map(suNorm);
  const genau = suAppListe().filter((a) => { const n = suNorm(a.t + " " + a.w); return w.every((x) => n.includes(x)); });
  return genau.length || SU.genau ? genau : suAppListe().filter((a) => suUnscharf(SU.q, a.t + " " + a.w)); // KC-CLUB-SUCHE-UNSCHARF
}
let SU_APP = [];
function suZeigen() {
  const ziel = $("suErgebnis"), q = SU.q.trim();
  if (suNorm(q).replace(/\s/g, "").length < 2) {
    const l = suLetzte();
    ziel.innerHTML = `<p class="hinweis su-tipp">Tippe mindestens 2 Buchstaben. Gesucht wird in Mitgliedern, Nachrichten, Terminen, Pinnwand, Protokollen, Archiv und mehr – nur in dem, was du auch sonst sehen darfst.</p>
      ${l.length ? `<div class="su-titel"><b>Zuletzt gesucht</b></div><div class="chips">${l.map((x) => `<button class="chip" onclick='sucheAuf(${esc(JSON.stringify(x))})'>🕘 ${esc(x)}</button>`).join("")}</div>` : ""}`;
    return;
  }
  if (!SU.ergebnis) { ziel.innerHTML = '<p class="hinweis su-tipp">Suche …</p>'; return; }
  const muster = suMuster();
  SU_APP = suAppTreffer();
  const gruppen = [...SU.ergebnis, ...(SU_APP.length ? [{ bereich: "app", treffer: SU_APP.slice(0, SU.filter ? 30 : 4).map((a, i) => ({ id: String(i), titel: a.t, text: "", app: true, sym: a.sym })), mehr: !SU.filter && SU_APP.length > 4 }] : [])];
  if (SU.reiter && !gruppen.some((g) => g.bereich === SU.reiter)) SU.reiter = "";
  const summe = gruppen.reduce((s, g) => s + g.treffer.length, 0);
  if (!summe) { ziel.innerHTML = `<p class="hinweis su-tipp">${SU.fehler ? "⚠️ " + esc(SU.fehler) : `Nichts gefunden für „${esc(q)}“.${SU.vorschlag ? ` <button class="knopf klein" onclick='sucheAuf(${esc(JSON.stringify(SU.vorschlag))})'>🔎 Meintest du „${esc(SU.vorschlag)}“?</button>` : ""}${suFilterAktiv() ? " Vielleicht sind Filter gesetzt – <button class=\"knopf klein\" onclick=\"suZuruecksetzen()\">↺ zurücksetzen</button>" : " Tipp: weniger oder andere Wörter versuchen."}`}</p>`; return; }
  const reiter = SU.filter && gruppen.length > 1 ? `<div class="su-reiter">${[["", "Alle", summe], ...gruppen.map((g) => [g.bereich, SU_BEREICHE[g.bereich][0], g.treffer.length + (g.mehr ? "+" : "")])].map(([b, t, n]) => `<button class="${SU.reiter === b ? "an" : ""}" onclick="SU.reiter='${b}';suZeigen()">${t} <small>${n}</small></button>`).join("")}</div>` : "";
  ziel.innerHTML = reiter + gruppen.filter((g) => !SU.filter || !SU.reiter || g.bereich === SU.reiter).map((g) => {
    const [sym, t] = SU_BEREICHE[g.bereich];
    return `<div class="su-bereich"><div class="su-titel"><b>${sym} ${esc(t)}</b><small>${g.treffer.length}${g.mehr ? "+" : ""}</small></div>
      ${g.treffer.map((x) => suZeile(g.bereich, x, muster)).join("")}
      ${g.mehr && !SU.filter ? `<button class="su-mehr" onclick="suNurBereich('${g.bereich}')">Mehr in ${esc(t)} anzeigen ›</button>` : ""}</div>`;
  }).join("") + (SU.filter ? "" : `<button class="su-mehr su-erw" onclick="suFilterUmschalten()">⚙️ Erweiterte Suche mit Filtern ›</button>`);
}
function suNurBereich(b) { SU.bereiche = [b]; SU.reiter = ""; SU.filter = false; suFilterUmschalten(); }
function suZeile(b, x, muster) {
  const e = x.extra || {}, zusatz = [];
  if (x.datum) zusatz.push(String(x.datum).length === 10 ? fTagDe(x.datum) : zeitKurz(x.datum));
  if (x.von && b !== "mitglieder") zusatz.push(x.von);
  const marke = e.abgesagt ? "❌ abgesagt" : e.geteilt ? "👥 geteilt" : e.art === "privat" ? "🔒 mein Termin" : e.art === "anfrage" ? "📨 Anfrage" : e.art === "aufgabe" ? (e.erledigt ? "✔ Aufgabe erledigt" : "📝 Aufgabe") : e.entwurf ? "✏️ Entwurf" : e.erledigt ? "✔ erledigt" : e.vorstand ? "🔒 Clubleitung" : e.unterhaltung ? "" : "";
  const text = b === "nachrichten" && !e.unterhaltung ? suAusschnitt(x.text, muster) : b === "mitglieder" ? x.text : suAusschnitt(x.text, muster, 90);
  const titel = b === "pinnwand" ? suAusschnitt(x.titel, muster, 70) : x.titel;
  return `<button class="su-zeile" onclick="suOeffnen('${b}', ${esc(JSON.stringify(x.id))})">${x.app ? `<span class="su-sym">${x.sym}</span>` : ""}
    <span class="su-text"><b>${suMarkiert(titel, muster)}</b>${marke ? ` <span class="marke">${marke}</span>` : ""}
    ${text && text !== titel ? `<span class="su-aus">${suMarkiert(text, muster)}</span>` : ""}${zusatz.length ? `<span class="su-zusatz">${esc(zusatz.join(" · "))}</span>` : ""}</span><span class="pfeil">›</span></button>`;
}
function suOeffnen(b, id) {
  const x = (SU.ergebnis || []).find((g) => g.bereich === b)?.treffer.find((t) => t.id === id), e = x?.extra || {};
  sucheZu(true); if (history.state?.suche) history.replaceState({ ...history.state, suche: false }, "", location.href);
  if (b === "app") { const a = SU_APP[Number(id)]; return a?.fn(); }
  if (!x) return;
  if (b === "mitglieder") return mitgliedOeffnen(id);
  if (b === "nachrichten") {
    return chatOeffnen(e.thread).then(() => { if (e.unterhaltung) return; const el = document.getElementById("msg-" + id);
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("hervor"); setTimeout(() => el.classList.remove("hervor"), 2600); } });
  }
  if (b === "termine") { termineArt = "liste"; return zeige("termine"); }
  if (b === "pinnwand") return zeige("pinnwand");
  if (b === "protokolle") return e.art === "protokoll" ? protokollOeffnen(id) : e.protokoll ? protokollOeffnen(e.protokoll) : zeige("protokolle");
  if (b === "vorschlaege") return zeige("vorschlaege");
  if (b === "aktionen") return aktionOeffnen(id);
  if (b === "archiv") { AR.ziel = e.ordner; return arStart(); }
  if (b === "fotos") { faFilter = e.thema ? { thema: e.thema } : {}; faPapierkorb = false; return zeige("fotos"); }
  if (b === "dienste") return dpNurIch();
}
