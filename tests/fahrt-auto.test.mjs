// 4.193.0 KC-CLUB-FAHRT-AUTO (Hansi 28.12.2026): Fahrtkosten 14 Tage nach der Veranstaltung automatisch einreichen – mit Widerspruch.
// Prüft die Regel (fsAutoStand) ausgeführt, dazu den Vertrag von Server und App. Aufruf: node tests/fahrt-auto.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";
process.removeAllListeners("warning"); process.on("warning", (w) => { if (w.name !== "ExperimentalWarning") console.warn(w); });
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), app = programmText(), ci = lies(".github/workflows/tests.yml");
const stueck = (a, b) => { const i = server.indexOf(a), j = server.indexOf(b, i); assert.ok(i >= 0 && j > i, "fehlt: " + a); return server.slice(i, j); };

// ---------- 1. Regel ausführen ----------
const FS = JSON.parse(JSON.stringify(Function(`return ${server.match(/const FS = (\{[^}]*\});/)[1]}`)()));
assert.deepEqual([FS.autoTage, FS.autoAb, FS.autoJeLauf], [14, "2026-12-29", 5]);
const fsTagPlus = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fsAutoStand = Function("FS", "fsTagPlus", stripTypeScriptTypes(stueck("function fsAutoStand(", "async function fsAutoEinreichen()")) + "\nreturn fsAutoStand;")(FS, fsTagPlus);
const ev = { id: "KC-WM-2027", ende: "2027-12-20" }, gut = [{ geprueft: true, zaehlt: true }, { geprueft: true, zaehlt: false }];
assert.equal(fsAutoStand({ id: "KC-WM-2026", ende: "2026-12-20" }, "auto", gut, null, {}, null), null, "Weihnachtsmarkt 2026 bleibt, wie er war");
assert.equal(fsAutoStand({ id: "X", ende: null }, "auto", gut, null, {}, null), null);
let a = fsAutoStand(ev, "auto", gut, null, undefined, undefined);
assert.deepEqual(a, { am: "2028-01-04", widerspruch: false, hindernis: null, laeuft: true }, "14 volle Tage Frist, eingereicht wird am 15. Tag");
a = fsAutoStand(ev, "auto", gut, null, { "KC-WM-2027": { widerspruch: true } }, null); assert.ok(a.widerspruch && !a.laeuft && /widersprochen/.test(a.hindernis));
a = fsAutoStand(ev, "auto", gut, null, { "ANDERE": { widerspruch: true } }, null); assert.ok(a.laeuft, "Widerspruch gilt je Veranstaltung");
a = fsAutoStand(ev, "auto", gut, null, {}, { pos: [{ art: "einkauf", gesammelt: true }] }); assert.ok(!a.laeuft && /Auslagen gesammelt/.test(a.hindernis), "mit Auslagen nie automatisch");
a = fsAutoStand(ev, "auto", gut, null, {}, { pos: [{ art: "einkauf" }, { art: "fahrt", gesammelt: true }] }); assert.ok(a.laeuft, "nur gesammelte Auslagen zählen");
a = fsAutoStand(ev, "auto", [...gut, { geprueft: false, zaehlt: false }], null, {}, null); assert.ok(!a.laeuft && /geprüft/.test(a.hindernis), "ungeprüfte Tage gingen sonst verloren");
a = fsAutoStand(ev, "keine", gut, null, {}, null); assert.ok(!a.laeuft && a.hindernis === null, "ohne Fahrtprofil nichts");
a = fsAutoStand(ev, "auto", gut, { id: 1 }, {}, null); assert.ok(!a.laeuft, "schon eingereicht");
a = fsAutoStand(ev, "auto", [{ geprueft: true, zaehlt: false }], null, {}, null); assert.ok(!a.laeuft, "keine Fahrt zum Abrechnen");

