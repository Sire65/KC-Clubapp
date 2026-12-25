// KC-CLUB-GARTEN-VIRTUELL (Hansi 18.12.2026: „dass dort bei steht (virtuell). Sonst glaubt einer, er bekommt eine echte“ – „Auch bei Geburtstag Blume“).
// Aufruf: node tests/garten-virtuell.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js") + "\n" + lies("teile/hilfetexte.js") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, garten = lies("teile/garten.js"), hilfe = lies("teile/hilfe.js");
for (const t of ["ein virtuelles Samentütchen\" : g.offen + \" virtuelle Samentütchen\"} für deinen Garten in der App. Öffnen?", "🎁 Dein virtuelles Samentütchen",
  "🎂 Dein Geburtstagsgeschenk (virtuell)", "keine echte Blume", "Dein Geburtstagsgeschenk vom Club (virtuell)!", "Alles in deinem Garten ist <b>virtuell</b>",
  "für deinen Garten in der App (virtuell) – "]) assert.ok(garten.includes(t), "Garten: " + t);
for (const t of ["Ein virtuelles Samentütchen\" : g.offen + \" virtuelle Samentütchen\"} wartet", "ein virtuelles Samentütchen für eine ganz seltene Blume in deinem App-Garten!",
  "eine ganz seltene Blume für deinen Garten in der App (virtuell)!", "seltene Blume aussuchen (virtuell)</button>"]) assert.ok(app.includes(t), "App: " + t);
assert.equal((app.match(/Samentütchen und Pflanzen sind <b>virtuell<\/b>/g) || []).length, 2, "Hilfe Mein Garten + Geburtstagsblume");
assert.ok(hilfe.includes("Die Blume ist <b>virtuell</b>"), "Hilfe-Suche Geburtstagsblume");
// keine Ankündigung eines Samentütchens ohne „virtuell“ in Fenstern/Knöpfen
assert.ok(!/["`]🎁 Dein Samentütchen|"ein Samentütchen" : g\.offen \+ " Samentütchen"\}\. Öffnen/.test(garten), "alte Texte weg");
console.log("garten-virtuell: ok");
