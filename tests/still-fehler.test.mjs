// KC-CLUB-STILL-FEHLER (25.12.2026, Prüfbericht „leere Fehlerabfänge“): Aufruf  node tests/still-fehler.test.mjs
// 1. In app.js und teile/*.js gibt es keinen leeren Abfang  catch {}  mehr – jeder ruft stillFehler(e) oder trägt einen Kommentar, warum er still ist
//    (z. B.  catch { /* still */ } ). Nachziehen: node tools/still-fehler.mjs
// 2. stillFehler meldet nur echte Programmfehler, je Fundstelle einmal je Gerät und Version, höchstens 3 je App-Start, nie mit Alarm-Art.
import fs from "node:fs";
import assert from "node:assert/strict";

const url = (p) => new URL("../" + p, import.meta.url);
const dateien = ["app.js", ...fs.readdirSync(url("teile")).filter((f) => f.endsWith(".js")).sort().map((f) => "teile/" + f)];
for (const d of dateien) {
  const s = fs.readFileSync(url(d), "utf8"), funde = [];
  for (const m of s.matchAll(/\bcatch(?: \(\w+\))? ?\{\s*\}/g)) funde.push(s.slice(0, m.index).split("\n").length);
  assert.equal(funde.length, 0, `${d}: leerer Fehlerabfang in Zeile ${funde.slice(0, 5).join(", ")} – node tools/still-fehler.mjs ausführen (oder mit Kommentar begründen)`);
}

const app = fs.readFileSync(url("app.js"), "utf8");
const a = app.indexOf("function stillFehler(e) {"), b = app.indexOf("\n}\n", a);
assert.ok(a > 0 && b > a, "stillFehler fehlt in app.js");
assert.ok(a < app.indexOf("const TEILE_LISTE"), "stillFehler muss ganz oben stehen (beim Start sofort bereit)");
assert.ok(/still: \["🤫", "Programmfehler \(still abgefangen\)"/.test(app), "Anzeige-Name der Art „still“ im Fehlerprotokoll fehlt");
const bau = () => {
  const speicher = new Map(), meldungen = [];
  const localStorage = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)) };
  const window = { KCFP: { neu: (art, d) => meldungen.push({ art, ...d }) } };
  const f = (version) => new Function("localStorage", "window", "APP_VERSION", app.slice(a, b + 2) + "\nreturn stillFehler;")(localStorage, window, version);
  return { f, meldungen, speicher };
};
const tippfehler = (n = "x") => { try { null[n]; } catch (e) { return e; } };
{
  const { f, meldungen } = bau(), still = f("9.9.9");
  still(new Error("Speicher voll")); still(new SyntaxError("Unexpected token")); still("text"); still(null); still(new TypeError("Failed to fetch"));
  assert.equal(meldungen.length, 0, "erwartete Ausnahmen bleiben still");
  const e = tippfehler(); still(e); still(e);
  assert.equal(meldungen.length, 1, "Programmfehler genau einmal");
  assert.equal(meldungen[0].art, "still", "eigene Art – „skript“/„gefangen“ würden den Admin-Alarm auslösen");
  assert.ok(/null/.test(meldungen[0].text) && /still-fehler\.test\.mjs/.test(meldungen[0].stack), "Text und Fundstelle fehlen");
}
{ // gleiche Fundstelle nach Neustart (gleiche Version) nicht nochmal, neue Version wieder
  const { f, meldungen } = bau(); const e = tippfehler();
  f("1.0.0")(e); f("1.0.0")(e); assert.equal(meldungen.length, 1, "je Gerät und Version einmal");
  f("1.1.0")(e); assert.equal(meldungen.length, 2, "neue Version meldet wieder");
}
{ // höchstens 3 je App-Start
  const { f, meldungen } = bau(), still = f("2.0.0");
  for (const n of ["a", "b", "c", "d", "e"]) still(new TypeError("Fehler " + n));
  assert.equal(meldungen.length, 3, "höchstens 3 je App-Start");
}
{ // nie selbst werfen – auch ohne Speicher und ohne Fehlerprotokoll
  const kaputt = { getItem() { throw new Error("gesperrt"); }, setItem() { throw new Error("gesperrt"); } };
  const still = new Function("localStorage", "window", "APP_VERSION", app.slice(a, b + 2) + "\nreturn stillFehler;")(kaputt, {}, "3.0.0");
  assert.doesNotThrow(() => still(tippfehler()));
}
// Server: Art „still“ ist ein Hinweis ohne Alarm (nicht in FA_ARTEN, nicht in FP_SCHWER)
const server = fs.readFileSync(url("supabase/functions/kc-club/index.ts"), "utf8");
const fa = /const FA_ARTEN: Record<string, string> = \{[^}]*\}/.exec(server)?.[0] ?? "", schwer = /const FP_SCHWER = new Set\(\[[^\]]*\]\)/.exec(server)?.[0] ?? "";
assert.ok(fa && schwer && !/\bstill\b/.test(fa) && !/"still"/.test(schwer), "Art „still“ darf keinen Admin-Alarm auslösen");
console.log(`still-fehler: ok (${dateien.length} Dateien ohne leeren Abfang)`);
