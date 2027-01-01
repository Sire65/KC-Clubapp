// KC-CLUB-STATUS-PLAN (Wunsch Hansi 1.1.2027): zeitgesteuerter Status – Rechenregeln.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spNaechste, spPruefen, spLage, spGrenze, spWirksam, spFeiertag, spWochentag, spWand } from "../supabase/functions/kc-club/statusplan.js";
assert.equal(spWochentag("2027-01-04"), 1); assert.equal(spWochentag("2027-01-03"), 7);
assert.ok(spFeiertag("2027-01-01") && spFeiertag("2027-03-26") && spFeiertag("2027-03-29") && spFeiertag("2027-05-06") && !spFeiertag("2027-01-04"), "Feiertage NRW (Karfreitag 26.3., Ostermontag 29.3., Himmelfahrt 6.5.2027)");
assert.match(spWand(new Date("2027-01-04T07:30:00Z")), /^2027-01-04 08:30:00$/, "deutsche Wanduhr");
const roh = { an: true, feiertag: true, woche: [{ tage: [5, 1, 2, 3, 4, 4], von: "08:00", bis: "17:00", status: "beschaeftigt", hinweis: " bei der   Arbeit " }, { tage: [6, 7], ganz: true, status: "verfuegbar" }],
  zeit: [{ von: "2027-02-10", bis: "2027-02-24", status: "urlaub", hinweis: "Skiurlaub" }, { von: "2026-01-01", bis: "2026-01-05", status: "krank" }], ausn: [{ datum: "2027-01-11", wie: 6 }] };
const plan = spPruefen(roh, "2027-01-04", "2027-01-04 07:00:00");
assert.deepEqual(plan.woche[0], { tage: [1, 2, 3, 4, 5], ganz: false, von: "08:00", bis: "17:00", status: "beschaeftigt", hinweis: "bei der Arbeit" });
assert.equal(plan.zeit.length, 1, "abgelaufener Zeitraum fällt weg"); assert.equal(plan.grund, "verfuegbar");
for (const [falsch, was] of [[{ woche: [{ tage: [], von: "08:00", bis: "09:00", status: "beschaeftigt" }] }, "ohne Tag"], [{ woche: [{ tage: [1], von: "17:00", bis: "08:00", status: "beschaeftigt" }] }, "von nach bis"],
  [{ woche: [{ tage: [1], ganz: true, status: "zauberer" }] }, "fremder Status"], [{ zeit: [{ von: "2027-03-05", bis: "2027-03-01", status: "urlaub" }] }, "Zeitraum verkehrt"], [{ zeit: [{ von: "2027-03-01", bis: "2027-03-05", status: "verfuegbar" }] }, "Zeitraum verfügbar"],
  [{ ausn: [{ datum: "2027-03-01", wie: 9 }] }, "Ausnahme"], [{ grund: "urlaub" }, "Grundstatus"], [null, "leer"]]) assert.throws(() => spPruefen(falsch, "2027-01-04", "x"), Error, was);
