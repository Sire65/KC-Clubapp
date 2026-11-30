// 3.69.0 KC-CLUB-GK-BIS: gemeinsame Karte – „offen bis“ selbst wählen, Vorschlag 1 Tag vor dem Geburtstag. Aufruf: node tests/gk-bis.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const zeile = (start) => { const a = app.indexOf(start); assert.ok(a >= 0, start); return app.slice(a, app.indexOf("\n", a)); };
const fn = app.slice(app.indexOf("function gkBisVorschlag("), app.indexOf("\n}\n", app.indexOf("function gkBisVorschlag(")) + 2);
const gkBisVorschlag = new Function(`${zeile("const gkIso = ")}\n${zeile("const gkPlusTage = ")}\n${fn}\nreturn gkBisVorschlag;`)();
assert.equal(gkBisVorschlag("geburtstag", "12-17", "2026-11-30"), "2026-12-16", "Klaus: Geburtstag 17.12. → Vorschlag 16.12.");
assert.equal(gkBisVorschlag("geburtstag", "01-01", "2026-12-20"), "2026-12-31", "Geburtstag im neuen Jahr");
assert.equal(gkBisVorschlag("geburtstag", "11-30", "2026-11-30"), "2026-12-02", "heute Geburtstag → in 2 Tagen");
assert.equal(gkBisVorschlag("geburtstag", "12-01", "2026-11-30"), "2026-12-02", "morgen Geburtstag (Vortag = heute) → in 2 Tagen");
assert.equal(gkBisVorschlag("geburtstag", "06-01", "2026-11-30"), "2026-12-02", "Geburtstag > 90 Tage weg → in 2 Tagen");
assert.equal(gkBisVorschlag("geburtstag", null, "2026-11-30"), "2026-12-02", "Geburtstag nicht freigegeben → in 2 Tagen");
assert.equal(gkBisVorschlag("genesung", "12-17", "2026-11-30"), "2026-12-02", "andere Anlässe → in 2 Tagen");
assert.ok(app.includes('const bis = await gkBisWaehlen(); if (!bis) return;') && app.includes('api("gk_gemeinsam_start", { fuer: GK.pid, ...w, tage: 2, bis }'), "App fragt Datum und schickt es mit");
assert.ok(/type="date" id="gkBisDatum" value="\$\{vorschlag\}" min="\$\{min\}" max="\$\{max\}"/.test(app), "Datumsfeld mit Grenzen");
assert.ok(server.includes('if (bisTag <= heute || bisTag > max) throw new Fehler("Bitte ein Datum zwischen morgen und in 90 Tagen wählen.");') && server.includes("bis: new Date(bisMs).toISOString()"), "Server prüft und speichert 23:59 Berlin");
console.log("gk-bis: ok");
