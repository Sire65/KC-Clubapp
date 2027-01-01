// 4.236.0 KC-CLUB-OSTERKARTEN (Hansi 1.1.2027: „Osterkarten einbauen in Club App unter Karten mit Osterwand wie bei Weihnachten und Neujahr“): Karten, Texte,
// Grußzeit, Osterwand, Trennung von der Weihnachtspost desselben Jahres, Foto-Karten überleben das Aufräumen. Aufruf: node tests/osterkarten.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), server = lies("supabase/functions/kc-club/index.ts");

// Karten: vorhanden, nicht zu groß, freie Fläche im Bild
const karten = [...app.matchAll(/\{ id: "([a-z]+)", [^\n]*anlass: "ostern", lage: \{ form: \[(\d), (\d)\], feld: \[([\d, ]+)\], hell: true \} \}/g)];
const ids = karten.map((m) => m[1]);
assert.deepEqual(ids, ["osterhase", "osternest", "osterblumen", "ostereier", "osterblau", "osterrosa"]);
for (const m of karten) { const [x0, y0, x1, y1] = m[4].split(",").map(Number); assert.ok(x0 < x1 && y0 < y1 && x1 <= 100 && y1 <= 100, m[1]);
  for (const o of ["", "klein/"]) { const g = fs.statSync(new URL(`../weihnachtskarten/${o}${m[1]}.webp`, import.meta.url)).size; assert.ok(g > 3000 && g < (o ? 30000 : 250000), o + m[1]); } }

// App-Rechenkern mit fester Uhr
const oster = app.match(/function osterSonntag\(jahr\) \{[\s\S]*?\n\}/)[0], plus = app.match(/const tagPlus = [^\n]*/)[0];
const kern = app.slice(app.indexOf("const WG_TITEL = ["), app.indexOf("const wgVorlage = (id)")).replace("let WG = null;", "");
const waende = app.slice(app.indexOf("const WG_WAENDE = {"), app.indexOf("async function wgWandZeigen(wand)"));
const welt = (tag, WG = null) => new Function("akBerlin", "akJetzt", "WG", `${oster}\n${plus}\n${kern}\n${waende}\nreturn { osterSonntag, tagPlus, wgAnlaesse, wgOffen, wgPostName, wgWannFehler, wgSpruchListe, wgTitelListe, wgKarteAnlass, wgWand, wgNaechster, WG_SPRUECHE_OSTERN, WG_SPRUECHE_OSTERN_WIR };`)(
  (d) => ({ j: d.getUTCFullYear(), m: d.getUTCMonth() + 1, t: d.getUTCDate() }), () => new Date(tag + "T10:00:00Z"), WG);

// Server-Rechenkern
const roh = server.slice(server.indexOf("function wgSaison("), server.indexOf("// KC-CLUB-WEIHNACHTSGRUSS-GEPLANT (Hansi"));
const ts = roh.replace("): number | null {", ") {").replace("(q: any, z: { ostern: boolean; saison: number })", "(q, z)").replace("(vorlage: string, vn: string)", "(vorlage, vn)").replace("(vorlage: unknown)", "(vorlage)").replace("(vorlage: string)", "(vorlage)");
const srv = new Function("berlinTag", `${ts}; return { wgZeit, wgZeitZuletzt, wgOsterAbstand, wgNurZeit, WG_OSTERN, wgPushTitel, wgFoto, wgKarte };`)((d) => d);

// App und Server: an jedem Tag dreier Jahre dieselbe Grußzeit; Osterdatum stimmt über Jahrzehnte
for (let j = 2026; j <= 2060; j++) { const o = welt("2027-01-01").osterSonntag(j); assert.equal(srv.wgOsterAbstand(o), 0, "Ostersonntag " + o); }
const tagPlus = welt("2027-01-01").tagPlus;
for (let t = "2027-01-01"; t < "2030-01-01"; t = tagPlus(t, 1)) { const offen = welt(t).wgAnlaesse().filter((a) => a.offen).map((a) => a.id), z = srv.wgZeit(t);
  assert.equal(offen.includes("ostern"), !!z?.ostern, "Ostern " + t); assert.equal(offen.length > 0, !!z, "Grußzeit " + t); }
assert.deepEqual([srv.wgZeit("2027-03-13"), srv.wgZeit("2027-03-14"), srv.wgZeit("2027-03-29"), srv.wgZeit("2027-03-30")], [null, { ostern: true, saison: 2027 }, { ostern: true, saison: 2027 }, null]);
assert.deepEqual(srv.wgZeitZuletzt("2027-02-01"), { ostern: false, saison: 2026 }); assert.deepEqual(srv.wgZeitZuletzt("2027-08-01"), { ostern: true, saison: 2027 }); assert.deepEqual(srv.wgZeitZuletzt("2027-12-20"), { ostern: false, saison: 2027 });

