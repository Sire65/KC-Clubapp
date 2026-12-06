// 4.20.0 KC-CLUB-ANFAHRT-ECHT (Wunsch Hansi 06.12.2026 „was richtig ist und nicht Luftlinie“): die Clubleitung trägt je Mitglied die echte Strecke zum Markt
// ein (km, ein Weg). Sie ersetzt die Schätzung aus der PLZ in Mitglied-Ansicht, Meine Daten, Büro-Liste „Anfahrt“ und Dienstplan; ohne Eintrag bleibt alles wie bisher.
// Aufruf: node tests/anfahrt-echt.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const { anfahrt, anfahrtEchtKm, anfahrtMitEcht } = await import(new URL("../supabase/functions/kc-club/anfahrt.js", import.meta.url));
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const ci = fs.readFileSync(new URL("../.github/workflows/tests.yml", import.meta.url), "utf8");
const app = programmText();

// 1. Rechnung
assert.equal(anfahrtEchtKm("18"), 18); assert.equal(anfahrtEchtKm(18), 18); assert.equal(anfahrtEchtKm("12,55"), 12.6, "Komma und eine Nachkommastelle");
for (const x of [null, undefined, "", "0", "-3", "501", "abc"]) assert.equal(anfahrtEchtKm(x), null, `ungültig: ${x}`);
const kamen = anfahrt("59174", "Kamen");
assert.equal(anfahrtMitEcht(kamen, null, "Kamen"), kamen, "ohne Eintrag unverändert (gleiche Schätzung)");
assert.equal(anfahrtMitEcht(null, undefined, "x"), null, "ohne PLZ und ohne Eintrag: nichts");
assert.deepEqual(anfahrtMitEcht(kamen, 18, "Kamen"), { ort: "Kamen", luft: kamen.luft, fahrt: 18, echt: true }, "echte km ersetzen die Schätzung");
assert.deepEqual(anfahrtMitEcht(null, 18, "Bergkamen"), { ort: "Bergkamen", luft: null, fahrt: 18, echt: true }, "auch ohne bekannte PLZ");

// 2. Anzeige in der App
const anfahrtText = eval(app.match(/const anfahrtText = \(a\) => [^\n]+/)[0].replace(/^const anfahrtText = /, ""));
assert.equal(anfahrtText({ ort: "Kamen", luft: 14, fahrt: 18, echt: true }), "18 km Fahrt (eingetragen)");
assert.equal(anfahrtText({ ort: "Werne", luft: 1, fahrt: 4, echt: true }), "4 km Fahrt (eingetragen)", "eingetragen gilt auch in Werne");
assert.equal(anfahrtText({ ort: "x", luft: 10, fahrt: 12.5, echt: true }), "12,5 km Fahrt (eingetragen)");
assert.equal(anfahrtText({ ort: "Kamen", luft: 8, fahrt: 10 }), "ca. 10 km Fahrt (Luftlinie 8 km)", "Schätzung wie bisher");
assert.equal(anfahrtText({ ort: "Werne", luft: 0, fahrt: 0 }), "in Werne", "Werne wie bisher");
assert.ok(/m\.anfahrtEintragen \? `<button class="knopf klein" onclick="mdAnfahrtKm\(\)"/.test(app), "✏️ km nur, wenn der Server es erlaubt");
assert.ok(/await api\("anfahrt_km_setzen", \{ person_id: pid, km: String\(w\)\.trim\(\) \}\)/.test(app), "App speichert über den Club-Server");
assert.ok(/\(b\.anfahrt\?\.fahrt \?\? -1\) - \(a\.anfahrt\?\.fahrt \?\? -1\)/.test(app), "Büro-Liste: weiteste Fahrt zuerst (echte km zählen)");

// 3. Server: nur Clubleitung schreibt, Protokoll, alle Anzeigen und der Dienstplan nutzen dieselbe Quelle
const fall = server.slice(server.indexOf('case "anfahrt_km_setzen": {'), server.indexOf('case "sos_kontakte": {'));
assert.ok(fall.length > 100 && /nurVorstand\(ich\);/.test(fall), "nur Clubleitung");
assert.ok(/pe\.org_id !== ORG/.test(fall) && /anfahrtEchtKm\(p\.km\)/.test(fall) && /schluessel: ANFAHRT_ECHT_KEY/.test(fall) && /\.delete\(\)\.eq\("person_id", pid\)\.eq\("schluessel", ANFAHRT_ECHT_KEY\)/.test(fall), "prüft Mitglied und Zahl, leer = löschen");
assert.ok(/await protokoll\(ich\.person_id, "anfahrt_km_gesetzt", \{ fuer: pid, km \}\)/.test(fall), "Protokoll: wer für wen");
assert.ok(/const ANFAHRT_ECHT_KEY = "anfahrt_km";/.test(server));
assert.ok(/\.\.\.\(ich\.vorstand \? \{ anfahrtEintragen: true \} : \{\}\)/.test(server), "Knopf nur für die Clubleitung");
assert.ok(/anfahrt: anfahrtMitEcht\(anfahrt\(pe\.postal_code, pe\.city\), \(await anfahrtEchtMap\(\[pid\]\)\)\.get\(pid\), pe\.city\) \} : null/.test(server), "Meine Daten");
assert.ok(/Number\(pk\[p\.person_id\]\.anfahrtKm\) : \(echtKm\.get\(String\(p\.person_id\)\) \?\? anfahrt\(p\.postal_code, p\.city\)\?\.fahrt \?\? 0\)/.test(server), "Dienstplan: Ausnahme im Plan > echte km > Schätzung");
assert.ok(/Number\(pk\.anfahrtKm\) : \(\(await anfahrtEchtMap\(\[pid\]\)\)\.get\(pid\) \?\? anfahrt\(pe\?\.postal_code, pe\?\.city\)\?\.fahrt \?\? null\)/.test(server), "Mein Dienst: gleiche Reihenfolge");
assert.ok(ci.includes("node tests/anfahrt-echt.test.mjs"), "Test läuft im Prüfablauf");
console.log("✓ anfahrt-echt");
