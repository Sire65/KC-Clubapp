// KC-CLUB-ORT (4.180.0, Wunsch Hansi 26.12.2026): Hinweise am Ort. Rechenregeln (Server = App), gleichzeitige Tipps, Protokoll, Datenschutz. Offline.
// Aufruf: node tests/ort.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { ORT, ortNah, ortSchluessel, ortPunkteSetzen, ortAnwesendMischen, ortPosOk } from "../supabase/functions/kc-club/ort.js";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), srv = lies("supabase/functions/kc-club/index.ts");
const schnitt = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return t.slice(i, j); };

// --- Entfernung (erfundene Punkte): 0,001° Breite ≈ 111 m
const punkt = { lat: 52, lon: 7 }, weg = (m, genau = 10) => ({ lat: 52 + m / 111195, lon: 7, genau });
assert.equal(ortNah(weg(0), punkt), "ja"); assert.equal(ortNah(weg(155), punkt), "ja", "Ungenauigkeit zählt zugunsten"); assert.equal(ortNah(weg(170), punkt), "nein");
assert.equal(ortNah(weg(240, 250), punkt), "ja"); assert.equal(ortNah(weg(260, 250), punkt), "nein", "höchstens 100 m Zugabe");
assert.equal(ortNah(weg(0, 301), punkt), "ungenau"); assert.equal(ortNah({ lat: 52, lon: 7 }, punkt), "ungenau", "ohne Genauigkeit nicht vertrauen");
assert.equal(ortNah(weg(0), null), null); assert.equal(ortNah({}, punkt), null);
for (const x of [null, {}, { lat: null, lon: null }, { lat: "52", lon: 7 }, { lat: 0, lon: 0 }, { lat: 91, lon: 7 }, { lat: NaN, lon: 7 }]) assert.ok(!ortPosOk(x), JSON.stringify(x));
// App rechnet gleich
const C = new Function(schnitt(app, "const ORT_TAKT_MS", "const ORTL") + schnitt(app, "function ortMeterC", "function ortDienstDran") + "return { ortNahC, ortWegC };")();
for (let m = 0; m < 500; m += 7) for (const g of [0, 20, 99, 101, 300, 301]) assert.equal(C.ortNahC(weg(m, g), { ...punkt, radius: ORT.radiusM }), ortNah(weg(m, g), punkt) === "ja", `${m} m ±${g}`);
assert.ok(!C.ortWegC(weg(255, 10), { ...punkt, radius: 150 }) && C.ortWegC(weg(270, 10), { ...punkt, radius: 150 }), "„weg“ erst mit Abstand – kein Flackern am Rand");

// --- Treffpunkt merken
assert.equal(ortSchluessel({ id: "T", ort: " Musterweg 1,  Werne ", gastgeber_person_id: "A" }), "o:musterweg 1 werne");
assert.equal(ortSchluessel({ id: "T", ort: "", gastgeber_person_id: "A" }), "p:A"); assert.equal(ortSchluessel({ id: "T" }), "t:T");
let p = {}; for (let i = 0; i < 35; i++) p = ortPunkteSetzen(p, "k" + i, { ...punkt, am: `2026-01-01T00:00:${String(i).padStart(2, "0")}Z` });
assert.equal(Object.keys(p).length, 30); assert.ok(!p.k0 && p.k34); assert.ok(!ortPunkteSetzen(p, "k34", null).k34, "vergessen");

// --- Protokoll-Formular offen, während jemand eincheckt
assert.deepEqual(ortAnwesendMischen(["A"], ["A", "B"], ["A", "B", "C"]), ["A", "C"], "B abgewählt, C neu dazu");
assert.deepEqual(ortAnwesendMischen(["A"], undefined, ["A", "C"]), ["A"], "alte App wie bisher");

