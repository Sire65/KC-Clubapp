// 4.24.0 KC-CLUB-GBV-KARTE (Wunsch Hansi 07.12.2026): beim Geburtstags-Vogel steht dabei, dass eine Geburtstagskarte da ist – mit Knopf, der die Karte öffnet.
// Aufruf: node tests/gbv-karte.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const app = lies("app.js"), server = lies("supabase/functions/kc-club/index.ts"), html = seiteText();
const stueck = (anf, ende) => app.slice(app.indexOf(anf), app.indexOf(ende, app.indexOf(anf)));

// App: welche Karte zeigt der Vogel? 4.25.0 KC-CLUB-GBV-NUR-KIND: nur noch die an mich (Geburtstagskind) verschickte
let geschenkDa = false; // 4.64.0 KC-CLUB-GEBURTSTAGSBLUME: ohne Karte bringt der Vogel das Geschenk
const gbvKarte = new Function("INIT", "gebGeschenkDa", stueck("function gbvKarte(", "function gbvKarteOeffnen(") + "; return gbvKarte;")(null, () => geschenkDa);
const ich = gbvKarte({ gkOffen: [{ id: "k1", fuer: "P-KLAUS", fuerName: "Klaus" }], gkMeineKarte: "k9" });
assert.deepEqual([ich.id, ich.meine], ["k9", true], "Geburtstagskind: die an mich verschickte Karte"); assert.match(ich.text, /Deine Geburtstagskarte/);
assert.equal(gbvKarte({ gkOffen: [{ id: "k1", fuer: "P-KLAUS", fuerName: "Klaus" }] }), null, "offene Karten nie beim Vogel (bleiben fürs Geburtstagskind geheim)");
geschenkDa = true; assert.equal(gbvKarte({ gkOffen: [{ id: "k1", fuer: "P-KLAUS", fuerName: "Klaus" }] }).garten, true, "4.64.0: ohne Karte das Geburtstagsgeschenk (nie die offene Karte)");
assert.equal(gbvKarte({ gkMeineKarte: "k9" }).id, "k9", "Karte hat Vorrang");
assert.match(gbvKarte({ gkMeineKarte: "k9" }).text, /Geburtstagskarte vom Club ist da – und 🎁 ein virtuelles Samentütchen für eine ganz seltene Blume in deinem App-Garten!/, "4.65.0: Vogel nennt das Samentütchen (4.88.0: virtuell)");
geschenkDa = false; assert.equal(gbvKarte({ gkMeineKarte: "k9" }).text, "💌 Deine Geburtstagskarte vom Club ist da!", "Samentütchen schon gesät → nur die Karte");

