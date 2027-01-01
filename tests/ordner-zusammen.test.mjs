// KC-CLUB-ORDNER-EINFACH Etappe 2 (01.01.2027, Wunsch Hansi): 7 Club-Ordner statt 11, Jahr am Dokument, eine Registry für Server, App und Migration.
// Aufruf: node tests/ordner-zusammen.test.mjs (offline). Die Migration selbst prüft tools/db-test/ordner-zusammen-lokal.sql in einer leeren lokalen Datenbank.
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), srv = lies("supabase/functions/kc-club/index.ts"), sql = lies("supabase/migrations/20270104_kc_club_ordner_zusammen.sql");
const obj = (t) => Function("return " + t)();

// ----- eine Registry: Server = Migration = App-Rückfall -----
const feste = obj(srv.match(/const FESTE_ORDNER[^=]*= (\{[\s\S]*?\n\});/)[1]), frueher = obj(srv.match(/const FRUEHERE_ORDNER[^=]*= (\{[^\n]*\});/)[1]);
const sqlJson = (n) => JSON.parse(sql.match(new RegExp(`${n} constant jsonb := '([^']+)'`))[1]);
assert.deepEqual(Object.keys(feste), ["weihnachtsmarkt", "fahrten", "besprechungen", "vertraege", "personal", "anleitungen", "chronik", "protokolle"], "7 Club-Ordner + Protokolle");
assert.deepEqual(sqlJson("feste"), Object.fromEntries(Object.entries(feste).map(([k, v]) => [k, { titel: v.titel, farbe: v.farbe, vorstand: v.vorstand, register: v.register }])), "Migration = Server");
assert.deepEqual(sqlJson("frueher"), frueher);
assert.deepEqual(obj(app.match(/const AR_FEST_TITEL = (\{[\s\S]*?\});/)[1]), Object.fromEntries(Object.entries(feste).map(([k, v]) => [k, v.titel])), "App-Rückfall = Server");
for (const [k, f] of Object.entries(feste)) { assert.ok(f.register.length <= 6, `${k}: höchstens 6 Register`); assert.equal(f.register.at(-1), "Sonstiges"); }
assert.ok(!feste.chronik.vorstand && !feste.protokolle.vorstand && Object.values(feste).filter((f) => f.vorstand).length === 6, "für alle nur Chronik & Presse und Protokolle");
// jedes alte Register landet in einem Register des neuen Ordners (Preislisten: Weihnachtsmarkt)
for (const [alt, liste] of Object.entries(sqlJson("neue_namen"))) for (const [r, neu] of Object.entries(liste))
  assert.ok(feste[frueher[alt] || alt].register.includes(neu) || (r === "Preislisten" && feste.weihnachtsmarkt.register.includes(neu)), `${alt} › ${r} → ${neu}`);

