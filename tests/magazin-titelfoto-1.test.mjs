// KC-CLUB-MAGAZIN-TITELFOTO-1 (Hansi 21.12.2026: Titelfoto Nr. 1 = Hintergrundbild der TV-Präsentation, „Altes Rathaus und St. Christophorus, KI-generiert“;
// „C mit noch glätten und optimieren und in der App mit Originalfoto“): App zeigt das farbige Bild, Heft/Druck die tintensparende Bleistiftzeichnung.
// Aufruf: node tests/magazin-titelfoto-1.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8");
const teil = lies("teile/magazin.js"), html = seiteText();
for (const b of ["magazin/titel/nr01-rathaus-werne.webp", "magazin/titel/nr01-rathaus-werne-zeichnung.webp"]) {
  const st = fs.statSync(new URL("../" + b, import.meta.url)); assert.ok(st.size > 20000 && st.size < 300000, "Bild vorhanden und klein genug: " + b);
  assert.equal(fs.readFileSync(new URL("../" + b, import.meta.url)).subarray(8, 12).toString(), "WEBP", "WebP: " + b);
}
assert.ok(teil.includes(`titelbild: "magazin/titel/nr01-rathaus-werne.webp", titelbildDruck: "magazin/titel/nr01-rathaus-werne-zeichnung.webp",`), "Nr. 1: Foto + Druckfassung");
assert.ok(teil.includes(`titelbildText: "Altes Rathaus und St.-Christophorus-Kirche – KI-generiert"`), "kleine Bildzeile mit KI-Hinweis");
// App: farbiges Original nur am Bildschirm, Zeichnung nur auf Papier (Heft entfernt .mag-nur-bildschirm, #druck blendet um)
assert.ok(/<img class="mag-nur-bildschirm" src="\$\{esc\(heft\.titelbild\)\}"/.test(teil) && /<img class="mag-nur-druck" src="\$\{esc\(heft\.titelbildDruck\)\}"/.test(teil), "zwei Fassungen");
assert.ok(/heft\.titelbildDruck \? /.test(teil) && /: `<img src="\$\{esc\(heft\.titelbild\)\}"/.test(teil), "ohne Druckfassung wie bisher ein Bild");
assert.ok(teil.includes('.mag-nur-bildschirm, .mag-platz, .mag-offen, .mag-leer").forEach((e) => e.remove())') && teil.includes(".hs .mag-nur-druck { display: inline !important; }"), "Heft: nur die Zeichnung");
// Quelle des Fehlers „beide Bilder in der App“: .bl-inhalt img { display: block } war stärker als .mag-nur-druck
assert.ok(html.includes(".mag-nur-druck, .bl-inhalt .mag-nur-druck { display: none; } #druck .mag-nur-druck { display: inline; } #druck .mag-nur-bildschirm { display: none; }"), "Druckfassung in der App verborgen");
console.log("magazin-titelfoto-1: ok");
