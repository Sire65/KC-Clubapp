// 4.22.0 KC-CLUB-ERSTATTUNG-PFLICHTMAIL (Hansi 07.12.2026 nach Franks Bildschirmfoto „Mail konnte nicht verschickt werden“):
// Der Erstattungsantrag IST die Mail an Kassenwart/Clubsprecher – die Meldungen-Tabelle („💶 Kasse und Abrechnung“ aus) darf ihn nicht verschlucken.
// Scheitert der Versand trotzdem, ist der Antrag gespeichert: kein Fehler (sonst Doppel-Antrag), sondern mailOffen und leerer Entwurf.
import assert from "node:assert/strict";
import fs from "node:fs";
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

// Router: pflicht überspringt nur die Meldungen-Tabelle, Stumm-Sperre bleibt
const roh = server.slice(server.indexOf("async function routerSendenRoh("), server.indexOf("const ROUTER_STUECK"));
assert.match(roh, /opt: \{ trotzStumm\?: boolean; pflicht\?: boolean \}/);
assert.match(roh, /if \(!opt\.trotzStumm && !opt\.pflicht\) \{\s*const md = meldungEntscheid/, "Tabelle gilt nicht für Pflicht-Mails");
assert.match(roh, /const stumm = opt\.trotzStumm \? new Set<string>\(\) : new Set\(\[/, "Stumm-Sperre hängt nicht an pflicht");
assert.match(server, /async function routerSenden\([^)]*opt: \{ trotzStumm\?: boolean; pflicht\?: boolean \} = \{\}\) \{\s*try \{ return await routerSendenRoh\(eventKey, personIds, vars, korrelation, kopie, opt\)/, "routerSenden reicht pflicht durch");

// Erstattung: Antrag als Pflicht-Mail, kein 502 nach dem Speichern
const es = server.slice(server.indexOf('case "erstattung_senden": {'), server.indexOf('case "meine_daten": {'));
assert.match(es, /`club-erstattung:\$\{a\.id\}`, \{ cc, bcc \}, \{ pflicht: true \}\)/, "Antragsmail ist Pflicht-Mail");
assert.ok(!/Der Antrag ist gespeichert, aber die Mail konnte nicht verschickt werden/.test(es), "kein Fehler nach dem Speichern");
assert.match(es, /\.\.\.\(versand\.gesendet \? \{\} : \{ mailOffen: true \}\)/);
assert.match(es, /protokoll\(ich\.person_id, "erstattung_mail_offen"/);
// Eingangskorb-Push und Bestätigung bleiben an der Tabelle (kein pflicht)
assert.ok(!/club-erstattung-eingang[^\n]*pflicht/.test(es) && !/club-bestaetigung-ers[^\n]*pflicht/.test(es), "nur der Antrag selbst ist Pflicht");

// App: Auszahlung und Bemerkung gehen wieder mit, mailOffen wird angezeigt
const senden = app.slice(app.indexOf("async function erstattungSenden()"), app.indexOf("function erstattungAblageFragen("));
assert.match(senden, /^\s*auszahlung: ERS\.auszahlung, bemerkung: kopie\.bemerkung, vorschuss: kopie\.vorschuss \}\);/m, "Auszahlung/Bemerkung nicht im Kommentar");
assert.match(senden, /r\.mailOffen \? `✅ Antrag über/);
assert.match(senden, /Bitte NICHT noch einmal senden/);
assert.ok(senden.indexOf("ersEntwurfMerken(true)") < senden.indexOf("r.mailOffen"), "Entwurf wird auch bei mailOffen geleert");
console.log("erstattung-pflichtmail ok");
