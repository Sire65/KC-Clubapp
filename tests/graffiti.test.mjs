// KC-CLUB-GRAFFITI (10.12.2026, Wunsch Hansi): Szene „🎨 Graffiti“ – Sprayer (Leiter, Seil, Vorname), Polizei mit Blaulicht, Täter flüchten und lassen
// die Dosen fallen, Pritschenwagen „Stadt Werne“ mit gelbem Blinklicht wäscht alles weg (zuletzt den Namen), dann von vorn. Nur als Thema wählbar, nie automatisch.
// Aufruf: node tests/graffiti.test.mjs (offline – rechnet den ganzen Ablauf mit einer Schein-Leinwand durch). Browser: tools/hilfe/graffiti-browser.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js") + "\n" + lies("teile/hilfetexte.js") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, sz = lies("teile/szenen.js"), html = seiteText(), hilfe = lies("teile/hilfe.js");
// Verdrahtung
assert.match(app, /\{ id: "graffiti", sym: "🎨", name: "Graffiti", design: "[a-z]+", jz: "graffiti",/, "Thema in der Auswahl");
assert.match(app, /const JZB_ARTEN = \[[^\]]*"see", "graffiti"\]/);
assert.match(sz, /const JZB_FESTE = \[[^\]]*"see", "graffiti"\]/);
assert.match(sz, /if \(J\.saison === "graffiti"\) return jzbGfSchritt\(F, dt\);/);
assert.match(sz, /if \(J\.saison === "graffiti"\) jzbGfMalen\(c, F\);/);
assert.match(html, /jahreszeitVorschau\('graffiti'\)">🎨 Graffiti<\/button>/, "Vorschau-Knopf");
assert.match(app, /\{ id: "graffiti", thema: "darstellung", sym: "🎨", t: "Thema Graffiti"/, "Hilfe-Eintrag");
assert.match(hilfe, /\{ id: "graffiti", sym: "🎨", t: "Gibt es ein Thema mit Graffiti\?"/, "Frage in der Hilfe");
assert.match(app, /graffiti: "Graffiti"/, "Name der Vorschau");
// Nur auf Wunsch: kein Kalender, keine Automatik (Entscheidung Hansi 10.12.2026)
assert.doesNotMatch(app.replace(/\/\/[^\n]*/g, ""), /themaFestZeit[^\n]*graffiti|graffiti[^\n]*themaFestZeit|JZ_AUTO[A-Z_]* = [^\n]*"graffiti"/, "nie automatisch");
const S = sz.slice(sz.indexOf("// ---------- KC-CLUB-GRAFFITI"), sz.indexOf("function jzbGfSchritt"));
assert.ok(S.length > 1000, "Szenen-Block gefunden");
assert.doesNotMatch(S.replace(/\/\/[^\n]*/g, ""), /shadowBlur|api\(|fetch\(|localStorage|createElement/, "sparsam, keine Zusatz-Leinwand, nichts an den Server, nichts gespeichert");
assert.match(S, /c\.fillText\("Stadt Werne"/, "Aufschrift Stadt Werne");
assert.match(S, /c\.fillText\("POLIZEI"/);
// Ablauf in einer Schein-Umgebung durchrechnen (Leinwand-Aufrufe werden geschluckt)
const leinwand = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === "measureText" ? () => ({ width: 40 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
const umgebung = { Math, JZB_RAND: 22, jzbSchwach: false, jzbZ: (a, b) => a + Math.random() * (b - a), jzbW: (l) => l[Math.floor(Math.random() * l.length)],
  jzbEase: (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3), jzbHopp: (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2) };
vm.createContext(umgebung); vm.runInContext(S + "\nthis.gf = { gfNeu, gfSchritt, gfMalen, gfSprayer, gfNameLage, gfLeiterLage, gfPolizeiX, gfWagenX, gfArbeiterA, GF_DAUER, GF_STUECKE };", umgebung);
const { gf } = umgebung;
assert.equal(gf.GF_STUECKE.map((d) => d.typ).join(), "kringel,welle,krone,name");
assert.equal(gf.GF_STUECKE[3].wasch[0] > Math.max(...gf.GF_STUECKE.slice(0, 3).map((d) => d.wasch[1])), true, "der Name wird zuletzt gewaschen");
function lauf(name, w, h, k) {
  const G = gf.gfNeu(name), c = leinwand(), dt = 1 / 20, mom = {}; let ende = false, T = 0, maxP = 0, maxT = 0;
  while (!ende) { T += dt; ende = gf.gfSchritt(G, dt, w, h, k); gf.gfMalen(c, G, w, h, k, T); maxP = Math.max(maxP, G.punkte.length); maxT = Math.max(maxT, G.tropfen.length);
    for (const z of [4, 6, 20, 39, 41, 44, 50, 65, 72, 85, 88, 93, 99]) if (!mom[z] && G.t >= z) mom[z] = {
      sprayer: [0, 1, 2, 3].filter((i) => !gf.gfSprayer(G, i, G.t).weg).length, polizei: gf.gfPolizeiX(G.O, G.t) !== null, wagen: gf.gfWagenX(G.O, G.t) !== null,
      dosen: G.dosen.filter((d) => !d.weg).length, leiter: gf.gfLeiterLage(G, G.t).art, a: gf.gfArbeiterA(G, G.t), b: !!G.b, ton: [...G.ton] }; }
  return { G, mom, maxP, maxT };
}
for (const [name, w, h, k] of [["Klaus", 380, 300, 1], ["", 360, 410, 1], ["Hans-Joachim-Maximilian", 400, 300, 1], ["Jü", 320, 120, .8], ["Ännchen", 900, 420, 1]]) {
  const { G, mom, maxP, maxT } = lauf(name, w, h, k);
  const wort = (String(name).trim() || "Köcheclub");
  assert.equal(G.name.join(""), [...wort].slice(0, 12).join(""), `Name „${name}“ (höchstens 12 Zeichen, sonst „Köcheclub“)`);
  const L = gf.gfNameLage(G); assert.ok(L.x[0] >= G.O.teile[3].x - 1 && L.x[L.x.length - 1] <= G.O.teile[3].x + G.O.teile[3].b + 1, "Name passt auf die Wand");
  assert.ok(G.t >= gf.GF_DAUER && G.t < gf.GF_DAUER + .1, "Lauf endet nach 100 s – dann beginnt alles von vorn");
  assert.equal(mom[4].sprayer, 3, "drei Sprayer kommen"); assert.equal(mom[6].sprayer, 4, "der vierte läuft über die Mauerkrone heran");
  assert.equal(mom[20].sprayer, 4, "vier Sprayer sprühen");
  assert.equal(mom[20].leiter, "steht", "Stehleiter steht");
  assert.ok(!mom[39].polizei && mom[44].polizei, "Polizei kommt erst nach dem Sprühen");
  assert.equal(mom[50].sprayer, 0, "alle Sprayer sind weg");
  assert.equal(mom[50].leiter, "liegt", "die Leiter ist umgekippt");
  assert.ok(mom[44].dosen >= 6, "Dosen fallen auf den Gehweg");
  assert.ok(mom[65].dosen === mom[44].dosen - 1, "ein Polizist hat eine Dose mitgenommen");
  assert.ok(!mom[50].wagen && mom[65].wagen && !mom[65].polizei, "erst Polizei weg, dann der Wagen der Stadt");
  assert.ok(mom[72].a?.lanze, "es wird gewaschen");
  assert.ok(mom[85].a?.daumen, "Daumen hoch vor dem Namen");
  assert.ok(mom[88].a?.lanze && mom[88].a.lanze.x <= G.O.teile[3].x + G.O.teile[3].b + G.O.pad + 1, "der Name wird weggewaschen");
  assert.equal(mom[93].dosen, 0, "alle Dosen eingesammelt");
  assert.equal(G.leiter, "wagen", "die Leiter liegt auf der Pritsche");
  assert.ok(!mom[99].wagen || G.O.w > 800, "der Wagen fährt ab");
  assert.ok(maxP <= 90 && maxT <= 60, `sparsam (Punkte ${maxP}, Tropfen ${maxT})`);
}
// Ton nur als Wunsch an gfTon – in Schritt selbst kein Ton
const { G } = lauf("Klaus", 380, 300, 1);
assert.equal(Object.keys(G.gemacht).filter((x) => /^(klack|horn|flucht)$/.test(x)).sort().join(), "flucht,horn,klack");
assert.match(sz, /function gfTon\(art\) \{ [^\n]*\n  if \(!einst\("ton", true\) \|\| document\.hidden\) return;\n  try \{ if \(inRuheJetzt\(/, "Ton nur bei ⚙️ Ton an und außerhalb der Ruhezeit");
console.log("graffiti: alles grün");
