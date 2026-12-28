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
const es = server.slice(server.indexOf("async function erstattungEinreichen(ich: Ich, p: any) {"), server.indexOf("// ---------- 4.114.0 KC-CLUB-FAHRT-AUTO"));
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

// 4.23.0 KC-CLUB-ERSTATTUNG-NACHSENDEN: Admin schickt eine nicht verschickte Antragsmail einmal nach – gleiche Quelle wie beim Einreichen
{
  const buero = fs.readFileSync(new URL("../teile/buero.js", import.meta.url), "utf8");
  assert.equal((server.match(/await erstattungAntragMail\(/g) || []).length, 2, "Einreichen und Nachsenden nutzen dieselbe Mail-Quelle");
  const ns = server.slice(server.indexOf('case "erstattung_mail_nachsenden": {'), server.indexOf("// ----- KC-CLUB-AENDERUNG (2.22.7)"));
  assert.match(ns, /^\s*nurAdmin\(ich\);/m, "nur Admin");
  assert.match(ns, /if \(a\.status !== "eingereicht"\) throw/, "nur offene Anträge");
  assert.match(ns, /if \(Number\(a\.versand\?\.gesendet\) > 0\) throw/, "schon verschickt → kein Doppel");
  assert.match(ns, /`club-erstattung:\$\{a\.id\}:nachgesendet`, \{ cc, bcc \}, \{ pflicht: true \}\)/);
  assert.match(ns, /protokoll\(ich\.person_id, "erstattung_mail_nachgesendet"/);
  assert.match(server, /mailFehlt: !!x\.versand && !\(Number\(x\.versand\.gesendet\) > 0\)/, "Eingangskorb kennt fehlende Mail");
  assert.match(buero, /x\.mailFehlt && ICH\?\.admin \? `<button class="knopf haupt" data-fn="ekErstNachsenden\('\$\{x\.id\}'\)">📨 Antragsmail nachschicken<\/button>`/, "Knopf nur für Admin");
  assert.match(buero, /api\("erstattung_mail_nachsenden", \{ id \}/);
  console.log("erstattung-nachsenden ok");
}
