// KC-CLUB-SPRUCH-OHNE-WDH (4.3.0, Wunsch Hansi 03.12.2026 „noch weitere aufmunternde und motivierende Sprüche für die Fee und weitere typische für die
// Glückskekse, damit man keine Wiederholungen bekommt“). Aufruf: node tests/spruch-ohne-wdh.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
const liste = (name) => new Function(app.slice(app.indexOf(`const ${name} = [`), app.indexOf("\n];", app.indexOf(`const ${name} = [`)) + 3) + `;return ${name};`)();
const fee = liste("FEE_SPRUECHE"), keks = liste("KEKS_SPRUECHE");
for (const [n, l] of [["Fee", fee], ["Glückskeks", keks]]) {
  assert.ok(l.length >= 100, `${n}: mindestens 100 Sprüche (${l.length})`);
  assert.equal(new Set(l).size, l.length, `${n}: keine doppelten Sprüche`);
  assert.ok(l.every((s) => typeof s === "string" && s.length > 10 && !/[<>]/.test(s)), `${n}: nur Text, kein HTML`);
}
// die ersten 40 bleiben an ihrer Stelle (die Wege speichern nur die Nummer „feeBlatt:<nr>“, auf Geräten steht die Keks-Nummer)
assert.equal(fee[0], "Heute ist ein guter Tag, um etwas Leckeres zu zaubern. ✨"); assert.equal(fee[39], "Danke, dass du immer wieder vorbeischaust. Das macht den Club lebendig. 💗");
assert.equal(keks[0], "Ein gutes Essen ist der Anfang einer wunderbaren Freundschaft."); assert.equal(keks[39], "Du hast mehr Glück, als in diesen Keks passt.");
// ohne Wiederholung: 100 Züge = 100 verschiedene Sprüche, danach geht es von vorn los
const quelle = app.slice(app.indexOf("function spruchOhneWdh("), app.indexOf("function keksSpruch()"));
const speicher = {}; globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => { speicher[k] = String(v); } };
const zieh = new Function(quelle + ";return spruchOhneWdh;")();
for (const l of [fee, keks]) {
  const k = "t" + l.length + Math.random(), z = Array.from({ length: l.length }, () => zieh(l, k));
  assert.equal(new Set(z).size, l.length, "jeder Spruch genau einmal, bevor einer wiederkommt");
  const n = zieh(l, k); assert.ok(n >= 0 && n < l.length && JSON.parse(speicher[k]).length === 1, "danach von vorn");
}
speicher.kaputt = "{}"; assert.ok(zieh(fee, "kaputt") >= 0, "kaputter Speicher stört nicht");
assert.ok(/function keksSpruch\(\) \{ return KEKS_SPRUECHE\[spruchOhneWdh\(KEKS_SPRUECHE, KEKS_KEY\)\]; \}/.test(app), "Glückskeks nutzt es");
assert.ok(/const nr = spruchOhneWdh\(FEE_SPRUECHE, "kc_club_fee_gehabt"\), s = FEE_SPRUECHE\[nr\];/.test(app), "Fee nutzt es");
console.log("spruch-ohne-wdh: ok");
