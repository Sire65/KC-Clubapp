// 4.22.0 KC-CLUB-GBV-KARTE (Wunsch Hansi 07.12.2026): beim Geburtstags-Vogel steht dabei, dass eine Geburtstagskarte da ist – mit Knopf, der die Karte öffnet.
// Aufruf: node tests/gbv-karte.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const app = lies("app.js"), server = lies("supabase/functions/kc-club/index.ts"), html = lies("index.html");
const stueck = (anf, ende) => app.slice(app.indexOf(anf), app.indexOf(ende, app.indexOf(anf)));

// App: welche Karte zeigt der Vogel?
let an = true;
const gbvKarte = new Function("meldungAn", "INIT", "ICH", stueck("function gbvKarte(", "function gbvKarteOeffnen(") + "; return gbvKarte;")((id) => (id === "a_karte" ? an : true), null, null);
const klaus = [{ person_id: "P-KLAUS", vorname: "Klaus" }];
const offen = { gkOffen: [{ id: "k1", fuer: "P-KLAUS", fuerName: "Klaus", anlass: "geburtstag" }] };
const r = gbvKarte(klaus, offen, "P-ANNE");
assert.equal(r.id, "k1"); assert.equal(r.meine, false); assert.match(r.text, /Für Klaus gibt es eine Geburtstagskarte/); assert.match(r.knopf, /unterschreiben/);
assert.equal(gbvKarte(klaus, { gkOffen: [] }, "P-ANNE"), null, "schon unterschrieben / keine Karte → nichts (Vogel wie bisher)");
assert.equal(gbvKarte(klaus, { gkOffen: [{ id: "k2", fuer: "P-OTTO", fuerName: "Otto" }] }, "P-ANNE"), null, "Karte für jemand anderen → nicht beim Vogel");
assert.match(gbvKarte(klaus, { gkOffen: [{ id: "k3", fuer: "P-KLAUS", fuerName: "Klaus", anlass: "genesung" }] }, "P-ANNE").text, /gemeinsame Karte/, "anderer Anlass");
an = false; assert.equal(gbvKarte(klaus, offen, "P-ANNE"), null, "Zeile „a_karte“ abgehakt → kein Hinweis"); an = true;
const ich = gbvKarte(klaus, { ...offen, gkMeineKarte: "k9" }, "P-KLAUS");
assert.deepEqual([ich.id, ich.meine], ["k9", true], "Geburtstagskind: die an mich verschickte Karte"); assert.match(ich.text, /Deine Geburtstagskarte/);
assert.equal(gbvKarte(klaus, offen, "P-KLAUS"), null, "Geburtstagskind sieht offene Karten nie (bleibt geheim)");
assert.ok(/gbvFlug\(g\.map\([^\n]*gbvKarte\(g\)\)/.test(app), "gbvPruefen gibt die Karte mit");
assert.ok(/kn\.addEventListener\("click", \(\) => \{ b\.style\.display = "none"; gbvKarteOeffnen\(karte\); \}\)/.test(app), "Knopf öffnet die Karte");
assert.ok(/\.gbv-karte \.knopf \{ pointer-events: auto;/.test(html) && /\.gbv \{[^}]*pointer-events: none/.test(html), "nur der Knopf ist antippbar");

// Server: offene Karten bleiben für das Geburtstagskind geheim, „meine“ nur verschickte
const meine = server.slice(server.indexOf("async function gkMeineGeburtstagskarte("), server.indexOf("async function sammelEmpfaenger("));
assert.ok(/\.eq\("fuer_person_id", ich\.person_id\)\.eq\("status", "gesendet"\)\.eq\("anlass", "geburtstag"\)/.test(meine), "init: nur verschickte Geburtstagskarte an mich");
assert.ok(/const gkMeineKarte = meinGeburtstag \?/.test(server) && /gkOffen: await pGk, gkMeineKarte,/.test(server), "init: nur am eigenen Geburtstag");
assert.ok(/\.eq\("status", "gesendet"\)\.eq\("fuer_person_id", ich\.person_id\)/.test(server), "Liste meine: nur verschickte");
assert.ok(/darfSenden: !meine &&/.test(server), "eigene Karte kann man nicht (noch einmal) verschicken");
assert.ok(/fuer: k\.fuer_person_id, fuerName/.test(server), "gkOffen nennt, für wen");
console.log("gbv-karte: ok");
