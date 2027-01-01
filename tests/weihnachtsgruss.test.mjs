// KC-CLUB-WEIHNACHTSGRUSS (Wunsch Hansi 22.12.2026): Weihnachtskarten/-grüße an alle, Einzelne oder Gruppen, 15.12.–01.01., ein Gruß an alle je Tag,
// Laufschrift nur beim Empfänger. Aufruf: node tests/weihnachtsgruss.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), server = lies("supabase/functions/kc-club/index.ts"), ix = seiteText();
const mig = lies("supabase/migrations/20261222_kc_club_weihnachtsgruss.sql");
// Datenbank: eigene Tabelle, nur Server, gespiegelt und gesichert
assert.ok(/create table if not exists public\.kc_club_weihnachtsgruss/.test(mig) && /enable row level security/.test(mig) && /revoke all on public\.kc_club_weihnachtsgruss from public, anon, authenticated/.test(mig), "Tabelle nur für den Server");
assert.ok(/kc_db_mirror_table_rules/.test(mig) && /kc_neon_resume_tables/.test(mig), "gespiegelt und gesichert");
// Server: Zeitraum, Empfänger, Grenze, Push, Datenschutz im Protokoll
const s = server.slice(server.indexOf('case "wg_senden": case "wg_liste"'), server.indexOf('case "gk_gemeinsam_start": case "gk_gemeinsam_liste"'));
assert.ok(s.length > 1000, "Aktionen vorhanden");
assert.ok(/if \(m === 12 && t >= 15\) return j;\n  if \(m === 1 && t <= 6\) return j - 1;/.test(server), "Zeitraum 15.12. bis 06.01. (deutsche Zeit, 4.174.0)");
assert.ok(/if \(ich\.zugang !== "mitglied" && ich\.zugang !== "aushilfe"\) throw new Fehler/.test(s), "Mitglieder und Aushilfen (4.130.0)");
assert.ok(/if \(alle\) \(await sammelEmpfaenger\(\)\)\.forEach/.test(s) && /await binTeilnehmer\(gruppe, ich\.person_id\)/.test(s) && /ids\.delete\(ich\.person_id\)/.test(s), "alle, Gruppen (nur eigene), nicht an mich");
assert.ok(/aktiv\.has\(id\)/.test(s) && /\.slice\(0, WG_MAX_EMPF\)/.test(s), "nur aktive Mitglieder, Obergrenze");
assert.ok(/if \(alle && !ich\.admin\)/.test(s) && /berlinTag\(new Date\(x\.zeit\)\) === zielTag/.test(s) && /"wg_an_alle"/.test(s), "ein Gruß an alle je Tag");
assert.ok(/sendenGewaehlt\("club_nachricht", ziel, \["push"\], \{ titel: wgPushTitel\(vorlage, vn\)/.test(s) && /url: `\$\{APP_URL\}#wg`/.test(s), "Push mit Link zur Weihnachtspost");
assert.ok(/protokoll\(ich\.person_id, alle \? "wg_an_alle" : "wg_gesendet", \{ empfaenger: ziel\.length, versand \}\)/.test(s), "Protokoll ohne Namen und Text");
assert.ok(/\.eq\("an", ich\.person_id\)\.in\("id", ids\)/.test(s) && /\.eq\("id", String\(p\.id \|\| ""\)\)\.eq\("an", ich\.person_id\)/.test(s), "gesehen/danke nur für eigene Grüße");
assert.ok(/weihnachtspost: await pWg/.test(server) && /async function wgFuerInit\(ich: Ich\)/.test(server), "Start der App bekommt die eigene Post");
// App: Vorlagen, Sprüche, Empfänger, Laufschrift nur eigene, Kachel nur im Zeitraum
assert.ok(/const WG_VORLAGEN = \[/.test(app) && /bild: "weihnachtsbaum\.webp"/.test(app) && /id: "text", name: "Nur Wünsche"/.test(app), "Kartenvorlagen inkl. „Nur Wünsche“");
for (const [, pfad] of app.matchAll(/(?:bild|klein): "(weihnachtskarten\/[^"]+)"/g)) assert.ok(fs.existsSync(new URL("../" + pfad, import.meta.url)), pfad);
assert.ok((app.match(/\{ id: "[a-z]+", name: "[^"]+", bild: "weihnachtskarten\//g) || []).length >= 11, "Hansis Bilder als Karten");
for (const id of ["goldtannen", "goldkugeln", "baenderbaum", "silberbaum"]) { // 4.169.0 KC-CLUB-WEIHNACHTSGRUSS-GOLDKARTEN: unter „Fertige Karte“ (ohne ganz), große und kleine Datei da
  assert.ok(new RegExp(`\\{ id: "${id}", name: "[^"]+", bild: "weihnachtskarten/${id}\\.webp", klein: "weihnachtskarten/klein/${id}\\.webp", platz: "(hell|dunkel|unten)" \\}`).test(app), id + " eingetragen");
  assert.ok(/wgk-rechts wgk-auf-\$\{v\.platz\}/.test(app) && /\.wgk-hoch \{ aspect-ratio: 4 \/ 5; \}/.test(ix) && /if \(hoch\) BH = 1350;/.test(app) && /if \(!v\.platz && !lage\) \{ const dunkel/.test(app) && /\.wgk-rechts::after \{ display: none; \}/.test(ix), "Überschrift im freien Platz rechts oben, Karte und Teilen-Bild");
  for (const o of ["", "klein/"]) assert.ok(fs.readFileSync(new URL(`../weihnachtskarten/${o}${id}.webp`, import.meta.url)).length > 3000, o + id);
}
assert.ok(/const WG_ALT = \{ kugeln: "glanz", sterne: "wald", winter: "aquarell" \}/.test(app), "alte Vorlagen zeigen weiter ein Bild");
assert.ok(/const WG_SPRUECHE = \{\n  herzlich: \[/.test(app) && /lustig: \[/.test(app) && /kurz: \[/.test(app), "Sprüche in drei Gruppen");
assert.ok(/api\("wg_senden", \{ anlass: WG\.anlass, vorlage: WG\.vorlage, titel: WG\.titel, text: wgKartenText\(\), absender: wgVon\(\), an: \{ alle: WG\.alle, personen: WG\.personen, gruppen: WG\.gruppen \}/.test(app), "Empfänger: alle, Einzelne, Gruppen");
assert.ok(/for \(const g of \(INIT\?\.weihnachtspost\?\.erhalten \|\| \[\]\)\.slice\(0, 4\)\) add\(\{ id: "wg:" \+ g\.id/.test(app), "Laufschrift: nur die eigenen erhaltenen Grüße");
assert.ok(/\{ id: "weihnachtsgruss", sym: "💌", t: "Grußkarten"/.test(app) && /aktion: "wgStart\(\)", nur: \(\) => wgOffen\(\)/.test(app), "Kachel nur im Zeitraum");
assert.ok(/else if \(h === "#wg"\) wgPostZeigen\(\);/.test(app) && /setTimeout\(wgPostPruefen, 9500\)/.test(app), "Push-Link und Anzeige beim Start");
assert.ok(/#wbSchicht, #wgPost, #wgBlatt"\)/.test(app), "wartet auf Weihnachtsbaum und Karte");
assert.ok(/Du hast \$\{post\}\$\{namen\.length > 2 \? " von" : ""\}/.test(app) && /`\$\{namen\.length\} Mitgliedern`/.test(app) && /const an = neu\.map\(wgKarteAnlass\), \{ post, sym \} = an\.every/.test(app) && /📬 Jetzt ansehen/.test(app) && /data-w="spaeter">Später/.test(app), "fragt erst: Du hast Weihnachtspost von … – Jetzt ansehen?");
assert.ok(/\.wgk \{/.test(ix) && /\.wgk-titel \{/.test(ix), "Aussehen vorhanden");
assert.ok(/add\(\{ id: "wg:senden", stufe: "gold", sym: wgAnlassErster\(\)\.sym, t: `\$\{wgAnlassErster\(\)\.gruesse\} verschicken!`, u: "Hier klicken[^"]*", auf: "wgStart\(\)" \}\)/.test(app) && /\/\^\(advent\|gk\|geb\|wg\):\//.test(app), "Laufschrift: Weihnachtsgrüße verschicken! – führt direkt hin");
console.log("weihnachtsgruss: ok");
// 4.121.0 Fund Hansi: aus der Laufschrift geöffnet → MITGLIEDER war null → „Cannot read properties of null (reading 'filter')“
assert.ok(/async function wgStart\(\)[\s\S]{0,1200}if \(!MITGLIEDER\) try \{ await mitgliederHolen\(\);/.test(app), "wgStart lädt die Mitgliederliste vorher");
assert.ok(/\(MITGLIEDER \|\| \[\]\)\.filter\(\(m\) => m\.person_id !== ICH\?\.person_id/.test(app), "wgEmpf übersteht fehlende Mitgliederliste");
console.log("weihnachtsgruss 4.121 ok");
// 4.122.0 KC-CLUB-WEIHNACHTSGRUSS-EXTERN: Karte an Menschen außerhalb des Clubs – als Bild über das Teilen-Menü, ohne Server, nur Vorname als Absender
assert.ok(/\["alle", "👥 Alle Mitglieder"\], \["gruppen", "🧑‍🤝‍🧑 Gruppen"\], \["einzeln", "👤 Einzelne"\], \["extern", "🌍 Jemand außerhalb"\]/.test(app) && /function wgAbsenden\(knopf\) \{ if \(WG\?\.extern\) wgTeilen\(\); else einmal\(knopf, wgSenden\); \}/.test(app), "Auswahl Clubmitglied / außerhalb");
const teil = app.slice(app.indexOf("async function wgBildBauen"), app.indexOf("// Empfangen: „📬 Meine Weihnachtspost“"));
assert.ok(/toBlob\([\s\S]*"image\/jpeg"/.test(teil) && /teilenMitRueckfall\(\{ files: \[datei\]/.test(teil) && /a\.download = datei\.name/.test(teil), "Bild bauen, teilen, sonst herunterladen");
assert.ok(!/api\(/.test(teil) && !/Köcheclub/.test(teil), "extern: kein Server, kein Club-Schriftzug auf dem Bild (Hansi: nur Vorname)");
console.log("weihnachtsgruss 4.122 ok");
// 4.123.0 KC-CLUB-WEIHNACHTSGRUSS-ABSENDER: Unterschrift frei wählbar („Hansi und Birgit“) – auf der Karte; wer gesendet hat, bleibt der echte Vorname
{
  const srvA = lies("supabase/functions/kc-club/index.ts");
  const migA = lies("supabase/migrations/20261222_kc_club_weihnachtsgruss_absender.sql");
  assert.ok(/add column if not exists absender text check \(absender is null or char_length\(absender\) <= 40\)/.test(migA), "Spalte absender, höchstens 40 Zeichen");
  assert.ok(/const absender = txt\(p\.absender, 40\) \|\| null;/.test(srvA) && /vorlage, titel, text, absender,/.test(srvA), "Server kürzt und speichert die Unterschrift");
  assert.ok(/von: vorname\(leute\.get\(g\.von\)\) \|\| "Ein Mitglied", von_id: g\.von, absender: g\.absender \|\| ""/.test(srvA), "Server: echter Vorname bleibt, Unterschrift zusätzlich");
  assert.ok(/id="wgAbs" type="text" maxlength="40"/.test(app) && /absender: wgVon\(\), an:/.test(app) && /wgKarteHtml\(\{ \.\.\.g, von: g\.absender \|\| g\.von \}\)/.test(app), "App: Feld Unterschrift, wird gesendet und auf der Karte gezeigt");
}
console.log("weihnachtsgruss 4.123 ok");
// 4.124.0: „⬇️ Als Bild speichern“ – falls das Mail-Programm beim Teilen hakt (Outlook)
assert.ok(/onclick="wgSpeichern\(\)">⬇️ Als Bild speichern/.test(app) && /async function wgSpeichern\(\)[\s\S]{0,300}wgBildLaden\(new File/.test(app), "Karte als Bild speichern");
console.log("weihnachtsgruss 4.124 ok");
// 4.125.0 KC-CLUB-WEIHNACHTSGRUSS-TEILEN-SICHER: vor dem Teilen-Menü immer das Fenster mit den Regeln und dem sicheren Weg
{
  const tl = app.slice(app.indexOf("async function wgTeilen"), app.indexOf("// Empfangen: „📬 Meine Weihnachtspost“"));
  assert.ok(/Die Karte dort <b>abschicken<\/b>/.test(tl) && /nicht schließen/.test(tl) && /data-w="laden">⬇️ Als Bild speichern/.test(tl), "Regeln und sicherer Weg stehen im Fenster");
  assert.ok(tl.indexOf("dlgOeffnen(") < tl.indexOf("teilenMitRueckfall(") && (tl.match(/teilenMitRueckfall\(/g) || []).length === 1, "geteilt wird erst nach dem Antippen im Fenster");
}
console.log("weihnachtsgruss 4.125 ok");
// 4.126.0 KC-CLUB-WEIHNACHTSGRUSS-SCHRITTE: Schritt für Schritt – nichts vorbelegt, spätere Schritte grau und gesperrt, Auswahl springt weiter
assert.ok(/WG = \{ wohin: "", anlass: "", vorlage: "", titel: "",[^}]*extern: null,/.test(app), "Start: nur Schritt 1 frei, nichts vorbelegt");
assert.ok(/t\.classList\.toggle\("wg-grau", zu\); t\.inert = zu;/.test(app) && /\.wg-teil\.wg-grau \{[^}]*pointer-events: none/.test(seiteText()), "spätere Schritte grau und nicht antippbar");
assert.ok(/if \(WG\.alle \|\| WG\.extern\) wgWeiter\(2\); else wgZeichnen\(\);/.test(app) && /onclick="WG\.vorlage='\$\{v\.id\}';wgWeiter\(4\)"/.test(app) && /wgWeiter\(5\)/.test(app) && /wgWeiter\(6, "wgEigenFeld"\)/.test(app), "jede Auswahl gibt den nächsten Schritt frei");
assert.ok(/function wgWeiter\(n, zielId\) \{[\s\S]{0,400}scrollIntoView/.test(app), "springt zum nächsten Schritt");
assert.ok(/if \(!WG\.anlass \|\| !WG\.vorlage \|\| !WG\.titel\) return melde/.test(app), "Senden erst, wenn alles gewählt ist");
console.log("weihnachtsgruss 4.126 ok");
// 4.127.0 KC-CLUB-WEIHNACHTSGRUSS-SPRUCH-AENDERN: angetippter Spruch steht im Textfeld und lässt sich ändern
assert.ok(/function wgSpruch\(gruppe, i\) \{ const t = wgSpruchListe\(\)\[gruppe\]\[i\]; WG\.text = t; WG\.eigen = t; \$\("wgEigen"\)\.value = t; wgWeiter\(6, "wgEigenFeld"\); \}/.test(app) && /onclick="wgSpruch\('\$\{WG\.gruppe\}', \$\{i\}\)"/.test(app), "Spruch wandert ins Textfeld");
console.log("weihnachtsgruss 4.127 ok");
// 4.128.0 KC-CLUB-WEIHNACHTSGRUSS-GEPLANT: Karten an Mitglieder sofort oder zu Tag und Uhrzeit; der Server verschickt zur Zeit
{
  const srvG = lies("supabase/functions/kc-club/index.ts"), migG = lies("supabase/migrations/20261222_kc_club_weihnachtsgruss_geplant.sql");
  assert.ok(/add column if not exists sichtbar_ab timestamptz/.test(migG) && /add column if not exists push_offen boolean not null default false/.test(migG) && /kc_club_weihnachtsgruss where push_offen and sichtbar_ab <= now\(\)/.test(migG), "DB: Spalten und Zeitplan-Bedingung");
  assert.ok(/const wgSichtbar = \(\) => `sichtbar_ab\.is\.null,sichtbar_ab\.lte\.\$\{new Date\(\)\.toISOString\(\)\}`;/.test(srvG) && (srvG.match(/\.or\(wgSichtbar\(\)\)/g) || []).length >= 4, "Empfänger sehen geplante Karten erst ab dem Zeitpunkt (Start, Liste, gesehen, Danke)");
  assert.ok(/if \(wann\.getTime\(\) < Date\.now\(\) \+ 2 \* 60000\) throw new Fehler/.test(srvG) && /const zw = wgZeit\(wann\); if \(zw\?\.saison !== saison \|\| zw\.ostern !== zeit\.ostern\) throw new Fehler/.test(srvG), "Zeitpunkt: Zukunft und im Zeitraum");
  assert.ok(/\.\.\.\(wann \? \{ sichtbar_ab: wann\.toISOString\(\), push_offen: true \} : \{\}\)/.test(srvG) && /if \(wann\) \{ await protokoll\(ich\.person_id, "wg_geplant"/.test(srvG), "geplant: gespeichert, keine Mitteilung jetzt");
  assert.ok(/async function wgGeplantLauf\(\)[\s\S]{0,900}update\(\{ push_offen: false \}\)[\s\S]{0,500}sendenGewaehlt\("club_nachricht", x\.an, \["push"\]/.test(srvG) && /const wg = await wgGeplantLauf\(\)/.test(srvG), "Zeitplan: erst abhaken, dann Mitteilung");
  assert.ok(/berlinTag\(new Date\(x\.sichtbar_ab\)\) === zielTag/.test(srvG), "ein Gruß an alle je Tag zählt für den Sendetag");
  assert.ok(/if \(a === "wg_geplant_loeschen"\)[\s\S]{0,500}\.eq\("von", ich\.person_id\)\.eq\("sendung", sendung\)\.eq\("push_offen", true\)\.gt\("sichtbar_ab"/.test(srvG), "löschen: nur eigene, noch nicht verschickte");
  assert.ok(/\[\[false, "📨 Sofort"\], \[true, "🕒 Später"\]\]/.test(app) && /id="wgWann" type="datetime-local"/.test(app) && /\.\.\.\(wann \? \{ wann: wann\.toISOString\(\) \} : \{\}\)/.test(app), "App: Sofort/Später mit Tag und Uhrzeit");
  assert.ok(/data-wgweg="\$\{esc\(x\.sendung\)\}">🗑️ Löschen/.test(app) && /api\("wg_geplant_loeschen", \{ sendung: b\.dataset\.wgweg \}/.test(app), "App: geplante Grüße ansehen und löschen");
}
console.log("weihnachtsgruss 4.128 ok");
// 4.129.0/4.130.0 KC-CLUB-WEIHNACHTSGRUSS-AUSHILFEN: Aushilfen bekommen und senden Weihnachtspost wie Mitglieder; „an alle“ geht weiter nicht AN Aushilfen
{
  const srvH = lies("supabase/functions/kc-club/index.ts");
  assert.ok(/case "wg_senden"[\s\S]{0,900}if \(ich\.zugang !== "mitglied" && ich\.zugang !== "aushilfe"\) throw new Fehler\("Weihnachtsgrüße gibt es für Mitglieder und Aushilfen\.", 403\);/.test(srvH), "Server: Mitglieder und Aushilfen, keine Gäste");
  assert.ok(/const pWg = ich\.zugang === "mitglied" \|\| ich\.zugang === "aushilfe" \? wgFuerInit\(ich\)/.test(srvH), "Server: Start-Paket auch für Aushilfen");
  assert.ok(/const wgNurEmpfang = \(\) => ICH\?\.zugang === "gast";/.test(app) && /wgOffen\(\) && ICH\?\.zugang !== "gast"\) add\(\{ id: "wg:senden"/.test(app), "App: Aushilfen senden, Laufschrift auch für sie");
  assert.ok(/if \(alle\) \(await sammelEmpfaenger\(\)\)\.forEach/.test(srvH), "an alle bleibt ohne Aushilfen");
}
console.log("weihnachtsgruss 4.130 ok");
// 4.131.0 KC-CLUB-WEIHNACHTSGRUSS-PULS: „Clubmitglied“ und „Jemand außerhalb“ pulsieren abwechselnd, bis gewählt ist
assert.ok(/\$\{wgPuls\(i, !WG\.wohin\)\}/.test(app), "pulsiert nur, solange nichts gewählt ist");
{ const h = seiteText();
  assert.ok(/@keyframes wgPuls/.test(h) && /\.wg-puls2 \{ animation-delay: 1s; \}/.test(h) && /:root\.ohne-anim \.wg-puls \{ animation: none; \}/.test(h) && /prefers-reduced-motion: reduce\) \{ \.wg-puls \{ animation-name: wgPulsRuhig; \} :root\.ohne-anim \.wg-puls \{ animation: none; \} \}/.test(h) && /@keyframes wgPulsRuhig \{[^@]*box-shadow/.test(h) && !/@keyframes wgPulsRuhig \{[^@]*transform/.test(h), "abwechselnd; Bewegung reduzieren → ohne Bewegung, Schein wechselt weiter (4.137.0); Animierte Knöpfe aus → nichts"); }
console.log("weihnachtsgruss 4.131 ok");
// 4.133.0 KC-CLUB-WEIHNACHTSWAND: Karten „an alle“ hängen an einer gemeinsamen Wand; Karten an Einzelne nie; geplante erst ab ihrem Zeitpunkt
{
  const srvW = lies("supabase/functions/kc-club/index.ts"), h = seiteText();
  const w = srvW.slice(srvW.indexOf('if (a === "wg_wand") {'), srvW.indexOf('if (a === "wg_gesehen") {'));
  assert.ok(w.length > 200 && /\.eq\("an_alle", true\)\.or\(wgSichtbar\(\)\)/.test(w), "Server: nur Karten an alle, geplante erst ab Zeitpunkt");
  assert.ok(/\.select\("id,sendung,von,an,erstellt,sichtbar_ab,gesehen_am,danke_am"\)/.test(w) && /\.select\("id,vorlage,titel,text,absender"\)\.in\("id", liste\.map\(\(k\) => k\.erste\)\)/.test(w), "Server sparsam: Texte nur einmal je Karte");
  assert.ok(/danke: k\.danke, id: k\.meine, bedankt: k\.bedankt, neu: k\.neu, eigen: k\.von === ich\.person_id/.test(w) && !/danke_namen|dankeVon/.test(w), "Danke nur als Zahl");
  assert.ok(/case "wg_wand": \{/.test(srvW), "Aktion angemeldet (Mitglieder und Aushilfen)");
  assert.ok(/async function wgWandZeigen\(wand\)[\s\S]{0,200}api\("wg_wand"/.test(app) && /blattAuf\("wgWand"/.test(app) && /wgWand: "🎄 Weihnachtswand"/.test(app), "App: Fenster Weihnachtswand");
  assert.ok(/add\(\{ id: "wg:wand", stufe: "weiss", sym: wgWand\(\)\.sym, t: wgWand\(\)\.name \+ " ansehen"[^}]*auf: "wgWandZeigen\(\)" \}\)/.test(app) && /onclick="wgWandZeigen\(\)">\$\{wgWand\(\)\.sym\} \$\{wgWand\(\)\.name\}<\/button>/.test(app), "App: Zugang über Laufschrift und Knöpfe");
  assert.ok(/\.wgw \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/.test(h) && /:root\.ohne-anim \.wgw-kette i \{ animation: none; \}/.test(h), "Darstellung: zwei Spalten, Lichterkette ruhig bei Bewegung aus");
}
console.log("weihnachtsgruss 4.133 ok");
// 4.141.0 KC-CLUB-WEIHNACHTSGRUSS-POST-ZUERST: wartet neue Weihnachtspost, kommt „Du hast Weihnachtspost“ – die Frage „Karte versenden?“ erst bei einem späteren Start
assert.ok(/const wgPostWartet = \(\) => wgOffen\(\) && \(INIT\?\.weihnachtspost\?\.erhalten \|\| \[\]\)\.some\(\(g\) => g\.neu\);/.test(app), "erkennt neue, ungeöffnete Post");
assert.ok(/function wgFragePruefen\(\) \{\n[^\n]*wgFrageGemerkt\(\)\) return;\n(\s*\/\/[^\n]*\n)*\s*if \(wgPostWartet\(\)\) return;/.test(app), "Frage „Karte versenden?“ wartet, solange neue Post da ist – ohne die Frage als gestellt zu merken");
console.log("weihnachtsgruss 4.141 ok");
// 4.142.0 KC-CLUB-WEIHNACHTSGRUSS-KONTRAST: Schritt-Überschriften und Frage-Überschriften im Dunkelmodus hell (vorher Designfarbe dunkel auf dunkel)
{ const h = seiteText();
  assert.ok(/:root\.dunkel \.wg-schritt \{ color: #ffd98a; \} :root\.dunkel \.wg-kopf \{ color: #ffd98a !important; \}/.test(h), "Dunkelmodus: helles Gold");
  assert.equal((app.match(/<h3 class="wg-kopf" style="margin:8px 0 4px;color:var\(--rot, #741521\)">/g) || []).length, 2, "beide Start-Fragen tragen die Klasse"); }
console.log("weihnachtsgruss 4.142 ok");
// 4.143.0 KC-CLUB-WEIHNACHTSGRUSS-ANREDE: freiwillige Anrede steht als eigene Zeile vor dem Gruß; leer = keine Änderung
{
  const stueck = app.slice(app.indexOf("function wgText()"), app.indexOf("function wgVorschau()"));
  const f = new Function("WG", stueck + "return { wgAnrede, wgKartenText };");
  const mit = (anrede, text = "Frohe Weihnachten!") => f({ anrede, eigen: "", text });
  assert.equal(mit("").wgKartenText(), "Frohe Weihnachten!", "leer → Gruß unverändert");
  assert.equal(mit("   ").wgKartenText(), "Frohe Weihnachten!", "nur Leerzeichen → wie leer");
  assert.equal(mit("Liebe Birgit").wgKartenText(), "Liebe Birgit,\nFrohe Weihnachten!", "Anrede zuerst, Komma ergänzt, eigene Zeile");
  assert.equal(mit("Hallo Bernd!").wgKartenText(), "Hallo Bernd!\nFrohe Weihnachten!", "eigenes Satzzeichen bleibt");
  assert.equal(mit("Sehr geehrter  Herr Meier,").wgAnrede(), "Sehr geehrter Herr Meier,", "doppelte Leerzeichen raus, kein doppeltes Komma");
  assert.equal(mit("Liebe Birgit", "").wgKartenText(), "", "ohne Gruß keine Karte nur aus Anrede");
  assert.ok(/id="wgAnrede" type="text" maxlength="60"/.test(app) && (app.match(/text: wgKartenText\(\)/g) || []).length >= 4, "Feld da; Vorschau, Senden, Teilen und Speichern nehmen den Text mit Anrede");
  assert.ok(/\.wgk-text \{[^}]*white-space: pre-line;/.test(seiteText()), "Karte zeigt den Zeilenumbruch");
  assert.ok(/if \(wgKartenText\(\)\.length > 400\) return melde/.test(app), "zusammen höchstens 400 Zeichen");
}
console.log("weihnachtsgruss 4.143 ok");
// KC-CLUB-WEIHNACHTSGRUSS-GANZE-KARTE (4.160.0, Hansi 25.12.2026, Bild geschickt: „Bau noch in Club-App ein“): fertige Karte im Hochformat – Spruch und
// Überschrift stehen im Bild; ganz gezeigt, ohne Überschrift darüber, eigener Gruß und Unterschrift darunter
{ assert.ok(/\{ id: "lichterkarte", name: "Kerze und Krippe", bild: "weihnachtskarten\/lichterkarte\.webp", klein: "weihnachtskarten\/klein\/lichterkarte\.webp", ganz: true, titel: "Frohe und gesegnete Weihnachten" \}/.test(app), "Karte eingetragen");
  assert.ok(/\{ id: "tannengruss", name: "Tannenbaum mit Kerzen", bild: "weihnachtskarten\/tannengruss\.webp", klein: "weihnachtskarten\/klein\/tannengruss\.webp", ganz: true, titel: "Frohe Weihnachten!" \}/.test(app), "zweite Karte mit Spruch");
  assert.ok(/\{ id: "sternkarte", name: "Goldstern und Beeren", bild: "weihnachtskarten\/sternkarte\.webp", klein: "weihnachtskarten\/klein\/sternkarte\.webp", ganz: true, titel: "Frohe Weihnachten!" \}/.test(app), "dritte Karte mit Spruch (4.167.0)");
  for (const d of ["weihnachtskarten/lichterkarte.webp", "weihnachtskarten/klein/lichterkarte.webp", "weihnachtskarten/tannengruss.webp", "weihnachtskarten/klein/tannengruss.webp"]) assert.ok(fs.existsSync(new URL("../" + d, import.meta.url)) && fs.statSync(new URL("../" + d, import.meta.url)).size < 350000, d);
  assert.ok(/if \(v\.ganz\) return klein \? `<div class="wgk wgk-klein"><div class="wgk-bild wgk-ohne-titel"/.test(app) && /<div class="wgk wgk-ganz"><img class="wgk-ganzbild" src="\$\{v\.bild\}"/.test(app), "ganze Karte ohne Überschrift darüber; klein ein Ausschnitt");
  assert.ok(/WG\.vorlage = v\.id; WG\.titel = v\.titel; wgWeiter\(5\);/.test(app) && /Diese Karte hat ihre Überschrift schon im Bild/.test(app), "Überschrift ist gesetzt, es geht gleich zum Gruß");
  assert.ok(/if \(ganz\) BH = Math\.round\(B \* bild\.naturalHeight \/ bild\.naturalWidth\);/.test(app) && /if \(ganz\) c\.drawImage\(bild, 0, 0, B, BH\);/.test(app) && /const tz = ganz \? \[\] : wgUmbruch\(c, g\.titel, lage \? B \* \(lage\.feld\[2\] - lage\.feld\[0\]\) \/ 100 : frei \? B \* \.5 : B - 2 \* rand\);/.test(app), "Teilen/Speichern: ganzes Bild, keine zweite Überschrift");
  assert.ok(/\.wgk-ganzbild \{ display: block; width: 100%; height: auto; \}/.test(seiteText()), "Aussehen");
  // eigene Kategorie „Karte mit Spruch“ (Hansi: „Evtl. Kategorie Karte mit Spruch“): dort nur die Karten mit Spruch im Bild, unter „Fertige Karte“ die übrigen
  assert.ok(/WG_VORLAGEN\.filter\(\(v\) => wgKat\(v\) === WG\.art && wgPasst\(v\)\)\.map\(/.test(app) && /const wgKat = \(v\) => \(v\.ganz \? "spruch" : "vorlage"\);/.test(app) && /\["spruch", "✍️ Karte mit Spruch"\]/.test(app), "Kategorie trennt die Karten");
  assert.ok(/else if \(WG\.vorlage === "foto" \|\| \(WG\.vorlage && wgKat\(wgVorlage\(WG\.vorlage\)\) !== k\)\) WG\.vorlage = "";/.test(app), "Kategorie gewechselt → Karte neu wählen");
  console.log("weihnachtsgruss: ganze Karte ok"); }

// 4.172.0 KC-CLUB-WEIHNACHTSGRUSS-NEUJAHR (Hansi 26.12.2026: „Mach neue Kategorie Neujahr“): Karten, Überschriften und Sprüche; 4.176.0: Neujahr ist ein Anlass
const NEUJAHRSKARTEN = [...app.matchAll(/\{ id: "([a-z]+)", [^\n]*anlass: "neujahr"/g)].map((m) => m[1]);
// Rechenkern: Verzeichnis der Anlässe mit fester Uhr
const oster = app.match(/function osterSonntag\(jahr\) \{[\s\S]*?\n\}/)[0], plus = app.match(/const tagPlus = [^\n]*/)[0];
const kern = app.slice(app.indexOf("const WG_TITEL = ["), app.indexOf("const wgVorlage = (id)")).replace("let WG = null;", ""), wahl = app.slice(app.indexOf("function wgAnlassWahl("), app.indexOf("function wgZeichnen()"));
const welt = (tag, WG = null, uhr = tag + "T10:00:00Z") => new Function("akBerlin", "akJetzt", "WG", "$", "wgZeichnen", "wgWeiter", "wgText", `${oster}\n${plus}\n${kern}\n${wahl}\nreturn { WG_ANLAESSE, wgAnlaesse, wgAnlassErster, wgAnlassStand, wgAnlassWahl, wgOffen, wgWannFehler, wgPasst };`)(
  (d) => ({ j: d.getUTCFullYear(), m: d.getUTCMonth() + 1, t: d.getUTCDate() }), () => new Date(uhr), WG, () => null, () => {}, () => {}, () => (WG?.eigen || "").trim() || WG?.text || "");
{ assert.deepEqual(NEUJAHRSKARTEN, ["silvester", "goldsekt", "wintersekt", "hufeisen", "marmorsekt"], "fünf Neujahrskarten");
  for (const id of NEUJAHRSKARTEN) for (const o of ["", "klein/"]) assert.ok(fs.existsSync(new URL(`../weihnachtskarten/${o}${id}.webp`, import.meta.url)), o + id);
  assert.ok(/const WG_TITEL_NEUJAHR = \["Prosit Neujahr!"/.test(app), "eigene Überschriften");
  const neu = (x) => ({ anlass: "weihnachten", art: "vorlage", vorlage: "haus", titel: "Frohes Fest!", text: "Schöne Feiertage!", eigen: "Schöne Feiertage!", personen: ["p1"], foto: { stil: "winter" }, ...x });
  const a = neu(); welt("2026-12-28", a).wgAnlassWahl("neujahr");
  assert.ok(a.anlass === "neujahr" && !a.art && !a.titel && !a.text && !a.eigen && !a.vorlage && a.personen.length === 1 && a.foto, "anderer Anlass: Karte, Überschrift, Spruch neu; Empfänger und Foto bleiben");
  const b = neu({ text: "", eigen: "Mein eigener Gruß" }); welt("2026-12-28", b).wgAnlassWahl("neujahr"); assert.equal(b.eigen, "Mein eigener Gruß", "Selbstgeschriebenes bleibt");
  const c = neu(); welt("2026-12-28", c).wgAnlassWahl("weihnachten"); assert.equal(c.titel, "Frohes Fest!", "derselbe Anlass noch einmal: nichts geht verloren");
  for (const [tag, id] of [["2026-12-28", "ostern"], ["2027-01-03", "weihnachten"]]) { const d = neu({ anlass: "neujahr" }); welt(tag, d).wgAnlassWahl(id); assert.equal(d.anlass, "neujahr", "nicht offen → nicht wählbar: " + id); }
  console.log("weihnachtsgruss: Neujahr ok"); }

// 4.176.0 KC-CLUB-GRUSSKARTEN (Hansi 26.12.2026: „Den Anlass als erstes, der dem Datum nach als nächstes steht“): Reihenfolge und Zeiträume
{ const reihe = (tag) => welt(tag).wgAnlaesse().map((a) => a.id + (a.offen ? "+" : "")).join(" ");
  assert.equal(reihe("2026-12-14"), "weihnachten neujahr ostern pfingsten"); assert.equal(reihe("2026-12-15"), "weihnachten+ neujahr+ ostern pfingsten");
  assert.equal(reihe("2026-12-26"), "weihnachten+ neujahr+ ostern pfingsten"); assert.equal(reihe("2026-12-27"), "neujahr+ weihnachten+ ostern pfingsten", "ab 27.12. Neujahr vorn");
  assert.equal(reihe("2027-01-01"), "neujahr+ weihnachten+ ostern pfingsten"); assert.equal(reihe("2027-01-02"), "neujahr+ ostern pfingsten weihnachten"); assert.equal(reihe("2027-01-07"), "ostern pfingsten weihnachten neujahr");
  assert.equal(reihe("2027-03-30"), "pfingsten weihnachten neujahr ostern", "nach Ostermontag zählt das nächste Jahr");
  const st = (id, tag) => { const w = welt(tag), s = w.wgAnlassStand(w.WG_ANLAESSE.find((a) => a.id === id)); return [s.von, s.tag, s.bis].join(" "); };
  assert.equal(st("ostern", "2027-02-01"), "2027-03-14 2027-03-28 2027-03-29"); assert.equal(st("pfingsten", "2027-02-01"), "2027-05-02 2027-05-16 2027-05-17"); assert.equal(st("ostern", "2027-04-01"), "2028-04-02 2028-04-16 2028-04-17");
  assert.equal(st("weihnachten", "2027-01-01"), "2026-12-15 2026-12-26 2027-01-01"); assert.equal(st("neujahr", "2027-01-06"), "2026-12-15 2027-01-01 2027-01-06");
  assert.ok(welt("2027-03-20").wgOffen() && !welt("2027-05-10").wgOffen(), "Ostern offen (4.236.0); Pfingsten hat noch keine Karten: bleibt grau, keine Kachel");
  const w = welt("2026-12-28"); assert.ok(w.wgPasst({}, "weihnachten") && !w.wgPasst({}, "neujahr") && w.wgPasst({ anlass: ["weihnachten", "neujahr"] }, "neujahr"), "Karten und Rahmen nur zum passenden Anlass");
  assert.ok(/: "disabled"\}>\$\{a\.sym\} \$\{a\.name\}/.test(app) && /` – ab \$\{wgTagKurz\(a\.von\)\}`/.test(app), "noch nicht offene Anlässe: grau mit Datum");
  console.log("weihnachtsgruss: Anlässe ok"); }

// 4.174.0 KC-CLUB-NEUJAHRSGRUSS (Hansi 26.12.2026: „Ja, Umbau“): bis 06.01., ab 02.01. nur Neujahrskarten, Mitteilung „🥂 Neujahrsgruß von …“
{ const teilS = server.slice(server.indexOf("function wgSaison("), server.indexOf("// KC-CLUB-WEIHNACHTSGRUSS-GEPLANT (Hansi")).replace("): number | null {", ") {").replace("(q: any, z: { ostern: boolean; saison: number })", "(q, z)").replace("(vorlage: string, vn: string)", "(vorlage, vn)").replace("(vorlage: unknown)", "(vorlage)").replace("(vorlage: string)", "(vorlage)");
  const srv = new Function("berlinTag", `${teilS}; return { wgSaison, wgNurNeujahr, WG_NEUJAHR, wgPushTitel, wgFoto, wgKarte };`)((d) => d);
  for (const [tag, saison, nur] of [["2026-12-14", null, false], ["2026-12-15", 2026, false], ["2026-12-31", 2026, false], ["2027-01-01", 2026, false], ["2027-01-02", 2026, true], ["2027-01-06", 2026, true], ["2027-01-07", null, false], ["2027-02-03", null, false]]) {
    assert.equal(srv.wgSaison(tag), saison, "Server " + tag); assert.equal(srv.wgNurNeujahr(tag), nur, "nur Neujahr " + tag);
    const offen = welt(tag).wgAnlaesse().filter((a) => a.offen).map((a) => a.id);
    assert.ok(offen.includes("neujahr") === (saison !== null) && offen.includes("weihnachten") === (saison !== null && !nur), "App wie Server: " + tag); }
  assert.equal(srv.wgPushTitel("hufeisen", "Test"), "🥂 Neujahrsgruß von Test"); assert.equal(srv.wgPushTitel("fotoneujahr", "Test"), "🥂 Neujahrsgruß von Test", "eigenes Foto zu Neujahr (4.176.0)");
  assert.ok(srv.wgFoto("foto") && srv.wgFoto("fotoneujahr") && !srv.wgFoto("haus") && srv.wgKarte("fotoneujahr") === "foto" && srv.wgKarte("haus") === "haus", "die App bekommt immer „foto“");
  assert.ok(/gewaehlt === "foto" && p\.anlass === "neujahr" \? "fotoneujahr" : gewaehlt/.test(s) && (server.match(/vorlage: wgKarte\((?:g|x)\.vorlage\)/g) || []).length === 3, "Server merkt sich den Anlass der Foto-Karte"); assert.equal(srv.wgPushTitel("haus", "Test"), "🎄 Weihnachtspost von Test");
  assert.deepEqual([...srv.WG_NEUJAHR].sort(), [...NEUJAHRSKARTEN, "fotoneujahr"].sort(), "Server kennt dieselben Neujahrskarten wie die App");
  assert.ok(/if \(wgNurNeujahr\(wann \?\? new Date\(\)\) && !WG_NEUJAHR\.has\(vorlage\)\) throw new Fehler/.test(s) && /titel: wgPushTitel\(x\.vorlage, vn\)/.test(server) && /\.\.\.\(WG_NEUJAHR\.has\(g\.vorlage\) \? \{ neujahr: true \} : \{\}\)/.test(server), "Senden, Zeitplan und Start-Paket");
  const pruefe = (anlass, iso) => welt("2026-12-28", { anlass }).wgWannFehler(new Date(iso));
  assert.equal(pruefe("neujahr", "2027-01-05T08:00:00Z"), ""); assert.equal(pruefe("weihnachten", "2027-01-01T08:00:00Z"), ""); assert.match(pruefe("weihnachten", "2027-01-05T08:00:00Z"), /Weihnachtsgrüße gehen nur bis zum 01\.01\..*2\. Anlass/); assert.match(pruefe("neujahr", "2027-01-07T08:00:00Z"), /nur bis zum 06\.01/); assert.match(pruefe("neujahr", "2026-12-28T09:00:00Z"), /Zukunft/); assert.match(pruefe("neujahr", "2027-12-20T09:00:00Z"), /bis zum 06\.01/);
  // KC-CLUB-WEIHNACHTSGRUSS-ANSEHEN (Hansi 29.12.2026: „Silvesterkarte vorbereitet … Ich kann sie aber nicht aufrufen und nochmals ansehen“)
{ const srvA = lies("supabase/functions/kc-club/index.ts"), appA = lies("app.js");
  assert.ok(/select\("sendung,an,absender,an_alle,vorlage,titel,text,erstellt,sichtbar_ab,danke_am"\)\.eq\("von", ich\.person_id\)/.test(srvA) && /const bilderEigen = await wgBilder\(ge\.data \?\? \[\]\);/.test(srvA) && /absender: g\.absender \|\| "", bild: bilderEigen\.get\(g\.sendung\) \|\| null,/.test(srvA), "Server: eigene Karten mit Unterschrift und Kartenbild");
  assert.ok((appA.match(/data-wgsehen="\$\{esc\(x\.sendung\)\}">👁️ Ansehen<\/button>/g) || []).length === 2, "Ansehen-Knopf bei geplanten und bei gesendeten Karten");
  assert.ok(/wgEigeneAnsehen\(\[\.\.\.gp, \.\.\.ge\]\.find\(\(x\) => x\.sendung === b\.dataset\.wgsehen\)\)/.test(appA) && /function wgEigeneAnsehen\(x\) \{[\s\S]{0,300}wgKarteHtml\(\{ \.\.\.x, von: x\.absender \|\| ICH\?\.vorname \|\| "" \}\)/.test(appA) && /x\.wann \? `🕒 Geht am <b>\$\{esc\(wgWannText\(x\.wann\)\)\}<\/b>` : "✅ Gesendet"/.test(appA), "zeigt die Karte wie beim Empfänger, mit Zeitpunkt"); }
// KC-CLUB-GRUSSPOST-NAME (Hansi 29.12.2026: „Nenne es dann immer, wie der Anlass ist, z. B. Meine Neujahrspost, Meine Osterpost, Meine Pfingstpost“)
{ const appN = lies("app.js"), a0 = appN.indexOf("const WG_ANLAESSE = ["), a1 = appN.indexOf("const wgAnlassErster"), a2 = appN.indexOf("const wgAnlassVon");
  const name = (heute, osternBereit = false) => new Function("akJetzt", "akBerlin", "osterSonntag", "tagPlus", appN.slice(a0, a1).replace(/const wgTagIso = [^\n]*\n/, `const wgTagIso = () => "${heute}";\n`) + appN.slice(a1, a2) + (osternBereit ? 'WG_ANLAESSE[2].bereit = WG_ANLAESSE[3].bereit = true;' : "") + "return wgPostName();")(null, null, (j) => `${j}-03-28`, (t, n) => new Date(Date.parse(t + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10));
  assert.equal(name("2026-12-20"), "Weihnachtspost"); assert.equal(name("2026-12-26"), "Weihnachtspost"); assert.equal(name("2026-12-29"), "Neujahrspost", "nach Weihnachten Neujahrspost");
  assert.equal(name("2027-01-05"), "Neujahrspost"); assert.equal(name("2027-02-10"), "Grußpost", "außerhalb der Grußzeiten neutral");
  assert.equal(name("2027-03-20", true), "Osterpost", "sobald Ostern freigeschaltet ist"); assert.equal(name("2027-05-10", true), "Pfingstpost");
  assert.ok(/<h3 style="margin:0 0 6px">📬 Meine \$\{wgPostName\(\)\}<\/h3>/.test(appN) && (appN.match(/onclick="wgPostZeigen\(\)">📬 Meine \$\{wgPostName\(\)\}<\/button>/g) || []).length === 2 && !/📬 Meine Weihnachtspost<\//.test(appN), "Überschrift und Knöpfe heißen nach dem Anlass"); }
// KC-CLUB-SILVESTERWAND (Hansi 29.12.2026: „Baue auch die Silvesterwand ein mit den Silvesterkarten. Die Weihnachtskarten kommen am 06.01.27 weg. Aber
// nur ausblenden, nicht löschen, nächstes Jahr wieder verwenden“)
{ const appS = lies("app.js"), srvS = lies("supabase/functions/kc-club/index.ts");
  const q = appS.slice(appS.indexOf("const WG_WAENDE = {"), appS.indexOf("async function wgWandZeigen(wand)"));
  const wand = (anlass, id) => new Function("wgAnlassErster", q + "return wgWand(arguments[1]).name;")(() => (anlass ? { id: anlass } : null), id);
  assert.equal(wand("weihnachten"), "Weihnachtswand"); assert.equal(wand("neujahr"), "Silvesterwand", "ab 27.12. öffnet die Silvesterwand"); assert.equal(wand(null), "Weihnachtswand");
  assert.equal(wand("neujahr", "weihnachten"), "Weihnachtswand", "die andere Wand lässt sich gezielt öffnen");
  assert.ok(/karten = alleKarten\.filter\(\(k\) => wgKarteAnlass\(k\)\.id === w\.id\)/.test(appS) && /onclick="wgWandZeigen\('\$\{andere\.id\}'\)">\$\{andere\.sym\} Zur \$\{andere\.name\}/.test(appS), "jede Wand zeigt nur ihre Karten; Knopf zur anderen Wand");
  assert.ok(/if \(d\.vorbei\) return blattAuf\("wgWand"/.test(appS) && /nicht gelöscht/.test(appS), "nach dem 06.01.: abgehängt, nichts gelöscht");
  const wS = srvS.slice(srvS.indexOf('if (a === "wg_wand") {'), srvS.indexOf('if (a === "wg_gesehen") {'));
  assert.ok(/if \(wgZeit\(\) == null\) return json\(\{ ok: true, offen: false, vorbei: true, saison, karten: \[\] \}\);/.test(wS) && /\.\.\.\(WG_NEUJAHR\.has\(x\.vorlage\) \? \{ neujahr: true \} : \{\}\)/.test(wS) && !/\.delete\(\)/.test(wS), "Server: Neujahrskarten markiert; nach der Saison keine Karten, aber kein Löschen");
  assert.ok(/silvesterwand: "/.test(appS) && /spur\(w\.spur\)/.test(appS), "Verlauf mit lesbarem Namen"); }
console.log("weihnachtsgruss: Neujahrsgruß bis 06.01. ok"); }
