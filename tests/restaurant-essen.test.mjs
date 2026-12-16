// KC-CLUB-RESTAURANT-ESSEN (4.62.0, Wunsch Hansi 16.12.2026: am Tag des Restaurant-Besuchs sieht jedes Mitglied sein gewähltes Essen).
// Aufruf: node tests/restaurant-essen.test.mjs (offline, ohne Browser)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8"), ix = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const code = app.slice(app.indexOf("const RE_ESSEN = {"), app.indexOf("function agVorschau()"));
assert.ok(code.length > 500, "Abschnitt gefunden");

// Nachbau der Umgebung: Datum, Mitglied, Merker, offenes Fenster – nichts geht ins Netz
function welt({ vorname, tag = { j: 2027, m: 1, t: 16 }, ansicht = "start", fensterOffen = false, merker = {} }) {
  const gezeigt = [], spuren = [], spaeter = [];
  const u = {
    ICH: vorname === null ? null : { vorname }, esc: (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    dlgOeffnen: (html) => { gezeigt.push(html); return { remove() {}, querySelector: () => ({}) }; },
    spur: (x) => spuren.push(x), akJetzt: () => 0, akBerlin: () => tag, FENSTER_OFFEN: ".x", aktuelleAnsicht: ansicht,
    document: { querySelector: () => (fensterOffen ? {} : null) }, setTimeout: (f, ms) => spaeter.push(ms),
    localStorage: { getItem: (k) => merker[k] ?? null, setItem: (k, v) => { merker[k] = v; } },
  };
  const f = new Function(...Object.keys(u), code + "; return { RE_ESSEN, RESS, ressWahl, ressZeigen, restaurantEssenPruefen };")(...Object.values(u));
  return { ...f, gezeigt, spuren, spaeter, merker };
}

// 1. Daten: 16 Mitglieder, je drei Gänge, jedes Kürzel gibt es als Gericht, jedes Gericht wird gebraucht
{
  const { RE_ESSEN } = welt({ vorname: "Hansi" });
  assert.deepEqual([RE_ESSEN.j, RE_ESSEN.m, RE_ESSEN.t, RE_ESSEN.ort], [2027, 1, 16, "Panhoffs Tenne"]);
  const namen = Object.keys(RE_ESSEN.wahl), benutzt = new Set();
  assert.equal(namen.length, 16);
  for (const n of namen) {
    assert.equal(n, n.toLowerCase()); assert.equal(RE_ESSEN.wahl[n].length, 3, n); assert.ok(RE_ESSEN.wahl[n].some(Boolean), n);
    for (const k of RE_ESSEN.wahl[n]) if (k) { assert.ok(Object.hasOwn(RE_ESSEN.gericht, k), n + ": " + k); benutzt.add(k); }
  }
  assert.deepEqual(Object.keys(RE_ESSEN.gericht).filter((k) => !benutzt.has(k)), [], "kein Gericht ohne Besteller");
  for (const [k, g] of Object.entries(RE_ESSEN.gericht)) assert.ok(g.length === 2 && g[0], k);
  assert.deepEqual(RE_ESSEN.wahl.hansi, ["bruehe", "roulade", "kirschen"]);
  // Bezeichnungen wörtlich wie auf der Speisekarte des Restaurants (Oktober 2026)
  assert.deepEqual(Object.values(RE_ESSEN.gericht).map((g) => g[0]).sort(), ["Amarenabecher", "Berner Lendchen-Pfanne", "Double Cheeseburger", "Heiß auf Eis mit heißen Kirschen", "Irisches Ochsenbäckchen",
    "Kutter-Pfännchen", "Madagaskar-Pfännchen", "Münsterländer Herrencreme", "Münsterländer Kartoffelsuppe vegetarisch", "Rinderkraftbrühe", "Rinderroulade", "Rumpsteak mit Champignonrahmsauce", "Rumpsteak mit Champignonrahmsauce", "Schweinefiletgeschnetzeltes", "Toffeebecher"].sort());
  // Stückzahlen wie auf der handgeschriebenen Liste
  const zahl = (gang, k) => namen.filter((n) => RE_ESSEN.wahl[n][gang] === k).length;
  assert.deepEqual([zahl(0, "bruehe"), zahl(0, "kartoffel")], [3, 1]);
  assert.deepEqual([zahl(1, "berner"), zahl(1, "kutter"), zahl(1, "baeckchen"), zahl(1, "madagaskar"), zahl(1, "burger"), zahl(1, "roulade"), zahl(1, "rumpBrat"), zahl(1, "rumpKrok"), zahl(1, "geschnetzeltes")], [5, 2, 2, 2, 1, 1, 1, 1, 1]);
  assert.deepEqual([RE_ESSEN.wahl.steven, RE_ESSEN.wahl.leon], [["", "geschnetzeltes", "toffee"], ["", "rumpKrok", ""]]);
  assert.equal(namen.filter((n) => !RE_ESSEN.wahl[n][1]).length, 0, "jeder hat einen Hauptgang");
  assert.deepEqual([zahl(2, "toffee"), zahl(2, "herrencreme"), zahl(2, "kirschen"), zahl(2, "amarena")], [2, 3, 1, 1]);
  assert.ok(fs.existsSync(new URL("../" + RE_ESSEN.logo, import.meta.url)), "Logo liegt im Programm");
}
// 2. Nur am 16.01.2027, nur wer in der Liste steht; Schreibweise des Vornamens egal
{
  const { ressWahl } = welt({ vorname: "x" }), tag = { j: 2027, m: 1, t: 16 };
  assert.ok(ressWahl("Hansi", tag) && ressWahl(" hansi ", tag) && ressWahl("Willfried", tag) && ressWahl("Christina", tag));
  for (const falsch of [{ j: 2027, m: 1, t: 15 }, { j: 2027, m: 1, t: 17 }, { j: 2026, m: 1, t: 16 }, { j: 2027, m: 12, t: 16 }, null]) assert.equal(ressWahl("Hansi", falsch), null);
  for (const fremd of ["Peter", "Fridbert", "", null, undefined, "toString", "constructor"]) assert.equal(ressWahl(fremd, tag), null, String(fremd));
}
// 3. Fenster: persönliche Anrede, Restaurant, nur gewählte Gänge, Wunsch – einmal je Gerät
{
  const w = welt({ vorname: "Hansi" }); w.restaurantEssenPruefen();
  assert.equal(w.gezeigt.length, 1);
  const h = w.gezeigt[0];
  assert.ok(h.indexOf('<img class="ress-logo" src="bilder/panhoffs-tenne-logo.webp" alt="Panhoffs Tenne"') < h.indexOf('<h3 class="ress-kopf">Deine Speisekarte für heute Abend</h3>') && h.indexOf("ress-kopf") < h.indexOf("ress-wahl"), "Logo, Überschrift, dann das Essen");
  assert.ok(h.includes("Hallo Hansi, heute gehen wir ins Restaurant <b>Panhoffs Tenne</b>. Du hast gewählt:"));
  assert.ok(h.includes('<span class="ress-art">Vorspeise</span><b class="ress-name">Rinderkraftbrühe</b><span class="ress-zutat">Mit Eierstich, Markklößchen und feinen Gemüsestreifen</span>'));
  assert.ok(h.includes('<span class="ress-art">Hauptgang</span><b class="ress-name">Rinderroulade</b><span class="ress-zutat">250 g Rohgewicht, mit Rotkohl und Klößen</span>'));
  assert.ok(h.includes('<span class="ress-art">Nachtisch</span><b class="ress-name">Heiß auf Eis mit heißen Kirschen</b></div>'), "ohne Beschreibung keine leere Zeile");
  assert.ok(h.includes("Wir wünschen dir einen guten Appetit und einen angenehmen Abend."));
  assert.deepEqual(w.spuren, ["restaurant_essen"]);
  assert.equal(w.merker.kc_club_restaurant_essen, "2027-1-16");
  w.restaurantEssenPruefen(); assert.equal(w.gezeigt.length, 1, "kein zweites Mal");
  const d = welt({ vorname: "Dieter" }); d.restaurantEssenPruefen();
  assert.ok(d.gezeigt[0].includes('<b class="ress-name">Double Cheeseburger</b>') && !d.gezeigt[0].includes("Vorspeise") && !d.gezeigt[0].includes("Nachtisch"), "leere Gänge fehlen");
}
// 4. Kein Fenster: falscher Tag, nicht in der Liste, nicht angemeldet
for (const fall of [{ vorname: "Hansi", tag: { j: 2027, m: 1, t: 15 } }, { vorname: "Peter" }, { vorname: null }, { vorname: "" }]) {
  const w = welt(fall); w.restaurantEssenPruefen();
  assert.equal(w.gezeigt.length, 0); assert.equal(w.spaeter.length, 0); assert.deepEqual(w.merker, {});
}
// 5. Wartet, bis die Startseite frei ist (Chat/Fenster offen) – Merker erst beim Zeigen
for (const fall of [{ vorname: "Anne", ansicht: "nachrichten" }, { vorname: "Anne", fensterOffen: true }]) {
  const w = welt(fall); w.restaurantEssenPruefen();
  assert.equal(w.gezeigt.length, 0); assert.deepEqual(w.spaeter, [3000]); assert.equal(w.RESS.offen, true); assert.deepEqual(w.merker, {});
}
// 6. Eingehängt: beim Start, bei Rückkehr zur Startseite, Stil, „Was kann die App?“
assert.ok(/setTimeout\(restaurantEssenPruefen, 7800\)/.test(app) && app.includes("if (RESS.offen) { RESS.versuche = 0; setTimeout(restaurantEssenPruefen, 1700); }"));
assert.ok(/\.ress-logo \{[^}]*background: #fff/.test(ix) && /\.ress-wahl \{[^}]*background: #fbf6ec; color: #2b2622/.test(ix), "Logo und Karte bleiben auch im dunklen Thema hell");
assert.ok(/\{ id: "restaurant_essen", thema: "termine", sym: "🍽️"[^\n]*seit: "4\.62\.0" \}/.test(app));
assert.ok(!/api\(|fetch\(/.test(code), "kein Server, kein Netz");
console.log("restaurant-essen: ok");
