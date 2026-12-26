// KC-CLUB-WEIHNACHTSKARTE-MEHR (Hansi 25.12.2026: „Möchtest du die Weihnachtswand mit den Gruppenkarten ansehen? Und selber noch einen Weihnachtsgruß
// versenden? Wie können wir das ins Programm bringen, ohne aufdringlich zu sein“ → „Ja so bauen“). Aufruf: node tests/weihnachtskarte-mehr.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), html = seiteText(), srv = lies("supabase/functions/kc-club/index.ts");
const fn = app.slice(app.indexOf("function wkMehrHtml() {"), app.indexOf("function wkZeigen("));
// kein neues Fenster: zwei Knöpfe unter der Grußkarte, nur in der Weihnachtspost-Zeit, nicht für Gäste
const html1 = (zug, offen, erhalten, nurEmpfang = false) => new Function("wgOffen", "zugang", "INIT", "wgNurEmpfang", fn + "; return wkMehrHtml();")(() => offen, () => zug, { weihnachtspost: { erhalten } }, () => nurEmpfang);
assert.equal(html1("mitglied", false, []), "", "außerhalb der Weihnachtspost-Zeit nichts");
assert.equal(html1("gast", true, []), "", "nichts für Gäste");
{ const h = html1("mitglied", true, [{ wand: true }, { wand: true }, { wand: false }]);
  assert.ok(h.includes('data-wk="wand"') && h.includes('data-wk="senden"') && h.includes("hängen schon 2 Karten"), "zwei Knöpfe und die Zahl der Wand-Karten"); }
assert.ok(html1("aushilfe", true, [{ wand: true }]).includes("hängt schon 1 Karte"), "Einzahl");
assert.ok(!html1("mitglied", true, []).includes("hinweis") && html1("mitglied", true, []).includes('data-wk="wand"'), "ohne Karten keine Zeile, Knöpfe bleiben");
assert.ok(!html1("mitglied", true, [], true).includes('data-wk="senden"'), "wer nur empfängt, bekommt keinen Senden-Knopf");
assert.ok(/<button class="knopf haupt" data-w="ok">🎄 Danke, frohe Weihnachten!<\/button><\/div>\$\{wkMehrHtml\(\)\}<\/div>`, zu\);/.test(app), "„Danke“ bleibt der Hauptknopf; die neuen Knöpfe stehen darunter");
assert.ok(/data-wk="wand"\]'\)\?\.addEventListener\("click", \(\) => \{ zu\(\); spur\("weihnachtskarte_wand"\); wgWandZeigen\(\); \}\);/.test(app) && /data-wk="senden"\]'\)\?\.addEventListener\("click", \(\) => \{ zu\(\); spur\("weihnachtskarte_senden"\); wgStart\(\); \}\);/.test(app), "öffnen Wand bzw. Sende-Fenster");
assert.ok(/weihnachtskarte_wand: "/.test(app) && /weihnachtskarte_senden: "/.test(app), "Spurnamen");
// Wand geöffnet → Karten „an alle“ gelten als gesehen; Server liefert beim Start, welche Karten an der Wand hängen
assert.ok(/const neu = karten\.filter\(\(k\) => k\.neu && k\.id\)\.map\(\(k\) => k\.id\);\s*if \(neu\.length\) \{ api\("wg_gesehen", \{ ids: neu \}, \{ still: true \}\)/.test(app), "Zahl an der Kachel verschwindet nach dem Öffnen der Wand");
assert.ok(/wand: g\.an_alle === true && g\.ohne_wand !== true/.test(srv) && /select\("id,von,erstellt,gesehen_am,an_alle,ohne_wand,vorlage"\)\.eq\("an", ich\.person_id\)/.test(srv), "keine zusätzliche Abfrage beim Start");
assert.ok(/\.wk-mehr \{ display: flex;/.test(html), "Aussehen");
console.log("weihnachtskarte-mehr: ok");