// Wer sieht den Vogel? Nur das Geburtstagskind, 0–5 Tage nach dem Geburtstag
const pruef = stueck("function gbvPruefen(", "// 4.24.0 KC-CLUB-GBV-KARTE");
const flug = (init, ich = { person_id: "P-KLAUS" }) => {
  let aufruf = null; const ls = new Map();
  new Function("INIT", "ICH", "gbvAn", "fxAn", "aktuelleAnsicht", "document", "kopfRolloStand", "heuteIso", "localStorage", "GBV_ABSTAND_MS", "setTimeout", "gbvFlug", "gbvKarte",
    pruef + "; gbvPruefen();")(init, ich, () => true, () => true, "start", { hidden: false }, () => "offen", () => "2026-12-07",
    { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, v) }, 3600000, (f) => f(), (...a) => { aufruf = a; }, () => null);
  return aufruf;
};
const geb = [{ person_id: "P-KLAUS", vorname: "Klaus" }];
assert.equal(flug({ geburtstageHeute: geb, meinGeburtstagTage: null }, { person_id: "P-ANNE" }), null, "andere Mitglieder: kein Vogel");
assert.deepEqual(flug({ geburtstageHeute: geb, meinGeburtstagTage: 0 }), [["dir"], null, 0], "Geburtstagskind am Tag");
assert.deepEqual(flug({ geburtstageHeute: [], meinGeburtstagTage: 5 }), [["dir"], null, 5], "bis 5 Tage danach");
assert.equal(flug({ meinGeburtstagTage: 6 }), null, "danach nicht mehr");
assert.ok(/nachTagen > 0 \? "Alles Gute nachträglich! 🎂"/.test(app), "nachträglich");
assert.ok(/kn\.addEventListener\("click", \(\) => \{ b\.style\.display = "none"; gbvKarteOeffnen\(karte\); \}\)/.test(app), "Knopf öffnet die Karte");
assert.ok(/\.gbv-karte \.knopf \{ pointer-events: auto;/.test(html) && /\.gbv \{[^}]*pointer-events: none/.test(html), "nur der Knopf ist antippbar");

// Server: offene Karten bleiben für das Geburtstagskind geheim, „meine“ nur verschickte
const meine = server.slice(server.indexOf("async function gkMeineGeburtstagskarte("), server.indexOf("async function sammelEmpfaenger("));
assert.ok(/\.eq\("fuer_person_id", ich\.person_id\)\.eq\("status", "gesendet"\)\.eq\("anlass", "geburtstag"\)/.test(meine), "init: nur verschickte Geburtstagskarte an mich");
assert.ok(/const gkMeineKarte = meinGeburtstagTage !== null \?/.test(server) && /gkOffen: await pGk, gkMeineKarte, meinGeburtstagTage,/.test(server), "init: nur rund um den eigenen Geburtstag");
// Server: Tage seit dem Geburtstag
const tn = server.slice(server.indexOf("const GBV_NACH_TAGE"), server.indexOf("async function gkMeineGeburtstagskarte("));
const gbvTageNach = new Function(tn.replace(/: (number \| null|string)/g, "").replace(/\(md, heute\)(?=\s*\{)/, "(md, heute)") + "; return gbvTageNach;")();
assert.equal(gbvTageNach("12-07", "2026-12-07"), 0); assert.equal(gbvTageNach("12-02", "2026-12-07"), 5); assert.equal(gbvTageNach("12-01", "2026-12-07"), null);
assert.equal(gbvTageNach("12-08", "2026-12-07"), null, "vor dem Geburtstag nichts"); assert.equal(gbvTageNach("12-30", "2027-01-03"), 4, "über Silvester");
assert.equal(gbvTageNach("02-29", "2027-02-28"), 0, "29.02. im Nicht-Schaltjahr am 28.02."); assert.equal(gbvTageNach("02-29", "2028-03-02"), 2);
assert.ok(/\.eq\("status", "gesendet"\)\.eq\("fuer_person_id", ich\.person_id\)/.test(server), "Liste meine: nur verschickte");
assert.ok(/darfSenden: !meine &&/.test(server), "eigene Karte kann man nicht (noch einmal) verschicken");
assert.ok(/fuer: k\.fuer_person_id, fuerName/.test(server), "gkOffen nennt, für wen");

// 4.113.0 KC-CLUB-GBV-LIED-EINMAL: Lied am Geburtstag immer, danach höchstens einmal nachträglich
const liedTeil = stueck("function gbvLiedDran(", "async function gbvFlug(");
const geraet = () => { const ls = new Map(); return (heute, tage, pid = "P-KLAUS") => new Function("heuteIso", "ICH", "localStorage", liedTeil + "; return gbvLiedDran;")(
  () => heute, { person_id: pid }, { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, v) })(tage); };
let lied = geraet();
assert.deepEqual([lied("2026-12-17", 0), lied("2026-12-17", 0)], [true, true], "am Geburtstag immer mit Lied");
assert.deepEqual([1, 2, 3, 4, 5].map((t) => lied(`2026-12-${17 + t}`, t)), [false, false, false, false, false], "am Geburtstag gehört → danach ohne Lied");
assert.equal(lied("2026-12-19", 2, "P-ANNE"), true, "gilt je Mitglied"); assert.equal(lied("2027-12-18", 1), true, "nächstes Jahr wieder");
lied = geraet();
assert.deepEqual([lied("2026-12-19", 2), lied("2026-12-19", 2), lied("2026-12-20", 3)], [true, false, false], "erst später geöffnet → einmal nachträglich");
lied = geraet(); assert.deepEqual([lied("2027-01-01", 2), lied("2027-01-02", 3)], [true, false], "über Silvester derselbe Geburtstag");
assert.equal(new Function("heuteIso", "ICH", "localStorage", liedTeil + "; return gbvLiedDran(3);")(() => "2026-12-20", { person_id: "P" }, { getItem() { throw 1; } }), false, "ohne Speicher lieber still");
assert.ok(/if \(einst\("ton", true\) && gbvLiedDran\(nachTagen\)\) hbSpielen\(0\.12, 0\.45\);/.test(app), "Vogel fragt vor dem Lied (Töne aus = nicht als gehört gemerkt)");
assert.ok(/if \(einst\("ton", true\)\) gbvLiedDran\(0\);/.test(app), "Ständchen am Geburtstag zählt als gehört");
console.log("gbv-karte: ok");
