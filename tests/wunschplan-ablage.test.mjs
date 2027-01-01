// KC-CLUB-WUNSCHPLAN-ABLAGE (4.89.0, Wunsch Hansi 18.12.2026 „Der Weihnachtsmarkt ist vorbei – Dienstwünsche raus aus dem Eingangskorb im Büro, in die
// Archivordner der Mitglieder, Register Wunschplan 2026“ – „keine Kopie für Leitung“). Aufruf: node tests/wunschplan-ablage.test.mjs (offline)
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), server = lies("supabase/functions/kc-club/index.ts");

// Server: Registername aus der Veranstaltung, kein Freitext
assert.match(server, /const WUNSCHPLAN_REGISTER = "Dienste";/, "KC-CLUB-ORDNER-EINFACH: ein Register für alles rund um den Dienst");

// Server: Aktion nur für die Clubleitung, nur in den Ordner des Mitglieds
const a = server.slice(server.indexOf('case "dienst_abschliessen": {'), server.indexOf('case "eingang_dienstwunsch": {'));
assert.ok(a.length > 500, "Aktion dienst_abschliessen gibt es");
assert.match(a, /^case "dienst_abschliessen": \{\s*nurLeitung\(ich\);/, "nur Clubleitung");
assert.match(a, /const jahr = dwJahr\(\), register = WUNSCHPLAN_REGISTER;/);
assert.match(a, /await persoenlicherOrdner\(r\.person_id, doku\.wer, register\)/, "Ordner des Mitglieds, Register Dienste");
assert.ok(!/vereinsOrdner\(|DIENSTPLAN_ORDNER/.test(a), "keine Kopie fürs Büro");
assert.ok(!/sendenGewaehlt\(|push/i.test(a), "keine Nachricht ans Mitglied");
assert.ok(!/\.delete\(|kc_dp_wish_inbox"\)\.(update|upsert|insert)/.test(a), "nichts wird gelöscht, kc_dp_wish_inbox bleibt unverändert");
assert.match(a, /\.eq\("ordner_id", o\)\.eq\("register", register\)\.eq\("titel", titel\)\.is\("geloescht_am", null\)/, "gleiche Fassung nicht doppelt ablegen");
assert.match(a, /if \(!o\) \{ fehler\+\+; continue; \}/, "Ordner im Papierkorb: bleibt im Eingang");
assert.match(a, /abschluss: true, rev: Number\(r\.revision\)/, "Abschluss je Fassung");
assert.match(a, /!String\(x\.person_id\)\.startsWith\("KC-P-TEST"\)/, "Testpersonen bleiben außen vor");
assert.match(a, /await protokoll\(ich\.person_id, "dienst_abgeschlossen", \{ neu, vorhanden, fehler, abgeschlossen, register \}\)/, "Protokoll nur mit Zahlen");
assert.match(a, /if \(p\.zurueck === true\) \{/, "Rückweg");

// Server: Eingang und beide Zähler nutzen dieselbe Regel
assert.equal(server.split("ekDwOffen(").length - 1, 3, "Eingangsliste, Zähler einzeln, Zähler aus dem Paket");
assert.ok(!/filter\(\(x: any\) => !ekKenntnisVon\(st[D]?\.get\(x\.id\), ich\.person_id, x\.revision\)\)/.test(server), "kein Zähler mehr ohne Abschluss-Prüfung");
assert.match(server, /dwOffenAlle: \(dw \?\? \[\]\)\.filter\(\(x: any\) => !String\(x\.person_id\)\.startsWith\("KC-P-TEST"\) && !ekDwAbgeschlossen\(stD\.get\(x\.id\), x\.revision\)\)\.length,/);

// Regel nachgebaut aus dem Server-Text (damit der Test die echte Formel prüft)
const zeile = (name) => { const m = server.match(new RegExp(`const ${name} = (.+);\\n`)); assert.ok(m, name); return m[1].replace(/: (any|string)/g, ""); };
const ekKenntnisVon = new Function(`return ${zeile("ekKenntnisVon")}`)();
const ekDwAbgeschlossen = new Function(`return ${zeile("ekDwAbgeschlossen")}`)();
const ekDwOffen = new Function("ekKenntnisVon", "ekDwAbgeschlossen", `return ${zeile("ekDwOffen")}`)(ekKenntnisVon, ekDwAbgeschlossen);
const frisch = { kenntnis: [], ablagen: [] };
assert.equal(ekDwOffen(undefined, "P1", 3), true, "ohne Stand: im Eingang");
assert.equal(ekDwOffen(frisch, "P1", 3), true);
assert.equal(ekDwOffen({ kenntnis: [{ person_id: "P1", rev: 3 }], ablagen: [] }, "P1", 3), false, "zur Kenntnis genommen: bei mir weg");
assert.equal(ekDwOffen({ kenntnis: [{ person_id: "P1", rev: 3 }], ablagen: [] }, "P2", 3), true, "… bei den anderen noch da");
const zu = { kenntnis: [], ablagen: [{ ordner_id: "o", register: "Wunschplan 2026" }, { ordner_id: "o", register: "Wunschplan 2026", abschluss: true, rev: 3 }] };
assert.equal(ekDwOffen(zu, "P1", 3), false, "abgeschlossen: bei allen weg");
assert.equal(ekDwOffen(zu, "P2", 3), false);
assert.equal(ekDwOffen(zu, "P1", 4), true, "Mitglied ändert danach: neue Fassung wieder im Eingang");
assert.equal(ekDwOffen({ kenntnis: [], ablagen: [{ ordner_id: "o", register: "Wünsche" }] }, "P1", 1), true, "gewöhnliche Ablage schließt nicht ab");
assert.equal(ekDwOffen({ kenntnis: [], ablagen: [{ abschluss: false, rev: 3 }] }, "P1", 3), true, "zurückgenommener Abschluss: wieder im Eingang");

// App: Knopf im Büro-Eingang, nur Clubleitung, mit Rückfrage
const h = app.slice(app.indexOf("function dwAbschlussHtml()"), app.indexOf("async function ekNach(text)"));
assert.match(h, /if \(\(!n && !pdf\) \|\| !\(ICH\?\.vorstand \|\| ICH\?\.admin\)\) return "";/, "nur Clubleitung und nur, wenn etwas offen ist (4.90.0: auch für das PDF)");
assert.match(h, /onclick="dwAbschliessen\(\)">🗄️ Abschließen &amp; ablegen …<\/button>/);
assert.match(h, /if \(!\(await frage\(`[^`]*Nichts wird gelöscht[^`]*`, \{ ja: "🗄️ Abschließen & ablegen", nein: "Abbrechen" \}\)\)\) return;\s*let r; try \{ r = await api\("dienst_abschliessen", \{\}, \{ warten: true \}\); \}/, "erst fragen, dann ablegen");
assert.match(h, /bleibt im Eingang/, "Fehler werden gemeldet");
assert.match(app, /\$\{dwAbschlussHtml\(\)\}/, "steht im Eingang");
assert.match(seiteText(), /\.dw-abschluss \{/);
console.log("wunschplan-ablage: ok");
