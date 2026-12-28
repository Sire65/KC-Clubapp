// KC-CLUB-ONLINE-NAMEN (2.731.0, 28.10.2026, Wunschliste #46): im mittleren Feld oben unter der Zahl die Namen, wer gerade online ist –
// bei mehreren als Laufschrift; Antippen öffnet sofort den Chat. Aufruf: node tests/online-namen.test.mjs (offline)
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), html = seiteText();

// Funktion herauslösen und mit Test-Daten ausführen
const start = app.indexOf("function onlineNamenHtml()"), ende = app.indexOf("\n}\n", start) + 2;
const quelle = app.slice(start, ende);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// KC-CLUB-GESPRAECHE: laufende Telefonate stehen als eigene Schilder vorne (gsKopf/gsSchild hier als einfache Nachbildung)
const gsKopf = () => [], gsSchild = (g, kopie) => `<span class="on-name on-gs"${kopie ? ' aria-hidden="true"' : ' role="button"'}>${g.id}</span>`;
const mach = (ONL, frisch = true, gs = gsKopf, heute = []) => new Function("ONL", "mpOnline", "esc", "gsKopf", "gsSchild", "onLaufZoomStart", "onHeute", "onMinusAuffrischen", quelle + "return onlineNamenHtml();")(ONL, () => (frisch ? ONL.liste.length : 0), esc, gs, gsSchild, () => {}, () => (frisch ? heute : []), () => {});

assert.equal(mach({ zeigen: true, liste: [] }), "", "niemand online → nichts");
assert.equal(mach({ zeigen: false, liste: [{ person_id: "P1", vorname: "Klaus" }] }), "", "selbst unsichtbar → keine Namen (wie die Zahl)");
assert.equal(mach({ zeigen: true, liste: [{ person_id: "P1", vorname: "Klaus" }] }, false), "", "Stand veraltet → keine Namen");
const eins = mach({ zeigen: true, liste: [{ person_id: "P1", vorname: "Klaus" }] });
assert.match(eins, /direkt\('P1'\)/, "Antippen öffnet den Chat");
assert.ok(!/on-lauf/.test(eins), "ein Name → keine Laufschrift");
const drei = mach({ zeigen: true, liste: [{ person_id: "P3", vorname: "Marianne" }, { person_id: "P1", vorname: "Klaus" }, { person_id: "P2", vorname: "Anne" }] });
assert.match(drei, /class="on-namen on-lauf"/, "mehrere → Laufschrift");
assert.equal((drei.match(/class="on-name"/g) || []).length, 6, "zweimal hintereinander (nahtlos)");
assert.equal((drei.match(/role="button"/g) || []).length, 3, "nur die erste Reihe ist bedienbar, die Kopie ist versteckt");
assert.ok(drei.indexOf("Anne") < drei.indexOf("Klaus") && drei.indexOf("Klaus") < drei.indexOf("Marianne"), "alphabetisch");
assert.ok(!/<button/.test(drei), "kein Knopf im Knopf (das Feld ist selbst ein Knopf)");
assert.match(mach({ zeigen: true, liste: [{ person_id: "P1", vorname: "<b>" }] }), /&lt;b&gt;/, "Namen werden maskiert");
const mitGs = mach({ zeigen: true, liste: [{ person_id: "P1", vorname: "Klaus" }] }, true, () => [{ id: "G1" }]);
assert.match(mitGs, /class="on-namen on-lauf"/, "ein Name + ein Gespräch → Laufschrift");
assert.ok(mitGs.indexOf("G1") < mitGs.indexOf("Klaus"), "Gespräche vorne");

