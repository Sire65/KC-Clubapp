// 3.70.0 KC-CLUB-ADVENT-OHNE-FARBE (Hansi 30.11.2026: „Bei Kugeln, Süß und Weihnachtskugel keine Farbe angeben. Nur: Du hast eine kleine Weihnachtskugel
// oder eine kleine Schokokugel usw. Weil das Einpackpapier verschiedene Farben hat.“). Aufruf: node tests/advent-ohne-farbe.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8"), srv = readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const preise = app.slice(app.indexOf("Object.assign(AK_PREISE, {"), app.indexOf("});", app.indexOf("Object.assign(AK_PREISE, {")));
const server = srv.slice(srv.indexOf("const ADVENT_PREISE"), srv.indexOf("};", srv.indexOf("const ADVENT_PREISE")));
const FARBE = /blau|grün|gruen\)|gold|rot\b|silber/i;
for (const z of preise.split("\n").filter((x) => /name: /.test(x))) {
  const name = (z.match(/name: "([^"]+)"/) || [])[1], t = (z.match(/ t: "([^"]+)"/) || [])[1];
  assert.ok(!FARBE.test(name) && !FARBE.test(t), "ohne Farbe: " + name + " / " + t);
}
assert.ok(!FARBE.test(server.replace(/Baumanhänger/, "")), "Server-Namen ohne Farbe");
for (const t of ["Du hast eine kleine Schokokugel!", "Du hast eine kleine Weihnachtskugel!", "Du hast eine kleine Praline!", "Du hast ein kleines Küsschen!", "Du hast einen kleinen Schoko-Baumanhänger!"])
  assert.ok(preise.includes(`t: "${t}"`), "Überschrift: " + t);
for (const [tag, name] of [[4, "Schokokugel"], [8, "Weihnachtskugel"], [10, "Schokokugel"], [14, "Praline"]]) assert.ok(server.includes(`${tag}: "${name}"`), "Server: " + name);
console.log("advent-ohne-farbe: ok");