// ---------- 2. Vertrag Server ----------
const lauf = stueck("async function fsAutoEinreichen()", "// Wartung: nach dem letzten Tag");
assert.ok(/if \(std < 9 \|\| std >= 20\) return 0;/.test(lauf) && /ende < FS\.autoAb \|\| heute <= fsTagPlus\(ende, FS\.autoTage\) \|\| heute > fsTagPlus\(ende, FS\.autoBisTage\)/.test(lauf), "nur tagsüber, erst nach der Frist, nicht ewig");
assert.ok(/st\.widerspruch === true \|\| st\.versucht === heute\) continue;/.test(lauf) && /if \(n >= FS\.autoJeLauf\) break;/.test(lauf), "Widerspruch gilt, ein Versuch je Tag, wenige je Lauf");
assert.ok(/if \(!v\.auto\?\.laeuft \|\| !v\.abrechenbar\) continue;/.test(lauf) && /await fsSammelVorbereiten\(ich, p\);[\s\S]*await erstattungEinreichen\(ich, p\);/.test(lauf), "derselbe Weg wie von Hand");
assert.ok(lauf.indexOf("versucht: heute") < lauf.indexOf("erstattungEinreichen(ich, p)"), "Versuch wird vor dem Einreichen gemerkt");
assert.ok(/Automatisch eingereicht – bis \$\{/.test(lauf) && /"fahrt_auto_eingereicht"/.test(lauf) && /catch \(e\) \{ console\.error\("fahrt auto", pid/.test(lauf), "sichtbar gekennzeichnet, protokolliert, ein Fehler stoppt die anderen nicht");
assert.match(server, /case "erstattung_senden": \{\s*return json\(await erstattungEinreichen\(ich, p\)\);/, "Handweg und Automatik teilen den Kern");
assert.ok(/await fsAutoEinreichen\(\)\.catch/.test(server) && /auto: fsAutoStand\(ev, profil\.art, zeilen, sammel,/.test(server));
const wid = stueck('case "fahrt_auto_widerspruch": {', 'case "fahrtprofil_liste": {') ;
assert.ok(/if \(!v\.auto\) throw new Fehler/.test(wid) && /if \(v\.sammel\) throw new Fehler/.test(wid) && /eq\("person_id", ich\.person_id\)/.test(wid) && /"fahrt_auto_widerspruch", \{ veranstaltung/.test(wid), "nur für sich selbst, nur solange offen, protokolliert");
const eri = stueck("async function fsErinnern()", "\n}\n");
assert.ok(/ende >= FS\.autoAb && !mitAuslagen\.has\(pid\)/.test(eri) && /werden automatisch eingereicht/.test(eri) && /zusätzlich abrechnen/.test(eri) && /widersprechen/.test(eri), "Ankündigung mit Frist, Hinweis und Widerspruch – nicht bei Auslagen");

// ---------- 3. Vertrag App ----------
const fa = app.slice(app.indexOf("function fahrtAutoHtml(v)"), app.indexOf("// ---------- KC-CLUB-ERSTATTUNG (0.38.0)"));
assert.ok(/if \(!a \|\| v\.sammel \|\| v\.profil\?\.art !== "auto"\) return "";/.test(fa) && /Wird am \$\{esc\(am\)\} automatisch eingereicht/.test(fa) && /Willst du mehr abrechnen/.test(fa) && /Nicht automatisch einreichen/.test(fa) && /Doch automatisch einreichen/.test(fa));
assert.ok(/if \(an && !\(await frage\(/.test(fa) && /api\("fahrt_auto_widerspruch", \{ veranstaltung: ev, widerspruch: an \}/.test(fa), "Widerspruch mit Rückfrage");
for (const t of ["teile/fahrten.js", "teile/einweg.js"]) assert.ok(lies(t).includes("${fahrtAutoHtml(v)}"), t + " zeigt die Zeile");
assert.ok(ci.includes("tests/fahrt-auto.test.mjs"), "Test läuft bei GitHub");
console.log("fahrt-auto: alles grün");
