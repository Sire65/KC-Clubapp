// KC-CLUB-ORDNER-EINFACH Etappe 1 + KC-CLUB-INHALTSVERZEICHNIS-NEU (01.01.2027, Wunsch Hansi): ein persönlicher Ordner für alle Jahre, 6 Register;
// Inhaltsverzeichnis mit Suche über alles, Filtern und Vorschau. Aufruf: node tests/ordner-einfach.test.mjs (offline)
// Die Migration selbst prüft tools/db-test/ordner-einfach-lokal.sql in einer leeren lokalen Datenbank.
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), srv = lies("supabase/functions/kc-club/index.ts"), sql = lies("supabase/migrations/20270102_kc_club_ordner_einfach_privat.sql");
const teil = (t, von, bis) => { const a = t.indexOf(von), b = t.indexOf(bis, a); assert.ok(a >= 0 && b > a, von); return t.slice(a, b); };

// ----- Server: Register und alte Namen -----
const quelle = teil(srv, "const PERSOENLICH_REGISTER = [", "const PERSOENLICH_GRENZE").replace(/: Record<string, string>|: string\[\]|: string \| null|: unknown|: string/g, "");
const S = new Function(quelle + "\nreturn { PERSOENLICH_REGISTER, PERSOENLICH_ALT, persRegister, persRegWahl, registerVorSonstiges };")();
const SECHS = ["Urkunden & Schulungen", "Rechnungen", "Dienste", "Meldungen", "Fotos", "Sonstiges"];
assert.deepEqual(S.PERSOENLICH_REGISTER, SECHS);
for (const [alt, neu] of [["Dienstplan", "Dienste"], ["Dienstpläne", "Dienste"], ["Wunschplan 2026", "Dienste"], ["Wunschplan 2031", "Dienste"], ["Stundenkonto", "Dienste"], ["Schulung", SECHS[0]], ["Urkunden", SECHS[0]],
  ["Kochkurse", "Kochkurse"], ["Mein Wunschplan 2026", "Mein Wunschplan 2026"], ["Ausleihe", "Ausleihe"]]) assert.equal(S.persRegister(alt), neu, alt);
