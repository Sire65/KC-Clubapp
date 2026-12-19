// KC-CLUB-WUNSCHPLAN-PDF (4.90.0, Wunsch Hansi 19.12.2026 „Wunschplan als ordentliches PDF mit Logo, Überschrift, CD – ausdrucken, weiterleiten,
// speichern, als E-Mail senden“). Aufruf: node tests/wunschplan-pdf.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), server = lies("supabase/functions/kc-club/index.ts");

// App: eigene Druckart im zentralen Druckrahmen (KC-CLUB-CD) – kein eigener Kopf, kein eigenes Logo
assert.match(app, /wunschplan: \{ bauen: \(o, p\) => druckWunschplan\(p\) \},/);
const d = app.slice(app.indexOf("function druckWunschplan(p) {"), app.indexOf("function druckBestaetigung() {"));
assert.ok(d.length > 200, "druckWunschplan gibt es");
assert.ok(!/cdKopf|cdFuss|kochmuetze|ohneRahmen/.test(d), "Kopf, Logo und Fußzeile kommen nur aus dem Druckrahmen");
assert.match(d, /return \{ titel: `Wunschplan – \$\{p\.veranstaltung\}`,[^}]*quer: true,/);
assert.match(d, /Das ist <b>nicht<\/b> der Dienstplan/);
assert.match(d, /esc\(p\.comment\)/, "Bemerkung ohne HTML");

// eine Tabelle für Bestätigung und Wunschplan – nachgebaut aus dem App-Text und mit Beispieldaten gezeichnet
const stueck = app.slice(app.indexOf("const DW_DRUCK_SPALTEN ="), app.indexOf("function druckBestaetigung() {"));
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const { druckWunschplan, dwTageTabelle } = new Function("esc", stueck + "\nreturn { druckWunschplan, dwTageTabelle };")(esc);
const tag = (t, a, p, n, u, b) => ({ tag: t, spalten: { available: a, preferred: p, if_needed: n, unavailable: u }, bereitschaft: b });
const auf = { veranstaltung: "Weihnachtsmarkt Werne 2026", name: "Erika <Muster>", stand: "25.11.2026", revision: 4, uebernommen: true, freigabe: false, comment: "ab 15 Uhr <b>",
  tage: [tag("Fr., 27.11.", ["16–22 V"], ["18–22 V"], [], [], "ja"), tag("So., 29.11.", [], [], [], ["ganzer Tag"], "")] };
const s = druckWunschplan(auf);
assert.equal(s.titel, "Wunschplan – Weihnachtsmarkt Werne 2026");
assert.match(s.fuss, /Fassung 4/);
assert.match(s.html, /Erika &lt;Muster&gt;/, "Name ohne HTML");
assert.match(s.html, /ab 15 Uhr &lt;b&gt;/);
assert.equal((s.html.match(/<tr>/g) || []).length, 3, "Kopfzeile + 2 Tage");
assert.match(s.html, /16–22 V/); assert.match(s.html, /ganzer Tag/);
assert.match(s.html, /Veranstaltung abgeschlossen/);
assert.ok(!/solange die Wunschphase läuft/.test(s.html), "kein Hinweis auf Änderungen mehr");
assert.match(dwTageTabelle(auf), /solange die Wunschphase läuft/, "Bestätigung des Mitglieds wie bisher");
assert.throws(() => druckWunschplan(null));
assert.match(app, /\$\{dwTageTabelle\(b, sp, zelle\)\}`;\s*return \{ titel: `Meine Dienstwünsche – \$\{b\.veranstaltung\}`/, "Bestätigung nutzt dieselbe Tabelle");

// App: Knopf im Büro-Eingang, PDF aus dem Druckrahmen, künftig gleich beim Abschließen
const h = app.slice(app.indexOf("function dwAbschlussHtml()"), app.indexOf("async function dwAbschliessen()"));
assert.match(h, /onclick="dwWunschplanPdf\(\)">📄 Als PDF anlegen<\/button>/);
assert.match(h, /DRUCK = \{ art: "wunschplan", param: auf \};\s*if \(!\(await druckSeiteBauen\(\)\)\)/);
assert.match(h, /api\("dienst_wunschplan_pdf", \{ id: x\.id, daten: base64\(await \(await druckPdfBlob\(\)\)\.arrayBuffer\(\)\) \}/);
assert.match(h, /DRUCK = vorher;/, "eine offene Druckvorschau bleibt, wie sie war");
assert.match(app, /if \(r\.abgeschlossen\) await dwWunschplanPdf\(true\);/);

// Server: nur Clubleitung, nur echtes PDF, nur abgeschlossene Wünsche, Datei im selben Dokument tauschen
const a = server.slice(server.indexOf('case "dienst_wunschplan_pdf": {'), server.indexOf('case "eingang_dienstwunsch": {'));
assert.match(a, /^case "dienst_wunschplan_pdf": \{\s*nurLeitung\(ich\);/);
assert.match(a, /if \(!abl\) throw new Fehler\("Dieser Dienstwunsch ist noch nicht abgeschlossen\.", 409\);/);
assert.match(a, /o\.besitzer !== m\.person_id/, "nur der Ordner des Mitglieds selbst");
assert.match(a, /startsWith\("JVBERi"\)/, "nur echtes PDF");
assert.match(a, /dateiAblegen\(ich, name, "application\/pdf", p\.daten, \/\^application\\\/pdf\$\/\)/);
assert.match(a, /\.update\(\{ attachment_id: datei\.id, datei_name: datei\.name, mime: "application\/pdf", groesse: datei\.groesse, geaendert_am: jetzt\(\) \}\)\.eq\("id", alt\.id\)/, "selbes Dokument");
assert.ok(!/\.insert\(|geloescht_am: jetzt/.test(a), "kein zweites Dokument, nichts in den Papierkorb");
assert.match(a, /if \(error\) \{ await dateienEntfernen\(\[datei\.id\]\);/, "bei Fehler bleibt die Textdatei");
assert.match(a, /if \(!alt\) return json\(\{ ok: true, schon: true \}\);/, "wiederholbar");
const o = server.slice(server.indexOf('case "dienst_wunschplan_offen": {'), server.indexOf('case "dienst_wunschplan_pdf": {'));
assert.match(o, /^case "dienst_wunschplan_offen": \{\s*nurLeitung\(ich\);/);
assert.match(server, /\.eq\("register", register\)\.eq\("mime", "text\/plain"\)\.ilike\("titel", "Dienstzeiten %"\)\.is\("geloescht_am", null\)/);
assert.match(server, /dwOhnePdf: \(dw \?\? \[\]\)\.some\(\(x: any\) => ekDwAbgeschlossen\(stD\.get\(x\.id\)\)\) \?/, "Zusatzabfrage nur, wenn etwas abgeschlossen ist");
console.log("wunschplan-pdf: ok");
