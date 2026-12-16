// KC-CLUB-GK-ERINNERN (4.61.0, Wunsch Hansi 16.12.2026). Aufruf: node tests/gk-erinnern.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8"), server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
assert.ok(server.includes('case "gk_erinnern": case "gk_gemeinsam_verlaengern": {'), "Aktionen angemeldet");
const f = server.slice(server.indexOf('if (a === "gk_erinnern" || a === "gk_gemeinsam_verlaengern") {'), server.indexOf('if (a === "gk_unterschreiben") {'));
assert.ok(f.length > 500);
// Verlängern: Starter oder Admin, nur offene Karten, Zeitfenster
assert.ok(f.includes('if (k.status !== "offen") throw new Fehler("Die Karte ist schon erledigt.", 409);'));
assert.ok(f.includes("if (k.gestartet_von !== ich.person_id && !ich.admin) throw new Fehler(\"Verlängern darf"));
assert.ok(f.includes("berlinZuUtc(+m[1], +m[2], +m[3], +m[4], +m[5])") && f.includes("bis > Date.now() + 90 * 86400000"), "deutsche Zeit, höchstens 90 Tage");
// Erinnern: nur Starter, nur vor Fristende, einmal je Stunde, nur an die, die fehlen – nie das Geburtstagskind
assert.ok(f.includes('if (k.gestartet_von !== ich.person_id) throw new Fehler("Erinnern darf, wer die Karte gestartet hat.", 403);'));
assert.ok(f.includes("Date.parse(String(k.bis)) > Date.now()"), "nicht nach Fristende");
assert.ok(f.includes('protokollPlatz(ich.person_id, "gk_erinnert", 1)'), "höchstens einmal je Stunde");
assert.ok(f.includes("filter((id) => id !== k.fuer_person_id && id !== ich.person_id && !dabei.has(id))"), "nur die, die fehlen");
assert.ok(f.includes('protokoll(ich.person_id, "gk_erinnert", { karte: k.id, empfaenger: ziel.length, versand })'), "Protokoll ohne Namen/Text");
// App: Knöpfe nur für Starter (fehlen) bzw. darfSenden
const h = app.slice(app.indexOf("const gkAbgelaufen ="), app.indexOf("function gkBisFragen("));
const { gkStarterKnoepfe } = new Function(h + "; return { gkStarterKnoepfe };")();
const morgen = new Date(Date.now() + 86400000).toISOString(), gestern = new Date(Date.now() - 86400000).toISOString();
assert.equal(gkStarterKnoepfe({ bis: morgen, darfSenden: false }), "", "andere Mitglieder sehen nichts");
assert.ok(gkStarterKnoepfe({ bis: morgen, darfSenden: true, fehlen: ["A", "B"] }).includes("Die 2 erinnern"));
assert.ok(!gkStarterKnoepfe({ bis: gestern, darfSenden: true, fehlen: ["A"] }).includes("erinnern"), "nach Ablauf erst wieder öffnen");
assert.ok(gkStarterKnoepfe({ bis: gestern, darfSenden: true, fehlen: ["A"] }).includes("Frist wieder öffnen"));
assert.ok(app.includes('await api("gk_erinnern", { id }, { warten: true })') && app.includes("Mitglieder, die noch fehlen, per Push und E-Mail erinnern?"), "erst nach Bestätigung");
console.log("gk-erinnern: ok");