assert.equal(S.persRegWahl(SECHS, "Stundenkonto"), "Dienste", "Kontoauszug landet nicht mehr in Sonstiges");
assert.equal(S.persRegWahl(["Urkunden", "Sonstiges"], "Urkunden"), "Urkunden", "vor der Migration: altes Register wird noch gefunden");
assert.equal(S.persRegWahl(SECHS, "gibt es nicht"), "Sonstiges");
assert.equal(S.persRegWahl(["Nur eins"], "x"), "Nur eins");
assert.equal(S.persRegWahl([], "x"), null);
assert.deepEqual(S.registerVorSonstiges(SECHS, "Ausleihe").slice(-2), ["Ausleihe", "Sonstiges"], "Sonstiges bleibt hinten");
// gleiche Liste in der Migration
assert.deepEqual(JSON.parse(sql.match(/alt_namen constant jsonb := '(\{[^']+\})'/)[1]), S.PERSOENLICH_ALT, "Server und Migration: gleiche alten Namen");
assert.deepEqual([...sql.match(/fest constant text\[\] := array\[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]), SECHS, "Server und Migration: gleiche Register");

// ----- Server: ein Ordner, egal welches Jahr -----
const finden = teil(srv, "async function persOrdnerFinden(", "// 2.432.0 KC-CLUB-EINGANGSKORB: persönlicher Ordner");
assert.match(finden, /\.eq\("besitzer", pid\)\.order\("jahr"\)/); assert.doesNotMatch(finden, /\.eq\("jahr"/);
assert.match(finden, /if \(error\) throw/, "Lesefehler legt keinen zweiten Ordner an");
assert.doesNotMatch(srv, /\.eq\("besitzer", pid\)\.eq\("jahr"/, "nirgends mehr Ordner je Jahr");
assert.ok(!/persoenlicherOrdner\([^)]*, jahr/.test(srv) && !/archivOrdnerVon\([^)]*getFullYear/.test(srv), "kein Aufruf mit Jahr");
// Wunschplan-PDF: nur genau das abgeschlossene Dokument, nie eine ältere Fassung im selben Register
const dok = new Function("return " + srv.match(/const wunschplanDok = (.+);\n/)[1].replace(/: any/g, ""))();
assert.equal(dok({ ordner_id: "o", register: "Dienste", titel: "Fassung 2" }, { ordner_id: "o", register: "Dienste", titel: "Fassung 1" }), false);
assert.equal(dok({ ordner_id: "o", register: "Dienste", titel: "Fassung 2" }, { ordner_id: "o", register: "Dienste", titel: "Fassung 2" }), true);
assert.equal(dok({ ordner_id: "o", register: "Wunschplan 2026" }, { ordner_id: "o", register: "Dienste", titel: "Fassung 2" }), false, "alter Abschluss: nichts anfassen");
assert.match(srv, /\{ ordner_id: o, register, titel, von: ich\.person_id, am: jetzt\(\), abschluss: true/, "Titel wird gemerkt");

// ----- Migration: Sicherung, Rechte, Nachprüfung, Rückweg -----
assert.match(sql, /enable row level security/); assert.match(sql, /revoke all on public\.kc_club_archiv_umzug from public, anon, authenticated/);
assert.ok(!/delete from|drop table/i.test(sql.replace(/--[^\n]*/g, "")), "löscht nichts");
assert.match(sql, /p_vor is distinct from p_nach then raise exception/, "gleiche Dateien vorher und nachher");
assert.ok(lies("supabase/rueckweg/20270102_kc_club_ordner_einfach_privat.sql").includes("kc_club_archiv_umzug"), "Rückweg");

// ----- App: kein Jahr mehr am eigenen Ordner -----
assert.doesNotMatch(app, /Mein Ordner \$\{|"Mein Ordner " \+|arNeuesJahr/, "„Mein Ordner“ ohne Jahr, kein „weiteres Jahr“");
assert.match(app, /const arName = \(o\) => o\?\.eigen \? "Mein Ordner"/);
assert.match(app, /const arImJahr = \(x\) => !AR\.ordnerJahr \|\| x\.status === "pruefung" \|\| arDokJahr\(x\) === AR\.ordnerJahr;/, "Jahresfilter verdeckt nie, was auf Prüfung wartet");

// ----- Inhaltsverzeichnis: Suche und Filter -----
const suNorm = (t) => String(t || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
const ivPasst = new Function("arPasstAlle", teil(app, "const IV_TYPEN = [", "async function ivAnsicht(") + "\nreturn ivPasst;")((q, ...f) => { const n = suNorm(f.flat().filter(Boolean).join(" ")); return q.split(/\s+/).every((w) => n.includes(suNorm(w))); });
const e = { titel: "Preisliste", name: "scan_77.pdf", register: "Preise", datum: "2026-11-25", mime: "application/pdf", stichworte: ["Glühwein"], beschreibung: "für die Kasse", von: "Probe Mitglied" };
for (const such of ["preisliste", "gluhwein", "scan_77", "kasse", "probe", "weihnachtsmarkt", "25.11.2026", "markt preisliste"]) assert.equal(ivPasst(e, "Weihnachtsmarkt Preise", { such }), true, such);
assert.equal(ivPasst(e, "Weihnachtsmarkt", { such: "fahrt" }), false);
assert.equal(ivPasst(e, "", { jahr: "2026" }), true); assert.equal(ivPasst(e, "", { jahr: "2025" }), false);
assert.equal(ivPasst(e, "", { typ: "pdf" }), true); assert.equal(ivPasst(e, "", { typ: "bild" }), false);
assert.equal(ivPasst({ titel: "ohne Datum", am: "2025-03-01T10:00:00Z" }, "", { jahr: "2025" }), true, "ohne Datum zählt der Tag der Ablage");
const iv = teil(app, "const IVA = {", "function ivOeffne(");
assert.match(iv, /auto: !!IVA\.ordner \|\| IVA\.auto \|\| !!q/, "Suche findet auch Clubleben");
assert.match(iv, /await dokVorschau\(art === "dok" \? x : arAnhX\(id\), z, 3\)/, "Vorschau über den gemeinsamen Kern");
assert.equal((app.match(/getDocument\(\{ data: new Uint8Array\(await t\.datei\.arrayBuffer\(\)\)/g) || []).length, 1, "nur ein Vorschau-Kern");
console.log("ordner-einfach: ok");
