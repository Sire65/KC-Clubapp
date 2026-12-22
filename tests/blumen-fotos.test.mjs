// 4.69.0 KC-CLUB-BLUMEN-FOTOS (Wunsch Hansi 16.12.2026): echte Fotos der seltenen Geburtstagsblumen fest in der App – Album nur für den Admin,
// „📷 Echtes Foto“ an der eigenen Geburtstagsblume; Fotograf und Lizenz immer dabei. Aufruf: node tests/blumen-fotos.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync("app.js", "utf8"), gt = fs.readFileSync("teile/garten.js", "utf8");
const umgebung = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, esc: (t) => String(t), heuteIso: () => "2026-12-17", blattAuf: (id, html) => (blatt = [id, html]),
  document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, documentElement: { classList: { contains: () => false } } }, $: () => ({ querySelector: () => null }) };
let blatt = null;
const G = new Function(...Object.keys(umgebung), gt + "; return { GT_ARTEN, GT_FOTOS, gtFotoDa, gtEchtesFoto, gtFotoAlbum, gtFotoNennung, GT, gtClubWahl };")(...Object.values(umgebung));
// 1) Nur Geburtstagsblumen, jedes Foto liegt in lib/blumen, mit Fotograf, Lizenz und Dateiseite; nicht zu groß
const geb = G.GT_ARTEN.filter((a) => a.gruppe === "geburtstag").map((a) => a.id);
assert.ok(Object.keys(G.GT_FOTOS).length >= 1);
for (const [art, f] of Object.entries(G.GT_FOTOS)) {
  assert.ok(geb.includes(art), art + " ist eine Geburtstagsblume");
  assert.ok(f.datei && f.von && /^(CC BY(-SA)? \d\.\d|CC0)$/.test(f.lizenz), art + ": Datei, Fotograf, freie Lizenz");
  const pfad = `lib/blumen/${art}.jpg`; assert.ok(fs.existsSync(pfad), pfad); assert.ok(fs.statSync(pfad).size < 250 * 1024, pfad + " klein genug");
}
// 2) Nennung unter jedem Foto (Lizenzpflicht), Link zur Commons-Dateiseite
const n = G.gtFotoNennung("edelweiss");
assert.ok(n.includes("Friedrich Böhringer") && n.includes("CC BY-SA 2.5") && n.includes("https://commons.wikimedia.org/wiki/File:") && /rel="noopener noreferrer"/.test(n));
G.gtEchtesFoto("edelweiss"); assert.equal(blatt[0], "gtFoto"); assert.ok(blatt[1].includes('src="lib/blumen/edelweiss.jpg"') && blatt[1].includes("Friedrich Böhringer"));
G.gtFotoAlbum(); assert.equal(blatt[0], "gtFotoAlbum"); assert.equal((blatt[1].match(/gtEchtesFoto\('/g) || []).length, Object.keys(G.GT_FOTOS).length, "Album zeigt alle Fotos");
assert.equal(G.gtFotoDa("rose"), false, "normale Pflanzen ohne Foto");
// 3) Album-Kachel nur für den Admin, keine Abfrage, nicht im gemeinsamen Fotoalbum
assert.ok(/\$\{ICH\?\.admin \? `<button class="fa-album" onclick="teilLaden\('garten'\)\.then\(\(\) => gtFotoAlbum\(\), meldeFehler\)">/.test(app), "Kachel nur für Admin");
assert.ok(!/api\(/.test(gt.slice(gt.indexOf("const GT_FOTOS"), gt.indexOf("// Kleiner Film beim Säen"))), "keine Abfrage");
// 4) Knopf an der eigenen Geburtstagsblume: Eselsohr und Garten
assert.ok(/gtFotoDa\(p\.art\) \? `<button type="button" class="knopf klein haupt" onclick="gtEchtesFoto\('\$\{esc\(p\.art\)\}'\)">📷 Echtes Foto<\/button>`/.test(gt), "Eselsohr");
assert.ok(/l\.a\.gruppe === "geburtstag" && gtFotoDa\(p\.art\) \?/.test(gt), "Garten");
// 5) 4.113.0 KC-CLUB-GARTEN-FOTO-ALLE: im Club-Garten an den Geburtstagsblumen und Ablegern aller, nicht an normalen Pflanzen
const pf = (art, mehr = {}) => ({ art, gesaet: "2026-10-01T10:00:00Z", gegossen: "2026-12-21T10:00:00Z", stand: "2026-12-21T10:00:00Z", wachs: 10, ...mehr });
G.GT.club = { jetzt: "2026-12-22T10:00:00Z", beete: [{ name: "Anne", ich: false, automatik: true, pflanzen: [pf("edelweiss", { geb: "2026-11-01" }), pf("rose")] },
  { name: "Uwe", ich: false, automatik: true, pflanzen: [pf("lotus", { ableger: { name: "Anne", jahr: "2026" } })] }] };
const fotos = (modus, wert) => { G.gtClubWahl(modus, wert); return (blatt[1].match(/gtEchtesFoto\('[a-z]+'\)/g) || []).map((x) => x.slice(14, -2)); };
assert.deepEqual(fotos("beete").sort(), ["edelweiss", "lotus"].sort(), "Beete: nur Geburtstagsblumen");
assert.deepEqual(fotos("person", "Anne"), ["edelweiss"], "Garten von Anne"); assert.deepEqual(fotos("person", "Uwe"), ["lotus"], "Ableger");
assert.deepEqual(fotos("art", "edelweiss"), ["edelweiss"], "Wer hat …"); assert.deepEqual(fotos("art", "rose"), [], "Rose ohne Foto");
console.log("blumen-fotos: ok");