// Oster- und Weihnachtskarten desselben Jahres bleiben getrennt; jede Abfrage nach Saison geht über wgNurZeit
const abfrage = (z) => { const l = []; const q = { eq: (...x) => (l.push(["eq", ...x]), q), in: (...x) => (l.push(["in", ...x]), q), not: (...x) => (l.push(["not", ...x]), q) }; srv.wgNurZeit(q, z); return l; };
assert.deepEqual(abfrage({ ostern: true, saison: 2027 }), [["eq", "saison", 2027], ["in", "vorlage", [...srv.WG_OSTERN]]]);
assert.deepEqual(abfrage({ ostern: false, saison: 2027 }), [["eq", "saison", 2027], ["not", "vorlage", "in", `(${[...srv.WG_OSTERN].join(",")})`]]);
assert.equal((server.match(/wgNurZeit\(db\.from\("kc_club_weihnachtsgruss"\)/g) || []).length, 4, "Start-Paket, Erhalten, Gesendet, Wand");
assert.deepEqual([...srv.WG_OSTERN].sort(), [...ids, "fotoostern"].sort(), "Server kennt dieselben Osterkarten wie die App");
assert.equal(srv.wgPushTitel("osternest", "Test"), "🐣 Ostergruß von Test"); assert.ok(srv.wgFoto("fotoostern") && srv.wgKarte("fotoostern") === "foto");
assert.ok(/p\.anlass === "ostern" \? "fotoostern"/.test(server) && /if \(WG_OSTERN\.has\(vorlage\) !== zeit\.ostern\) throw new Fehler/.test(server), "Karte muss zur Grußzeit passen");

// Aufräumen: Oster-Fotokarten bleiben bis zwei Wochen nach Ostermontag, sonst wird wie bisher ab 15.01. gelöscht
{ const f = server.slice(server.indexOf("async function wgFotosAufraeumen()"), server.indexOf("async function wgFuerInit("));
  const gefragt = (tag) => { let n = 0; const q = { select: () => q, eq: () => q, limit: async () => { n++; return { data: [] }; } };
    return new Function("berlinTag", "wgOsterAbstand", "db", "dateienEntfernen", f.replaceAll("(x: any)", "(x)") + "return wgFotosAufraeumen();")(() => tag, () => srv.wgOsterAbstand(tag), { from: () => q }, () => {}).then(() => n); };
  for (const [tag, n] of [["2027-01-14", 0], ["2027-01-20", 1], ["2027-03-13", 1], ["2027-03-14", 0], ["2027-04-12", 0], ["2027-04-13", 1], ["2027-12-05", 0]]) assert.equal(await gefragt(tag), n, "Aufräumen " + tag); }

// Texte: Ostern hat eigene Überschriften und Sprüche, Einzahl und Mehrzahl passen zusammen, nichts Weihnachtliches
{ const w = welt("2027-03-20", { anlass: "ostern" }), ich = w.WG_SPRUECHE_OSTERN, wir = w.WG_SPRUECHE_OSTERN_WIR;
  assert.equal(w.wgSpruchListe(), ich); const mehr = welt("2027-03-20", { anlass: "ostern", plural: true }); assert.equal(mehr.wgSpruchListe(), mehr.WG_SPRUECHE_OSTERN_WIR); assert.equal(w.wgTitelListe()[0], "Frohe Ostern!");
  for (const g of ["herzlich", "lustig", "kurz"]) { assert.equal(ich[g].length, 6); assert.equal(wir[g].length, 6);
    for (const t of wir[g]) assert.ok(/\b(wir|uns|unser\w*)\b/i.test(t) && /\b(euch|eure?\w*)\b/i.test(t) && !/\b(ich|mich|mir|mein\w*|du|dich|dir|dein\w*)\b/i.test(t), t);
    for (const t of [...ich[g], ...wir[g]]) assert.ok(!/weihnacht|neujahr|neues jahr/i.test(t) && t.length <= 400, t); }
  assert.equal(w.wgPostName(), "Osterpost"); assert.match(w.wgWannFehler(new Date("2027-03-30T09:00:00Z")), /Ostergrüße gehen nur bis zum 29\.03\./); assert.equal(w.wgWannFehler(new Date("2027-03-28T09:00:00Z")), ""); }

// Osterwand: zu Ostern von selbst, ohne Knopf zu einer anderen Wand; im Winter bleibt alles wie es war
assert.equal(welt("2027-03-20").wgWand().name, "Osterwand"); assert.equal(welt("2027-03-20").wgWand().andere, undefined); assert.equal(welt("2026-12-20").wgWand().name, "Weihnachtswand"); assert.equal(welt("2027-01-01").wgWand().name, "Silvesterwand");
assert.equal(welt("2027-02-01").wgNaechster().id, "ostern", "abgehängt: nächster Anlass"); assert.equal(welt("2027-04-10").wgNaechster().id, "weihnachten", "Pfingsten hat noch keine Karten");
assert.deepEqual([{ ostern: true }, { neujahr: true }, {}].map((g) => welt("2027-03-20").wgKarteAnlass(g).post), ["Osterpost", "Neujahrspost", "Weihnachtspost"]);
console.log("osterkarten: ok");
