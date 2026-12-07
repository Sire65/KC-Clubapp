// 4.24.0 KC-CLUB-ERSTATTUNG-ABRECHNUNG-PERSON: Buchungsliste → „📄 Abrechnung je Person“ – Rechnung, Summen, Wunsch, Quittung (nur Beispieldaten)
import assert from "node:assert/strict";
import fs from "node:fs";
const buero = fs.readFileSync(new URL("../teile/buero.js", import.meta.url), "utf8");
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");

// Server liefert km-Satz, Wunsch, Antragsdatum, Kurztext, Kaution-Kennzeichen
const bu = server.slice(server.indexOf('case "erstattung_buchungen": {'), server.indexOf('case "erstattung_export_markieren": {'));
assert.match(bu, /erledigt_am,erstellt_am,auszahlung"\)/);
assert.match(bu, /satz: art === "fahrt" && Number\(x\.satz\) > 0 \? Number\(x\.satz\) : null, w: a\.auszahlung === "bar" \? "bar" : "ueberweisung", ea: /);
assert.match(bu, /\.\.\.\(ersZaehlt\(x\) \? \{\} : \{ nz: true \}\)/);

// App-Funktionen mit Beispieldaten ausführen
const von = (name) => { const a = buero.indexOf(name); assert.ok(a >= 0, name); let i = buero.indexOf("{", a), t = 0; for (; i < buero.length; i++) { if (buero[i] === "{") t++; if (buero[i] === "}" && !--t) break; } return buero.slice(a, i + 1); };
const kopf = buero.slice(buero.indexOf("const EBL_ARTEN"), buero.indexOf("function eblMerken()"));
const code = [kopf, von("function eblPerson("), von("function eblSumme("), von("function eblFilterText()"), "const eblName = (pid) => { const p = eblPerson(pid); return `${p.vorname} ${p.nachname}`.trim(); };",
  von("function eblKontoRechnung("), von("function eblKontoHtml(")].join("\n");
const ICH = { admin: true };
const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const f = new Function("ICH", "esc", code + "\nreturn { EBL, eblKontoHtml, eblKontoRechnung };")(ICH, esc);
const Z = [
  { a: "A1", p: "P1", d: "2026-12-06", ea: "2026-12-07", art: "fahrt", km: 38, satz: 0.3, b: 11.4, st: "offen", bar: null, ueb: null, w: "bar", t: "🚗 38 km · Weihnachtsmarkt" },
  { a: "A2", p: "P1", d: "2026-11-20", ea: "2026-11-21", art: "fahrt", km: 20, satz: 0.3, b: 6, st: "erstattet", bar: null, ueb: "2026-11-25", w: "ueberweisung", t: "🚗 20 km · Einkauf" },
  { a: "A2", p: "P1", d: "2026-11-20", ea: "2026-11-21", art: "einkauf", km: 0, satz: null, b: 15.5, st: "erstattet", bar: null, ueb: "2026-11-25", w: "ueberweisung", t: "🛒 Zwiebeln" },
  { a: "A3", p: "P1", d: "2026-10-02", ea: "2026-10-02", art: "fahrt", km: 10, satz: 0.3, b: 3, st: "erstattet", bar: "2026-10-05", ueb: null, w: "bar", t: "🚗 10 km" },
  { a: "A3", p: "P1", d: "2026-10-02", ea: "2026-10-02", art: "kaution", km: 0, satz: null, b: 50, st: "erstattet", bar: "2026-10-05", ueb: null, w: "bar", t: "🔐 Kaution", nz: true },
];
Object.assign(f.EBL, { jahr: 2026, daten: { zeilen: Z, personen: { P1: { nr: "7", vorname: "Max", nachname: "Muster" } }, gruppen: [] }, personen: [] });
assert.match(f.eblKontoHtml(Z, false), /Die Abrechnung zeigt <b>ein<\/b> Mitglied/, "ohne Auswahl: Personen wählen");
assert.match(f.eblKontoHtml(Z, false), /data-ebl="person1" data-w="P1">Max Muster</);
f.EBL.personen = ["P1"];
const R = f.eblKontoRechnung(Z);
assert.equal(R.km, 68); assert.equal(Math.round(R.S.b * 100) / 100, 35.9, "Kaution zählt nicht"); assert.equal(R.kaution, 50);
assert.equal(Math.round(R.S.offen * 100) / 100, 11.4); assert.equal(Math.round(R.S.ueb * 100) / 100, 21.5); assert.equal(R.S.bar, 3);
const h = f.eblKontoHtml(Z, false);
assert.ok(h.indexOf("Antrag vom 02.10.26") < h.indexOf("Antrag vom 21.11.26") && h.indexOf("Antrag vom 21.11.26") < h.indexOf("Antrag vom 07.12.26"), "nach Datum");
assert.match(h, /38 km × 0,30 € = 11,40 €/, "Rechnung je Fahrt");
assert.match(h, /Berechnung: 68 km × 0,30 €<\/td><td class="re">20,40 €/, "km-Rechnung gesamt");
assert.match(h, /<b>Gesamtkilometer<\/b><\/td><td class="re"><b>68 km<\/b>/);
assert.match(h, /<b>Gesamterstattung<\/b><\/td><td class="re"><b>35,90 €<\/b>/);
assert.match(h, /Wunsch: 💶 bar · 💶 bar ausgezahlt am 05\.10\.26 \(Quittung\)/);
assert.match(h, /Wunsch: 🏦 Überweisung · 🏦 überwiesen am 25\.11\.26/);
assert.match(h, /Wunsch: 💶 bar · ⏳ offen – noch nicht erstattet/);
assert.ok(!/Unterschrift/.test(h), "Quittungsfeld nur im Druck");
const d = f.eblKontoHtml(Z, true);
assert.match(d, /Den Betrag von <b>3,00 €<\/b> bar erhalten/); assert.match(d, /Unterschrift Max Muster/);
// Einbindung
assert.match(buero, /eblChip\("ansicht", "konto", EBL\.ansicht === "konto", "📄 Abrechnung je Person"\)/);
assert.match(buero, /if \(feld === "person1"\) EBL\.personen = w \? \[w\] : \[\];/);
assert.match(buero, /if \(EBL\.ansicht === "konto" && EBL\.personen\.length === 1\)/, "Druck der Abrechnung");
console.log("erstattung-abrechnung-person ok");