// Montag 4.1.2027
assert.equal(spLage(plan, "2027-01-04 07:59:00"), null, "vor 8 Uhr: keine Zeile");
assert.deepEqual(spLage(plan, "2027-01-04 08:00:00"), { art: "woche", status: "beschaeftigt", hinweis: "bei der Arbeit", bis: null, uhr: "17:00", k: "w:0" });
assert.equal(spLage(plan, "2027-01-04 17:00:00"), null, "ab 17 Uhr wieder frei");
assert.equal(spLage(plan, "2027-01-09 10:00:00").status, "verfuegbar", "Samstag ganzer Tag");
assert.equal(spLage(plan, "2027-01-11 10:00:00").k, "w:1", "Montag 11.1. wie Samstag");
assert.equal(spLage(plan, "2027-03-26 10:00:00").k, "w:1", "Karfreitag wie Sonntag");
assert.equal(spLage({ ...plan, feiertag: false }, "2027-03-26 10:00:00").k, "w:0", "ohne Feiertags-Regel wie ein Freitag");
assert.deepEqual(spLage(plan, "2027-02-15 10:00:00"), { art: "zeit", status: "urlaub", hinweis: "Skiurlaub", bis: "2027-02-24", uhr: null, k: "z:2027-02-10:2027-02-24:urlaub" }, "Zeitraum geht vor Wochenplan");
// Grenzen
assert.equal(spGrenze(plan, "2027-01-04 07:30:00"), "2027-01-04 07:00:00", "noch keine Änderung seit dem Speichern");
assert.equal(spGrenze(plan, "2027-01-04 10:00:00"), "2027-01-04 08:00:00"); assert.equal(spGrenze(plan, "2027-01-04 19:00:00"), "2027-01-04 17:00:00");
assert.equal(spGrenze(plan, "2027-01-10 12:00:00"), "2027-01-09 00:00:00", "Wochenende: Sa 0 Uhr (Sa→So ändert nichts)");
assert.equal(spGrenze(plan, "2027-02-12 12:00:00"), "2027-02-10 00:00:00", "Beginn des Urlaubs");
assert.equal(spNaechste(plan, "2027-01-04 07:30:00"), "2027-01-04 08:00:00"); assert.equal(spNaechste(plan, "2027-01-04 10:00:00"), "2027-01-04 17:00:00");
assert.equal(spNaechste(plan, "2027-01-08 18:00:00"), "2027-01-09 00:00:00", "Freitagabend → Samstag 0 Uhr"); assert.equal(spNaechste({ ...plan, woche: [], zeit: [], ausn: [] }, "2027-01-04 10:00:00"), null);
// Wirksam
const w = (hand, wand) => spWirksam(plan, hand, wand);
assert.deepEqual(w(null, "2027-01-04 10:00:00"), { status: "beschaeftigt", hinweis: "bei der Arbeit", bis: null, uhr: "17:00", plan: "woche" });
assert.deepEqual(w(null, "2027-01-04 18:00:00"), { status: "verfuegbar", hinweis: null, bis: null, plan: "grund" }, "ab 17 Uhr Grundstatus");
assert.equal(w({ status: "verfuegbar", wand: "2027-01-04 10:30:00" }, "2027-01-04 11:00:00"), null, "von Hand um 10:30 → gilt");
assert.equal(w({ status: "abwesend", wand: "2027-01-04 10:30:00" }, "2027-01-04 16:59:00"), null, "… bis zur nächsten Plan-Änderung");
assert.equal(w({ status: "abwesend", wand: "2027-01-04 10:30:00" }, "2027-01-04 17:00:00").status, "verfuegbar", "ab 17 Uhr gilt wieder der Plan");
assert.equal(w({ status: "abwesend", wand: "2027-01-03 10:00:00" }, "2027-01-04 10:00:00").status, "beschaeftigt", "alte Hand-Zeile weicht dem Plan");
assert.equal(w({ status: "krank", bis: "2027-01-06", wand: "2027-01-02 09:00:00" }, "2027-01-05 10:00:00"), null, "krank bis 6.1. gilt bis dahin (wie ein Zeitraum)");
assert.equal(w({ status: "krank", bis: "2027-01-06", wand: "2027-01-02 09:00:00" }, "2027-01-07 10:00:00").status, "beschaeftigt", "danach wieder der Plan");
assert.equal(spWirksam({ ...plan, an: false }, null, "2027-01-04 10:00:00"), null, "Plan aus → alles wie bisher"); assert.equal(spWirksam(null, null, "2027-01-04 10:00:00"), null);
assert.equal(spWirksam({ ...plan, grund: "beschaeftigt" }, null, "2027-01-04 18:00:00").status, "beschaeftigt", "Grundstatus wählbar");
// Einbau im Server
const ts = readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
assert.ok(/from "\.\/statusplan\.js"/.test(ts), "Server nutzt dieselben Regeln");
assert.ok(/status_plan: \(w\) => statusPlanPruefen\(w\),/.test(ts) && /function statusPlanPruefen\(w: any\) \{ try \{ return spPruefen\(w, berlinTag\(new Date\(\)\), spWand\(\)\); \}/.test(ts), "Speichern prüft den Plan");
assert.ok(/const w = spWirksam\(/.test(ts) && /\.in\("schluessel", mitRuhe \? \["ruhezeit", "status_plan"\] : \["status_plan"\]\)/.test(ts), "statusMap rechnet den Plan ein – eine Abfrage für Ruhezeit und Plan");
console.log("status-plan: ok");
