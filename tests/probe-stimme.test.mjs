// KC-CLUB-PROBE-STIMME (Fund Hansi 29.12.2026: Manfred war „mehrmals in Vorschläge, hat aber nicht abgestimmt“ – er hatte es sechsmal versucht und wurde
// abgewiesen, weil seine Probephase abgelaufen, aber nicht entschieden war → „Verbesserungen bauen“). Statische Prüfung (offline).
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");

// Server: Abstimmen in der Probephase bleibt gesperrt, aber der Admin bekommt Bescheid (einmal am Tag je Person) und die Meldung sagt, wie es weitergeht
assert.ok(/if \(await inProbe\(ich\.person_id\)\) \{ \/\/ KC-CLUB-PROBEPHASE\n\s*await probeStimmeMelden\(ich, v\)\.catch\([^\n]*\n\s*throw new Fehler\("In der Probephase kann noch nicht abgestimmt werden – der Admin hat gerade Bescheid bekommen/.test(srv), "weiter gesperrt, Admin wird benachrichtigt; Fehler beim Melden hält nichts auf");
const m = srv.slice(srv.indexOf("async function probeStimmeMelden"), srv.indexOf("async function sperreFuer"));
assert.ok(/await senden\("club_nachricht", admins, \{/.test(m) && /`club-probe-stimme:\$\{ich\.person_id\}:\$\{heute\}`/.test(m), "an die Admins, höchstens einmal am Tag je Person");
assert.ok(/möchte abstimmen, ist aber noch in der Probephase – übernehmen\?/.test(m) && /url: APP_URL \+ "#mitglieder"/.test(m) && /protokoll\(null, "probe_stimme_versucht", \{ fuer: ich\.person_id \}\)/.test(m), "klare Mitteilung, führt zu den Mitgliedern, im Protokoll");
assert.ok(/\.\.\.\(\(await ichInProbe\(ich\)\) \? \{ probe: true \} : \{\}\) \}\);/.test(srv), "vorschlaege_liste sagt der App, dass das Mitglied in der Probephase ist");

// App: Hinweis schon vor dem Tippen – in der Liste, im Abstimmungsfenster und hinter Türchen 24
const q = app.slice(app.indexOf("let VS_PROBE = false;"), app.indexOf("async function stimme(id, wahl)"));
const hinweis = (probe, admin) => new Function("INIT", "esc", q.replace("let VS_PROBE = false;", `let VS_PROBE = ${probe};`) + "return vsProbeHinweis();")(admin ? { adminName: admin } : null, String);
assert.equal(hinweis(false, "Hansi"), "", "nicht in der Probephase → kein Hinweis");
assert.ok(hinweis(true, "Hansi").includes("Du bist noch in der Probephase") && hinweis(true, "Hansi").includes("sobald Hansi dich übernommen hat"), "Hinweis mit dem Namen des Admins");
assert.ok(hinweis(true, "").includes("sobald der Admin dich übernommen hat"), "ohne Namen: der Admin");
assert.ok(/const \{ vorschlaege, treffen, spenden: spCfg, probe \} = await api\("vorschlaege_liste"\);\n\s*VS_PROBE = !!probe;/.test(app) && /\$\("vorschlagListe"\)\.innerHTML = vsProbeHinweis\(\) \+/.test(app), "Liste");
assert.ok(/if \(v\.status === "offen" && VS_PROBE\) f\.querySelector\("\.info-gross"\)\?\.insertAdjacentHTML\("beforebegin", vsProbeHinweis\(\)\);/.test(app), "Abstimmungsfenster");
assert.ok(/if \(VS_PROBE\) \{ ziel\(\)\.innerHTML = vsProbeHinweis\(\); return; \}/.test(app), "Türchen 24");
console.log("probe-stimme: ok");
