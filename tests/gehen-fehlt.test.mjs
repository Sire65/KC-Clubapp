// 4.37.0 KC-CLUB-GEHEN-FEHLT (Wunsch Hansi 09.12.2026): eingebucht, aber kein Gehen – schon vor dem Dienstende fragen; Push erst nach dem letzten Verkauf.
// Aufruf: node tests/gehen-fehlt.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), teil = lies("teile/istzeit.js"), server = lies("supabase/functions/kc-club/index.ts");

const st = (a, b) => server.slice(server.indexOf(a), server.indexOf(b, server.indexOf(a)));
const code = (st("const IR = {", "const IR_GRUENDE") + st("function irErfasst(", "// Die Stechuhr der Kasse") + st("// Zustand eines Dienstes", "async function irLage("))
  .replace("(d: any, buch: any[])", "(d, buch)").replace("(d: any, r: any, e: any, t: number, zu: boolean)", "(d, r, e, t, zu)").replace("(a: number, b: number, pause: number)", "(a, b, pause)");
const R = new Function(code + "; return { IR, irErfasst, irZustand };")();
const H = 3600000, M = 60000, t0 = Date.UTC(2026, 11, 9, 15, 30), d = { ref: "S1", person: "KC-P-1", startMs: t0, endeMs: Date.UTC(2026, 11, 9, 22, 0), pause: 0 };
const b = (art, ms, quelle = "kasse") => ({ person_id: "KC-P-1", art, zeit: new Date(ms).toISOString(), quelle, dienst_ref: "S1", storniert_am: null, pause_min: null });

// Zustand vor dem Dienstende
const kommen = t0 - 5 * M, e = R.irErfasst(d, [b("in", kommen)]);
assert.equal(R.irZustand(d, null, e, kommen + 30 * M, false), "spaeter", "gerade erst eingebucht → noch nicht fragen");
assert.equal(R.irZustand(d, null, e, kommen + 2 * H, false), "eingebucht", "eingebucht, Gehen fehlt → schon vor dem Ende sichtbar");
assert.equal(R.irZustand(d, null, null, kommen + 2 * H, false), "spaeter", "ohne Kommen vor dem Ende nichts (das macht die Rückfrage nach dem Dienst)");
assert.equal(R.irZustand(d, null, R.irErfasst(d, [b("in", kommen), b("out", kommen + H)]), kommen + 2 * H, false), "spaeter", "Kommen und Gehen da → nichts");
assert.equal(R.irZustand(d, { ergebnis: "geaendert" }, e, kommen + 2 * H, false), "beantwortet", "schon eingetragen → erledigt");
assert.equal(R.irZustand(d, null, e, kommen + 2 * H, true), "spaeter", "Tag im Planer abgeschlossen → nicht fragen");
assert.equal(R.irZustand(d, null, e, d.endeMs + H, false), "halb", "nach dem Ende wie bisher „halb“");
// zweimal Kommen
assert.equal(R.irErfasst(d, [b("in", kommen), b("in", kommen + 3 * H)]).mehrfachKommen, 2, "zweimal Kommen wird gemeldet");
assert.equal(R.irErfasst(d, [b("in", kommen)]).mehrfachKommen, undefined, "einmal Kommen: kein Hinweis");

// Server: Antworten, Kasse-offen, Push nach letztem Verkauf
assert.ok(/zustand === "eingebucht" && ergebnis === "passt"\) throw new Fehler/.test(server), "„wie geplant“ geht vor dem Ende nicht (Ende läge in der Zukunft)");
assert.ok(/if \(ende > t \+ 5 \* 60000\) throw new Fehler\("Das Ende liegt in der Zukunft\."\)/.test(server), "Ende nie in der Zukunft");
assert.ok(/x\.kasseGehen = \{ zeit: g\.zeit, kasse: g\.kasse \}/.test(server) && /&& !x\.kasseGehen;/.test(server), "Gehen in der Kasse zählt nicht als fehlend");
const fa = st("async function irFeierabend(", "async function irErinnern(");
assert.ok(/\.eq\("art", "sale"\)/.test(fa) && /order\("id", \{ ascending: false \}\)\.limit\(1\)/.test(fa) && /t - letzter >= IR\.feierabendMin \* 60000 \? letzter : null/.test(fa), "Feierabend = seit 45 Min. kein Verkauf");
const er = st("async function irErinnern(", "// ---------- 3.45.0 KC-CLUB-MORGEN-CHECK");
assert.ok(/berlinStunde\(new Date\(t\)\) >= IR\.feierabendAbStd \? await irFeierabend/.test(er), "erst ab 19 Uhr");
assert.ok(/if \(!e\?\.kommen \|\| r\?\.gefragt_am \|\| !kasseOffen/.test(er), "vor dem Ende nur einmal und nur mit Kommen; Kassen-Abgleich unbekannt → nicht fragen");
assert.ok(/k\.art === "gehen" && Date\.parse\(k\.zeit\) > Date\.parse\(e\.kommen\)\)\) continue;/.test(er), "Gehen wartet in der Kasse → nicht fragen");
assert.ok(/titel: "🕓 Schon Feierabend\?"/.test(er), "eigener Text");
assert.deepEqual([R.IR.eingebuchtMin, R.IR.feierabendMin, R.IR.feierabendAbStd], [60, 45, 19], "Grenzen");

// App
assert.ok(/eingebucht: "🕓 Gehen fehlt"/.test(teil) && /irJetztGegangen\(\)/.test(teil) && /irNochDa\('/.test(teil), "Knöpfe Jetzt gegangen / Andere Uhrzeit / Bin noch da");
assert.ok(/IRB\.ende = irRaster\(Date\.now\(\), true\)/.test(teil), "„jetzt“ abgerundet – nie in der Zukunft");
assert.ok(/d\.kasseGehen \? `⏳ Dein Gehen um/.test(teil), "Gehen in der Kasse: Hinweis, keine Knöpfe");
assert.ok(/Du bist seit \$\{esc\(u0\.format\(new Date\(d\.erfasst\.kommen\)\)\)\} eingebucht/.test(app) && /!d\.kasseGehen && !\(typeof irNochDaAktiv === "function" && irNochDaAktiv\(d\)\)/.test(app), "Startseite: Karte „Du bist seit … eingebucht“");
// irRaster selbst
const raster = new Function("IRL", teil.slice(teil.indexOf("const irRaster"), teil.indexOf("const IR_NOCH_DA")) + "; return irRaster;")(null);
assert.equal(raster(Date.UTC(2026, 11, 9, 20, 47, 30), true), Date.UTC(2026, 11, 9, 20, 45), "abrunden");
assert.equal(raster(Date.UTC(2026, 11, 9, 16, 3)), Date.UTC(2026, 11, 9, 16, 5), "Kommen auf das nächste Raster");
console.log("gehen-fehlt: alles OK");
