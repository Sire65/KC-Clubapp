// KC-CLUB-GARTEN-ERNTE + KC-CLUB-GARTEN-BUNT (Freigabe Hansi 15.11.2026 „Ja das Konzept soll umgesetzt werden … Auch Blumen damit der Garten bunt wird“)
// Konzept docs/KONZEPT_CLUBGARTEN_KRAEUTERERNTE.md: sechs Kräuter mit festem Rezept, Reifehinweis je Pflanze nur einmal je Gerät, Sammelhinweis bei mehreren,
// Rezept bleibt an der reifen Pflanze, kein Push, keine Abfrage; Blumen lösen keinen Hinweis aus. Aufruf: node tests/garten-ernte.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const gt = fs.readFileSync(new URL("../teile/garten.js", import.meta.url), "utf8");
// garten.js mit kleinen Stellvertretern ausführen (keine Seite, kein Netz)
const speicher = {}, hinweise = [], blaetter = [];
const umgebung = {
  localStorage: { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => { speicher[k] = String(v); }, removeItem: (k) => { delete speicher[k]; } },
  esc: (t) => String(t), heuteIso: () => "2026-11-15", blattAuf: (id, html) => blaetter.push([id, html]), document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} } },
};
const G = new Function(...Object.keys(umgebung), gt + `; return { GT_ARTEN, GT_REZEPTE, GT_REZEPT_ALLE, GT_KRAEUTER_ALLE, GT_REIF_MERK, gtLage, gtSvg, gtReifeHinweis, gtTuetenHinweis, GT_TUETE_MERK, GT, gtClubZeigen, gtClubWahl, gtRezept, gtRezeptAuswahl, gartenReif, set gtHinweis(f) { gtHinweis = f; } };`)(...Object.values(umgebung));
G.gtHinweis = (text, knopf, fn, versuch, gezeigt) => { hinweise.push({ text, knopf, fn }); gezeigt && gezeigt(); };
// 1) Sechs Kräuter, je ein Rezept mit Zutaten und Schritten; Blumen, Sträucher, Bäume ohne Rezept
const kraeuter = G.GT_ARTEN.filter((a) => a.gruppe === "kraeuter").map((a) => a.id);
assert.deepEqual(kraeuter, ["basilikum", "rosmarin", "schnittlauch", "petersilie", "dill", "kresse"]);
for (const k of kraeuter) { const r = G.GT_REZEPTE[k]; assert.ok(r && r.t && r.lust && r.fuer && r.zutaten.length >= 4 && r.schritte.length >= 2, "Rezept " + k); }
assert.deepEqual(Object.keys(G.GT_REZEPTE).sort(), [...kraeuter, "lavendel", "johannisbeere", "apfel", "gluecksklee"].sort(), "Kräuter + essbare Sträucher (KC-CLUB-GARTEN-STRAEUCHER) + Apfelbaum (KC-CLUB-GARTEN-APFELKOMPOTT)");
assert.ok(!G.GT_REZEPTE.hortensie, "Hortensie ist giftig – nie ein Rezept");
for (const k of ["lavendel", "johannisbeere"]) { const r = G.GT_REZEPTE[k]; assert.ok(r.t && r.lust && r.fuer && r.zutaten.length >= 4 && r.schritte.length >= 2, "Rezept " + k); }
assert.ok(G.GT_REZEPT_ALLE.zutaten.length >= 4 && G.GT_REZEPT_ALLE.schritte.length >= 3, "Rezept mit allen Kräutern");
assert.equal(G.GT_REZEPTE.petersilie.t, "Petersilien-Walnuss-Pesto"); assert.equal(G.GT_REZEPTE.kresse.t, "Kresse-Senf-Quark");
assert.deepEqual(["petersilie", "dill", "kresse"].map((k) => G.GT_ARTEN.find((a) => a.id === k).tage), [28, 35, 7], "Wachstumszeiten aus dem Konzept");
assert.equal(G.GT_ARTEN.find((a) => a.id === "schnittlauch").fertig, "ist erntereif und blüht");
// 2) Bunt: acht Blumen, jede mit eigener Blüte; jede Pflanze hat „Dein/Deine“
const blumen = G.GT_ARTEN.filter((a) => a.gruppe === "blumen");
assert.equal(blumen.length, 8); assert.ok(G.GT_ARTEN.every((a) => a.dein === "Dein" || a.dein === "Deine"));
const svgs = blumen.map((a) => G.gtSvg(a.id, 4)); assert.equal(new Set(svgs).size, 8, "jede Blume sieht anders aus");
for (const k of ["petersilie", "dill", "kresse"]) for (const st of [0, 1, 2, 3, 4]) assert.ok(/^<svg[\s\S]*<\/svg>$/.test(G.gtSvg(k, st)) && !/NaN|undefined/.test(G.gtSvg(k, st)), `Zeichnung ${k} Stufe ${st}`);
// 3) Reifehinweis: ein Kraut → „Rezept ansehen“, je Pflanze nur einmal
const T = 864e5, alt = (tage) => new Date(Date.now() - tage * T).toISOString();
const pfl = (id, art, tage) => ({ id, art, gesaet: alt(tage), gegossen: alt(0), geduengt: alt(0), stand: alt(tage), wachs: 0 });
const g1 = { automatik: true, pflanzen: [pfl("a1", "basilikum", 22), pfl("r1", "rose", 30), pfl("k1", "kresse", 2)] };
assert.equal(G.gtReifeHinweis(g1), true); assert.equal(hinweise.length, 1);
assert.equal(hinweise[0].text, "🌿 Dein Basilikum ist erntereif! Lust auf ein frisches Basilikum-Pesto?"); assert.equal(hinweise[0].knopf, "📖 Rezept ansehen");
assert.equal(G.gtReifeHinweis(g1), false, "gleiche Pflanze kein zweites Mal"); assert.equal(hinweise.length, 1);
hinweise[0].fn(); assert.equal(blaetter.at(-1)[0], "gtRezept"); assert.ok(blaetter.at(-1)[1].includes("Basilikum-Pinienkern-Pesto") && blaetter.at(-1)[1].includes("Pinienkerne"));
// 4) Rose blüht, Kresse noch nicht reif → nichts; mehrere reif (z. B. nach Urlaub) → ein Sammelhinweis mit Auswahl
const g2 = { automatik: true, pflanzen: [pfl("s1", "schnittlauch", 40), pfl("d1", "dill", 40), pfl("p1", "petersilie", 40), pfl("r2", "mohn", 40)] };
assert.equal(G.gtReifeHinweis(g2), true); assert.equal(hinweise.length, 2);
assert.equal(hinweise[1].text, "🌿 Dein Schnittlauch, dein Dill und deine Petersilie sind erntereif. Die passenden Rezepte warten auf dich.");
hinweise[1].fn(); assert.ok(["Schnittlauch-Radieschen-Quark", "Dill-Zitronen-Quark", "Petersilien-Walnuss-Pesto", "Grüne Kräutersoße aus deinem Garten"].every((t) => blaetter.at(-1)[1].includes(t)), "Auswahl mit allen Rezepten + Grüne Soße ab 3 Kräutern");
assert.equal(G.gtReifeHinweis(g2), false, "Sammelhinweis nur einmal");
assert.equal(G.gtReifeHinweis({ automatik: true, pflanzen: [pfl("x1", "mohn", 40), pfl("x2", "zitrone", 90)] }), false, "Blumen und Bäume ohne Rezept lösen keinen Hinweis aus");
// 5) Einbau: Knopf an reifer Pflanze, Reife vor Tütchen- und Pflegehinweisen, Start ohne Abfrage, kein Push
assert.ok(/l\.stufe === 4 && GT_REZEPTE\[p\.art\] \? `<button[^`]*gtRezept\('\$\{esc\(p\.art\)\}'\)">📖 Rezept ansehen<\/button>`/.test(gt), "Rezept-Knopf an der reifen Pflanze");
assert.ok(gt.indexOf("if (gtReifeHinweis(g, lagen)) return;") < gt.indexOf("const tuete = gtTuetenHinweis(g);"), "Reife hat Vorrang");
assert.ok(/async function gartenReif\(\) \{ const c = gtAusSpeicher\(\);/.test(gt) && !/api\(/.test(gt.match(/async function gartenReif[^\n]*/)[0]), "gartenReif ohne Abfrage");
assert.ok(!/senden\(|webpush|Notification\(/i.test(gt), "kein Push");
assert.ok(!/Deine \$\{l\.a\.t\}/.test(gt), "kein falsches „Deine Basilikum“ mehr");
// 6) Sträucher: Johannisbeere trägt Beeren → eigener Hinweis; Hortensie nie; Grüne Soße erst ab 3 verschiedenen Kräutern
assert.equal(G.gtReifeHinweis({ automatik: true, pflanzen: [pfl("h1", "hortensie", 40)] }), false, "Hortensie: kein Rezept-Hinweis");
assert.equal(G.gtReifeHinweis({ automatik: true, pflanzen: [pfl("j1", "johannisbeere", 40)] }), true);
assert.equal(hinweise.at(-1).text, "🍒 Deine Johannisbeere trägt Beeren! Lust auf eine Johannisbeer-Quarkspeise?");
hinweise.at(-1).fn(); assert.ok(blaetter.at(-1)[1].includes("Johannisbeer-Quarkspeise") && blaetter.at(-1)[1].includes("echte Zutaten") && !blaetter.at(-1)[1].includes("Wenig geerntet"));
assert.equal(G.gtReifeHinweis({ automatik: true, pflanzen: [pfl("b9", "basilikum", 40), pfl("l9", "lavendel", 40)] }), true);
assert.ok(hinweise.at(-1).text.startsWith("🧺 ") && hinweise.at(-1).text.includes("bereit für die Küche")); hinweise.at(-1).fn();
assert.ok(!blaetter.at(-1)[1].includes("Grüne Kräutersoße"), "1 Kraut → keine Grüne Soße");
G.gtRezept(G.GT_KRAEUTER_ALLE); assert.ok(blaetter.at(-1)[1].includes("Grüne Kräutersoße") && blaetter.at(-1)[1].includes("Schmand"));
// 7) KC-CLUB-GARTEN-TUETE-ERINNERN: neues Tütchen → Hinweis; zu → nach 3 Tagen erinnern, dann höchstens alle 7 Tage; geöffnet → nichts mehr
const gx = { tage: 15, offen: 1, pflanzen: [] }, merk = (x) => { speicher[G.GT_TUETE_MERK] = JSON.stringify(x); };
delete speicher[G.GT_TUETE_MERK];
let h = G.gtTuetenHinweis(gx, "2026-11-28"); assert.ok(h.text.startsWith("🎁 Du bist jetzt 15 Tage dabei") && h.merk.mal === 0, "erstes Mal");
assert.equal(speicher[G.GT_TUETE_MERK], undefined, "gilt erst als gezeigt, wenn er zu sehen war"); merk(h.merk);
assert.equal(G.gtTuetenHinweis(gx, "2026-11-29"), null, "nächster Tag: nichts"); assert.equal(G.gtTuetenHinweis(gx, "2026-11-30"), null);
h = G.gtTuetenHinweis(gx, "2026-12-01"); assert.equal(h.text, "🌱 In deinem Kräutergarten fehlt noch dein Samen – säe ihn aus, dann gibt es später leckere Rezepte für deine Kräuter."); merk(h.merk);
assert.equal(G.gtTuetenHinweis(gx, "2026-12-07"), null, "danach höchstens alle 7 Tage"); h = G.gtTuetenHinweis(gx, "2026-12-08"); assert.ok(h && h.merk.mal === 2); merk(h.merk);
h = G.gtTuetenHinweis({ ...gx, offen: 2, tage: 25 }, "2026-12-09"); assert.ok(h.text.includes("2 virtuelle Samentütchen") && h.merk.mal === 0, "neues Tütchen → gleich melden");
assert.equal(G.gtTuetenHinweis({ ...gx, offen: 0 }, "2026-12-10"), null); assert.equal(speicher[G.GT_TUETE_MERK], undefined, "geöffnet → Merker weg");
// 8) KC-CLUB-GARTEN-CLUBANSICHT: Beete je Gruppe, jede Art einmal mit Anzahl; Auswahl Person / Art / Reif
const pc = (art, tage) => ({ art, gesaet: alt(tage), gegossen: alt(0), stand: alt(tage), wachs: 0 });
G.GT.club = { jetzt: new Date().toISOString(), beete: [
  { name: "Anne", ich: false, automatik: true, pflanzen: [pc("basilikum", 30), pc("rose", 30), pc("dill", 30)] },
  { name: "Klaus", ich: false, automatik: true, pflanzen: [pc("basilikum", 5), pc("johannisbeere", 40), pc("apfel", 10)] },
  { name: "Hansi", ich: true, automatik: true, pflanzen: [pc("basilikum", 18), pc("dill", 1), pc("mohn", 40)] }] };
G.GT.cf = null; G.gtClubZeigen(); let h8 = blaetter.at(-1)[1];
assert.ok(/9 Pflanzen von 3 Gärtnern/.test(h8) && /gerade erntereif: 1 Basilikum, 1 Johannisbeere/.test(h8), "Kopfzeile mit Erntereifem (nur mit Rezept)");
assert.equal((h8.match(/Basilikum ×3/g) || []).length, 1, "jede Art nur einmal mit Anzahl");
assert.ok(h8.indexOf("🌿 Kräuterbeet") < h8.indexOf("🍒 Sträucher") && h8.indexOf("🍎 Obstbäume") < h8.indexOf("🌸 Blumenwiese"), "Beete in fester Reihenfolge");
assert.ok(/Anne ✂️ · Klaus · Hansi \(du\)/.test(h8) && /⭐ auch bei dir/.test(h8), "aufklappbar mit Namen, eigene markiert");
assert.ok(/👤 Garten von …/.test(h8) && /🔎 Wer hat …/.test(h8) && /✂️ Reif &amp;|✂️ Reif & bald reif/.test(h8), "Auswahl");
G.gtClubWahl("person", "Anne"); h8 = blaetter.at(-1)[1];
const teil = h8.slice(h8.indexOf("👤 Garten von Anne")); assert.ok(teil && /Basilikum/.test(teil) && /Rose/.test(teil) && !/Johannisbeere/.test(teil) && /📖 Rezept/.test(teil), "Annes Garten");
G.gtClubWahl("art", "dill"); h8 = blaetter.at(-1)[1]; assert.ok(/Dill ×2/.test(h8) && /<details class="gt-art" open>/.test(h8) && !/Basilikum ×/.test(h8) && /Anne · Hansi \(du\)/.test(h8), "wer hat Dill");
G.gtClubWahl("reif"); h8 = blaetter.at(-1)[1];
assert.ok(/✂️ Erntereif/.test(h8) && /Johannisbeere ×1/.test(h8) && /Johannisbeer-Quarkspeise/.test(h8) && /⏳ Bald reif/.test(h8) && !/Mohn ×/.test(h8), "reif + bald reif, ohne Blumen, mit Rezept");
G.GT.club = { jetzt: new Date().toISOString(), beete: [] }; G.gtClubWahl("beete"); assert.ok(/Noch hat niemand/.test(blaetter.at(-1)[1]));
console.log("garten-ernte: ok");
// 4.135.0 KC-CLUB-GARTEN-APFELKOMPOTT: Apfelbaum trägt Äpfel → Hinweis und Rezept „Apfelkompott mit Vanillemark“; unreif → nichts; Zitrone/Olive weiter ohne Rezept
{ const r = G.GT_REZEPTE.apfel; assert.ok(r.t === "Apfelkompott mit Vanillemark" && r.fuer && r.zutaten.length >= 4 && r.schritte.length >= 3 && r.zutaten.some((z) => /Vanilleschote/.test(z)) && r.schritte.some((z) => /Mark/.test(z)), "Rezept apfel");
  assert.ok(!G.GT_REZEPTE.zitrone && !G.GT_REZEPTE.olive, "andere Bäume ohne Rezept");
  assert.equal(G.gtReifeHinweis({ automatik: true, pflanzen: [pfl("ap0", "apfel", 30)] }), false, "Apfelbaum noch nicht reif (56 Tage)");
  assert.equal(G.gtReifeHinweis({ automatik: true, pflanzen: [pfl("ap1", "apfel", 60)] }), true);
  assert.equal(hinweise.at(-1).text, "🍎 Dein Apfelbaum trägt Äpfel! Lust auf ein Apfelkompott mit echtem Vanillemark?"); assert.equal(hinweise.at(-1).knopf, "📖 Rezept ansehen");
  hinweise.at(-1).fn(); const h = blaetter.at(-1)[1];
  assert.ok(h.includes("Apfelkompott mit Vanillemark") && h.includes("Vanilleschote") && h.includes("echte Zutaten") && !h.includes("Wenig geerntet"), "Rezeptkarte Apfelkompott");
  assert.equal(G.gtReifeHinweis({ automatik: true, pflanzen: [pfl("ap1", "apfel", 60)] }), false, "gleicher Baum kein zweites Mal"); }