// --- echte Server-Funktionen gegen eine nachgebaute Datenbank: viele tippen zugleich
const js = stripTypeScriptTypes(schnitt(srv, "async function caAendern(", "async function clubabendStand(").replace(/^\/\/.*$/gm, ""));
let uhr = 0; const jetzt = () => "t" + ++uhr;
const tab = { kc_club_clubabend: [], kc_club_sitzungsprotokolle: [{ id: "P", treffen_id: "T", status: "entwurf", anwesend: ["B0"], entschuldigt: ["P3"], geaendert_am: "t0" }], kc_club_buero_sitzung: [] };
const db = { from: (n) => { const wo = []; let tun = "lesen", w = null; const lauf = async () => { await new Promise((r) => setTimeout(r, Math.random() * 4));
    if (tun === "insert") { if (tab[n].some((z) => z.treffen_id === w.treffen_id)) return { data: null, error: { code: "23505" } }; tab[n].push(structuredClone(w)); return { data: [w], error: null }; }
    const z = tab[n].filter((x) => wo.every(([k, v]) => x[k] === v)); if (tun === "update") z.forEach((x) => Object.assign(x, structuredClone(w))); return { data: structuredClone(z), error: null }; };
  const q = { select: () => q, limit: () => q, eq: (k, v) => (wo.push([k, v]), q), update: (x) => (tun = "update", w = x, q), insert: (x) => (tun = "insert", w = x, q), maybeSingle: async () => { const r = await lauf(); return { data: r.data[0] ?? null, error: null }; }, then: (a, b) => lauf().then(a, b) }; return q; } };
class Fehler extends Error {}
const F = new Function("db", "jetzt", "Fehler", "ORT", "ortPosOk", "ortSchluessel", "konfigZeile", "freigaben", "clubabendTreffenListe", "CA_DAUER_STD", "CA_VORHER_MIN", js + "\nreturn { caAendern, ortInsProtokoll, caLaeuft };")(db, jetzt, Fehler, ORT, ortPosOk, ortSchluessel, null, null, null, 6, 120);
await Promise.all(["P1", "P2", "P3"].map(async (id) => { await F.caAendern("T", id, (x) => x.anwesend.add(id)); await F.ortInsProtokoll("T", id); }));
assert.deepEqual([...tab.kc_club_clubabend[0].anwesend].sort(), ["B0", "P1", "P2", "P3"], "keiner geht verloren, Büro-Liste bleibt");
assert.deepEqual([...tab.kc_club_sitzungsprotokolle[0].anwesend].sort(), ["B0", "P1", "P2", "P3"]); assert.deepEqual(tab.kc_club_sitzungsprotokolle[0].entschuldigt, [], "wer da ist, ist nicht entschuldigt");
tab.kc_club_sitzungsprotokolle[0].status = "veroeffentlicht"; await F.ortInsProtokoll("T", "P9"); assert.ok(!tab.kc_club_sitzungsprotokolle[0].anwesend.includes("P9"), "veröffentlichtes Protokoll bleibt unverändert");
const j = Date.parse("2026-12-29T18:00:00Z"), am = (h) => new Date(j + h * 3600000).toISOString();
assert.ok(F.caLaeuft({ beginn: am(2) }, j) && !F.caLaeuft({ beginn: am(2.1) }, j) && F.caLaeuft({ beginn: am(-5) }, j) && !F.caLaeuft({ beginn: am(-7) }, j) && !F.caLaeuft({ beginn: am(-3), ende: am(-1.5) }, j));

// --- Rechte und Datenschutz im Server
const an = schnitt(srv, 'case "ort_anwesend"', 'case "ort_treffpunkt"'), tr = schnitt(srv, 'case "ort_treffpunkt"', 'case "protokoll_vorlage"'), la = schnitt(srv, 'case "ort_lage"', 'case "ort_anwesend"');
assert.ok(/zugang !== "mitglied" \|\| !\(await ortFrei\(ich\)\)/.test(an) && !/p\.person/.test(an) && /anwesend\.add\(ich\.person_id\)/.test(an), "nur sich selbst, nur Mitglieder");
assert.ok(an.indexOf('nah === "nein"') < an.indexOf("caAendern(") && an.indexOf("nah === null") < an.indexOf("caAendern("), "erst prüfen, dann eintragen");
for (const t of [an, tr]) assert.ok(!/protokoll\([^;]*\b(lat|lon|punkt\.)/.test(t), "Standort nie im Protokoll");
assert.ok(/ortDarfSetzen\(ich, t\)/.test(tr) && !/\bp\.(lat|lon)/.test(la) && /if \(ich\.zugang === "mitglied"\) for/.test(la), "Lage nimmt keinen Standort an; Treffpunkte nur für Mitglieder");
assert.ok(/ort_hinweis: \{[^\n]*standard: "admin" \}/.test(srv), "startet nur für den Admin");
assert.ok(/const ortAn = \(\) => einst\("ort_hinweis", false\)/.test(app), "Standard aus");
console.log("ort: alles grün");
