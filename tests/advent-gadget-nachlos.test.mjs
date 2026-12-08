// KC-CLUB-ADVENT-GADGET-NACHLOS + KC-CLUB-ADVENT-BELOHNUNG-JEDERTAG (Hansi 08.12.2026)
// 1) Nicht vergebene Gadgets (niemand hat mitgemacht) kommen am nächsten Verlosungstag zusätzlich in den Topf.
// 2) Die Dankeschön-Karte (Belohnung) erscheint in jedem Türchen-Typ, nicht nur an Süßigkeiten-Tagen.
// Aufruf: node tests/advent-gadget-nachlos.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const js = programmText(), srv = lies("supabase/functions/kc-club/index.ts");

// Reine Server-Funktionen ausführen
const teil = srv.slice(srv.indexOf("const ADVENT_GADGETS: Record"), srv.indexOf("const ADVENT_GADGET_AKK"))
  + srv.slice(srv.indexOf("const adventGadgetNaechster"), srv.indexOf("async function adventGadgetNachlos"));
const { adventGadgetNaechster, adventGadgetTopf } = new Function(stripTypeScriptTypes(teil) + "return { adventGadgetNaechster, adventGadgetTopf };")();
assert.equal(adventGadgetNaechster(3), 10); assert.equal(adventGadgetNaechster(10), 13); assert.equal(adventGadgetNaechster(13), 17);
assert.equal(adventGadgetNaechster(17), null, "nach dem letzten Verlosungstag: kein weiterer");
assert.deepEqual(adventGadgetTopf([{ tag: 3, person_id: null }, { tag: 10, person_id: "A" }], 13), [3], "nur nicht vergebene, frühere Tage");
assert.deepEqual(adventGadgetTopf([{ tag: 3, person_id: "A" }], 10), [], "vergeben → nicht im Topf");
assert.deepEqual(adventGadgetTopf([{ tag: 10, person_id: null }, { tag: 3, person_id: null }], 13), [3, 10], "ältestes zuerst");
assert.deepEqual(adventGadgetTopf([{ tag: 10, person_id: null }], 10), [], "das eigene Gadget des Tages nicht doppelt");

// Ablauf: Nachziehen direkt nach dem eigenen Zug, nur solange noch frei, ein Gewinn je Person, Glückwunsch, Merker ohne Migration
const zieh = srv.slice(srv.indexOf("async function adventGadgetsZiehen"), srv.indexOf("\n}\n", srv.indexOf("async function adventGadgetsZiehen")));
assert.ok(/da = await adventGadgetsNachziehen\(jahr, tag, alle, gewonnen, da, lesen\);/.test(zieh), "nach dem eigenen Zug nachziehen");
const nach = srv.slice(srv.indexOf("async function adventGadgetsNachziehen"), srv.indexOf("// Zieht alle fälligen Gadget-Tage"));
assert.ok(/\.update\(\{ person_id: wahl, gezogen_am: jetzt\(\) \}\)\.eq\("jahr", jahr\)\.eq\("tag", alt\)\.is\("person_id", null\)/.test(nach), "nur solange noch frei");
assert.ok(/adventGadgetWahl\(alle, gewonnen, zufallIndex\)/.test(nach) && /gewonnen\.add\(wahl\)/.test(nach) && /"23505"/.test(nach), "niemand gewinnt zweimal");
assert.ok(/adventGadgetGlueckwunsch\(wahl, alt\)/.test(nach), "Glückwunsch nennt das nachverloste Gadget");
assert.ok(/schluessel: "advent_gadget_nachlos"/.test(nach), "Merker in kc_club_konfig");
// Türchen-Stand und Liste
const fall = srv.slice(srv.indexOf('case "advent_gadget_stand"'), srv.indexOf('case "rezept_bewerten"'));
assert.ok(/zusaetzlich,/.test(fall) && /nachTag/.test(fall) && /naechster: adventGadgetNaechster\(tag\)/.test(fall), "Stand mit Topf und Nachlos");
assert.ok(/nachTag: nl\[x\.tag\]/.test(srv) && /naechster: adventGadgetNaechster\(x\.tag\)/.test(srv), "Hansis Liste");
assert.ok(/🎁 Heute zusätzlich im Topf:/.test(js) && /🎉 Nachverlost – /.test(js) && /Es bleibt im Topf und wird am <b>\$\{r\.naechster\}\. Dezember<\/b> noch einmal mit verlost\./.test(js), "Texte in der App");
assert.ok(/noch übrig – wird am \$\{x\.naechster\}\.12\. mit verlost/.test(js) && /nachverlost am \$\{x\.nachTag\}\.12\./.test(js), "Liste: übrig / nachverlost");

// Belohnung an jedem Tag, nie im falschen Türchen
assert.ok(/else if \(h\) akPreiseLaden\(n\);/.test(js), "auch an Basteln-/Spruch-/Geschichte-Tagen");
assert.ok(/\$\("akInhalt"\)\.dataset\.n = n;/.test(js) && /Number\(\$\("akInhalt"\)\.dataset\.n\) !== n\) return;/.test(js), "späte Antwort nicht im anderen Türchen");
console.log("advent-gadget-nachlos: alle Prüfungen bestanden");