// eingebunden im mittleren Feld; der Zoom des Feldes lässt Tipps auf Namen durch; Laufschrift ruht bei Sparmodus/Bewegung reduzieren
assert.match(app, /<b class="mini-zeile">\$\{INIT\?\.mitgliederAnzahl \|\| "–"\}\$\{ONL\.zeigen \? onlineZahlHtml\(\) : ""\}<\/b>\$\{onlineNamenHtml\(\)\}<span>Mitglieder/);
assert.match(app, /const innen = e\.target\.closest\("button, a, input, select, textarea, label, summary, \.on-name"\)/);
assert.match(html, /html\.spar \.mini \.on-namen\.on-lauf \.on-band \{ animation-duration: var\(--on-dauer, 9s\) !important;/); // 2.964.0 KC-CLUB-ONLINE-LAUF-HANDY: läuft auch im Sparmodus
assert.match(html, /@media \(prefers-reduced-motion: reduce\) \{ \.mini \.on-namen\.on-lauf/); // 2.964.0: langsamer statt still
assert.ok(fs.readFileSync(new URL("../.github/workflows/tests.yml", import.meta.url), "utf8").includes("node tests/online-namen.test.mjs"), "läuft in der CI");
// KC-CLUB-ONLINE-LAUF-ZOOM (16.11.2026, Hansi „langsam alle vorbei laufen, der im Vordergrund etwas aufzoomen“)
assert.match(drei, /--on-dauer:15s/, "langsamer: 5 s je Name (3 Namen = 15 s)");
assert.match(eins, /class="on-namen on-einer"/, "ein Name steht groß und hervorgehoben");
const z = app.slice(app.indexOf("function onLaufZoom()"), app.indexOf("\n}\n", app.indexOf("function onLaufZoom()")));
assert.ok(z.includes("scale(${(1 + 0.3 * nah).toFixed(3)})") && z.includes('n.classList.toggle("on-vorn", nah > 0.55)'), "Mitte bis 1,3-fach, hervorgehoben");
assert.ok(z.includes("if (!felder.length || document.hidden) { ON_ZOOM_LAEUFT = false; return; }"), "läuft nur, solange sichtbar");
assert.ok(/function onLaufZoomStart\(\) \{\n  if \(ON_ZOOM_LAEUFT \|\| document\.documentElement\.classList\.contains\("spar"\) \|\| matchMedia/.test(app), "kein Zoom im Sparmodus / bei Bewegung reduzieren");
assert.match(html, /\.mini \.on-namen \.on-name\.on-vorn, \.mini \.on-namen\.on-einer \.on-name \{/);
// KC-CLUB-HEUTE-DA (Hansi 28.12.2026: „die Mitglieder anzeigen mit Minus-Werten, z. B. −10 Min. … wer heute schon in der App war“ → „Ja so bauen“)
{ const karla = { person_id: "P7", vorname: "Karla", seit: "2026-12-28T09:50:00.000Z" }, willi = { person_id: "P8", vorname: "Willfried", seit: "2026-12-28T08:00:00.000Z" };
  const nur = mach({ zeigen: true, liste: [] }, true, gsKopf, [karla]);
  assert.ok(/class="on-namen on-einer"/.test(nur) && /class="on-name on-weg" role="button"/.test(nur) && /direkt\('P7'\)/.test(nur) && /Karla <i class="on-minus" data-seit="2026-12-28T09:50:00\.000Z"><\/i>/.test(nur), "niemand online, aber heute schon jemand da → Name mit Minus-Feld, antippbar");
  assert.ok(!/Min\.|Std\./.test(nur), "die Zeit steht nicht im HTML (sonst zeichnet das Info-Feld jede Minute neu)");
  const beide = mach({ zeigen: true, liste: [{ person_id: "P1", vorname: "Klaus" }] }, true, gsKopf, [karla, willi]);
  assert.ok(/on-lauf/.test(beide) && /--on-dauer:15s/.test(beide) && beide.indexOf(">Klaus<") < beide.indexOf(">Karla ") && beide.indexOf(">Karla ") < beide.indexOf(">Willfried "), "Online zuerst, dann die von heute in der Reihenfolge des Servers; Laufband");
  assert.equal(mach({ zeigen: true, liste: [] }, false, gsKopf, [karla]), "", "Stand veraltet → nichts");
  assert.equal(mach({ zeigen: false, liste: [] }, true, gsKopf, [karla]), "", "selbst unsichtbar → nichts (wie bisher)");
  // nur der Admin, nur mit frischem Stand
  const h = app.slice(app.indexOf("function onHeute()"), app.indexOf("function onMinusAuffrischen()"));
  const lauf = (ICH, ONL, jetzt) => new Function("ICH", "ONL", "Date", h + "; return { heute: onHeute(), text: (s) => onMinusText(s) };")(ICH, ONL, Object.assign(function () {}, { now: () => jetzt, parse: Date.parse }));
  const t0 = Date.parse("2026-12-28T10:00:00.000Z");
  assert.equal(lauf({ admin: false }, { stand: t0, heute: [karla] }, t0).heute.length, 0, "Mitglieder sehen es nicht");
  assert.equal(lauf({ admin: true }, { stand: t0 - 4 * 60000, heute: [karla] }, t0).heute.length, 0, "Admin mit altem Stand: nichts");
  const a = lauf({ admin: true }, { stand: t0, heute: [karla], uhr: 0 }, t0);
  assert.equal(a.heute.length, 1); assert.equal(a.text(karla.seit), "−10m"); assert.equal(a.text(willi.seit), "−2h"); assert.equal(a.text("2026-12-28T09:01:00.000Z"), "−59m"); assert.equal(a.text("quatsch"), "");
  assert.equal(lauf({ admin: true }, { stand: t0, heute: [], uhr: 120000 }, t0 + 120000).text(karla.seit), "−10m", "Handy-Uhr geht 2 Min. vor → trotzdem richtig (Server-Uhr)");
  assert.ok(/onMinusText\(i\.dataset\.seit\); if \(i\.textContent !== t\) i\.textContent = t; \}\); onEinerPassend\(\); \}/.test(app) && /if \(!f\.clientWidth \|\| !f\.querySelector\("\.on-weg"\) \|\| f\.scrollWidth <= f\.clientWidth \+ 2\) continue;/.test(app) && /f\.classList\.remove\("on-einer"\); f\.classList\.add\("on-lauf"\);/.test(app), "ein einzelner Name, der nicht passt, läuft als Laufschrift (KC-CLUB-HEUTE-DA-PASST)");
  const srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
  assert.ok(/const heuteDa = ich\.admin \? \(await heuteGewesen\(\)\)\.filter\(\(x\) => x\.id !== ich\.person_id && !on\.has\(x\.id\) && !adminVersteckt\.includes\(x\.id\)\) : \[\];/.test(srv), "Server: nur Admin, ohne mich, ohne die gerade Online");
  assert.ok(/\.\.\.\(ich\.admin \? \{ heute: heuteDa\.map\(\(x\) => \(\{ \.\.\.wer\(x\.id\), seit: x\.seit \}\)\), jetzt: new Date\(\)\.toISOString\(\) \} : \{\}\)/.test(srv), "Server schickt heute + jetzt nur dem Admin");
  assert.ok(/berlinZuUtc\(bt\.y, bt\.m, bt\.d, 0, 0\)/.test(srv) && /\.not\("person_id", "like", "KC-P-TEST%"\)\.order\("zuletzt_gesehen", \{ ascending: false \}\)/.test(srv) && /await inkognitoSet\(\[\.\.\.neu\.keys\(\)\]\)/.test(srv) && /if \(error\) return \[\];/.test(srv), "seit Mitternacht Berlin, ohne Test, ohne Inkognito, Fehler → leer");
  const css = fs.readFileSync(new URL("../gestaltung.css", import.meta.url), "utf8");
  assert.ok(/\.mini \.on-namen \.on-minus \{[^}]*color: #ffc107;/.test(css) && /\.mini \.on-namen \.on-name\.on-weg \{/.test(css), "Minus-Zeit in Gelb, Name blasser"); }
console.log("online-namen: ok");
