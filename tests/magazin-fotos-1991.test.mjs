// KC-CLUB-MAGAZIN-FOTOS-1991 (Hansi 21.12.2026: „Das einzelne bei wer kocht da. Die anderen unter Archiv. Hochzeit von Hansi und Birgit. 1991 im August.
// Die Mitglieder vom Köcheclub“): Porträt-Foto und Archiv-Beitrag in Nr. 1, Fotos ganz gezeigt (nicht beschnitten). Aufruf: node tests/magazin-fotos-1991.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const teil = fs.readFileSync(new URL("../teile/magazin.js", import.meta.url), "utf8");
const bilder = ["magazin/portraet/nr01-hansi-jung.webp", "magazin/archiv/nr01-hochzeit-hansi-birgit-1.webp", "magazin/archiv/nr01-hochzeit-hansi-birgit-2.webp"];
for (const b of bilder) {
  assert.ok(teil.includes(`"${b}"`), "eingetragen: " + b);
  const st = fs.statSync(new URL("../" + b, import.meta.url)); assert.ok(st.size > 20000 && st.size < 400000, "Bild vorhanden und klein genug: " + b);
  assert.equal(fs.readFileSync(new URL("../" + b, import.meta.url)).subarray(8, 12).toString(), "WEBP", "WebP: " + b);
}
assert.ok(/bild: "magazin\/portraet\/nr01-hansi-jung\.webp", bildText: "/.test(teil), "Porträt mit Foto und Bildzeile");
assert.ok(/archiv: \{ beitraege: \[\s*\{ marke: "Vor 35 Jahren", titel: "Hochzeit von Hansi und Birgit"/.test(teil), "Archiv-Beitrag");
assert.ok(teil.includes("Im **August 1991** haben **Hansi und Birgit** geheiratet."), "Text mit Monat und Jahr");
assert.ok(teil.includes("${(b.bilder || []).map((f) => magBildGanz(f.bild, f.text || b.titel, f.text)).join(\"\")}"), "Berichte können Fotos zeigen");
// magBildGanz: ganzes Bild, keine Beschneidung, Bildzeile
const zeile = teil.split("\n").find((z) => z.startsWith("const magBildGanz"));
const magBildGanz = new Function("esc", zeile.replace("const magBildGanz = ", "return "))((t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"));
const h = magBildGanz("a.webp", "Alt", "Zeile <b>", 340);
assert.ok(/max-height:340px/.test(h) && /height:auto/.test(h) && !/object-fit:cover/.test(h) && /<figcaption[^>]*><small><i>Zeile &lt;b><\/i>/.test(h));
assert.ok(/max-height:none/.test(magBildGanz("a.webp", "", "")) && !/figcaption/.test(magBildGanz("a.webp", "", "")));
assert.ok(teil.includes('text: "Von links: Reinhilde, Marianne, Fridbert, Ralf, Walburga, Wilfried, Roland und Heinz †"'), "Namen mit echtem Kreuz (U+2020)");
assert.ok(teil.includes("Auf dem ersten Foto fehlen **Klaus und Dieter Zander** – auf dem zweiten ist Dieter dabei."), "wer fehlt");
// 4.108.0 (Hansi: „schreibe beim zweiten Foto noch dazu, dass Dieter Zander nun auch auf dem Bild ist. Klaus Zander fotografiert wahrscheinlich gerade“)
assert.ok(teil.includes("jetzt ist auch Dieter Zander mit auf dem Bild. Klaus Zander fotografiert wahrscheinlich gerade."), "Bildzeile zweites Foto");
console.log("magazin-fotos-1991: ok");