// ----- Server: Kennung, auch für aufgelöste Ordner; Schreiber finden ihr Register -----
const K = new Function("FESTE_ORDNER", "FRUEHERE_ORDNER", srv.match(/const ordnerKennung = [^\n]+/)[0].replace("(o: any): string | null", "(o)") + "\nreturn ordnerKennung;")(feste, frueher);
assert.equal(K({ kennung: "schilder" }), "anleitungen"); assert.equal(K({ kennung: "personal" }), "personal"); assert.equal(K({ art: "chronik", kennung: null }), "chronik");
assert.equal(K({ kennung: null, art: "sonstiges" }), null); assert.equal(K({ besitzer: "X", kennung: "personal" }), null, "nie für persönliche Ordner");
for (const m of srv.matchAll(/vereinsOrdner\("([a-z]+)", (?:"([^"]+)"|(\w+(?:\.\w+)?))\)/g)) {
  const r = m[2] || { AE_REGISTER: "Meldungen", "DIENST_REG.buero": "Planung & Dienste" }[m[3]];
  assert.ok(feste[m[1]]?.register.includes(r), `${m[1]} › ${r}`);
}
assert.doesNotMatch(srv, /adminOrdner|ADMIN_ORDNER|DIENSTPLAN_ORDNER|MITGLIEDER_ORDNER|ORDNER_KENNUNG_VON/, "keine zweite Liste mehr");
assert.match(srv, /feste: FESTE_ORDNER, papierkorbTage/); assert.match(srv, /datum: d\.datum, jahr: d\.jahr \?\? null/);
const J = new Function(srv.match(/const dokJahr = [^\n]+/)[0].replace("(v: unknown): number | null", "(v)") + "\nreturn dokJahr;")();
assert.equal(J("2026"), 2026); assert.equal(J(""), null); assert.equal(J(null), null); assert.equal(J("x"), null); assert.equal(J(1800), null); assert.equal(J(2999), null);

// ----- Migration: Sicherung, Reihenfolge, Rückweg, nichts löschen -----
const nackt = sql.replace(/--[^\n]*/g, "");
assert.ok(!/delete from public|drop table|drop column/i.test(nackt), "löscht nichts");
assert.match(sql, /p_vor is distinct from p_nach then raise exception/); assert.match(sql, /verschiedener Sichtbarkeit/);
assert.match(lies("supabase/migrations/20270103_kc_club_archiv_jahr.sql"), /add column if not exists jahr smallint/);
assert.match(lies("supabase/rueckweg/20270104_kc_club_ordner_zusammen.sql"), /etappe = 'club-2'/);

// ----- App: Jahr am Dokument, Vorschläge zeigen in die neuen Ordner -----
const A = new Function(app.match(/const arJahr = [^\n]+/)[0] + "\n" + app.match(/const arDokJahr = [^\n]+/)[0] + "\nreturn arDokJahr;")();
assert.equal(A({ jahr: 2027, datum: "2026-12-10" }), "2027"); assert.equal(A({ jahr: null, datum: "2026-12-10" }), "2026"); assert.equal(A({ am: "2025-01-02T10:00:00Z" }), "2025");
const a = app.indexOf("const AR_VORSCHLAG = ["), b = app.indexOf("// ---------- KC-CLUB-ARCHIV-MENUE", a);
const V = new Function("lsLesen", "stillFehler", 'const AR_ZIEL_KEY = "x";' + app.slice(a, b) + "\nreturn { arVorschlag, AR_VORSCHLAG };")(() => null, () => {});
const club = Object.entries(feste).filter(([k]) => k !== "protokolle").map(([k, f]) => ({ id: k, titel: f.titel, register: f.register }));
for (const [titel, ziel] of [["Preisliste Glühwein 2026", "weihnachtsmarkt › Preise & Werbung"], ["Weihnachtsmarkt Werbeplakat", "weihnachtsmarkt › Preise & Werbung"], ["Checkliste Weihnachtsmarkt Aufbau", "weihnachtsmarkt › Checklisten"],
  ["Genehmigung Weihnachtsmarkt Stadt Werne", "weihnachtsmarkt › Verträge & Genehmigungen"], ["Dienstplan 2026", "weihnachtsmarkt › Planung & Dienste"], ["Mietvertrag Vereinsheim", "vertraege › Verträge"], ["Haftpflicht Police", "vertraege › Versicherungen"],
  ["Satzung 2024", "vertraege › Satzung & Recht"], ["Kreuzfahrt 2027 Angebot", "fahrten › Buchungen"], ["Protokoll Besprechung", "besprechungen › Protokolle"], ["Protokoll-Entwurf Besprechung", "besprechungen › Unterlagen"], ["Einladung Vorstand", "besprechungen › Einladungen"], ["Zeitungsartikel WA", "chronik › Zeitungsartikel"],
  ["Bedienungsanleitung Spülmaschine", "anleitungen › Geräte"], ["Anleitung App installieren", "anleitungen › App & Anmelden"], ["Hinweisschild Ausgang", "anleitungen › Schilder"], ["Leihschein Zelt", "personal › Ausleihe"], ["Rechnung Druckerei", "vertraege › Kasse"]]) {
  const v = V.arVorschlag(titel, club); assert.equal(v && `${v.o.id} › ${v.r}`, ziel, titel);
}
const alleReg = new Set([...Object.values(feste).flatMap((f) => f.register)]);
for (const v of V.AR_VORSCHLAG.filter((x) => x.ordner)) assert.ok(v.register.some((r) => alleReg.has(r)) && club.concat({ titel: "Protokolle" }).some((o) => v.ordner.test(o.titel)), `Regel zeigt ins Leere: ${v.re}`);
const privat = [{ id: "ich", besitzer: "X", titel: "Ich", register: ["Urkunden & Schulungen", "Rechnungen", "Dienste", "Meldungen", "Fotos", "Sonstiges"] }, ...club];
assert.equal(V.arVorschlag("Rechnung Fahrtkosten", privat).o.id, "ich", "eigene Rechnung bleibt beim Mitglied"); assert.equal(V.arVorschlag("Wunschplan 2026", privat).r, "Dienste");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/ordner-zusammen.test.mjs"), "läuft in der CI");
console.log("ordner-zusammen: ok");
