// 4.164.0 KC-CLUB-WEIHNACHTSGRUSS-PLURAL (Wunsch Hansi 25.12.2026): Taste „Plural“ – alle Sprüche als „Wir … euch“; drei Karten-Tasten pulsieren einzeln.
// Aufruf: node tests/weihnachtsgruss-plural.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), css = fs.readFileSync(new URL("../gestaltung.css", import.meta.url), "utf8");
const teil = app.slice(app.indexOf("const WG_SPRUECHE = {"), app.indexOf("let WG = null;"));
const welt = (WG) => { const feld = { value: WG.eigen }; let gezeichnet = 0;
  const w = new Function("WG", "$", "wgZeichnen", "wgText", `${teil}\nreturn { WG_SPRUECHE, WG_SPRUECHE_WIR, WG_SPRUECHE_NEUJAHR, WG_SPRUECHE_NEUJAHR_WIR, wgSpruchListe, wgPluralWechsel };`)(WG, () => feld, () => { gezeichnet++; }, () => (WG.eigen || "").trim() || WG.text);
  return Object.assign(w, { feld, gezeichnet: () => gezeichnet }); };
const alleSprueche = welt({ eigen: "", text: "" });
for (const [ich, wir] of [[alleSprueche.WG_SPRUECHE, alleSprueche.WG_SPRUECHE_WIR], [alleSprueche.WG_SPRUECHE_NEUJAHR, alleSprueche.WG_SPRUECHE_NEUJAHR_WIR]]) { // 4.172.0: auch die Neujahrs-Sprüche
assert.deepEqual(Object.keys(wir), Object.keys(ich), "gleiche Gruppen");
for (const g of Object.keys(ich)) { assert.equal(wir[g].length, ich[g].length, g + ": zu jedem Spruch einer im Plural");
  for (const t of wir[g]) { assert.ok(/\b(wir|uns|unser\w*)\b/i.test(t) && /\b(euch|eure?\w*)\b/i.test(t), "Absender und Empfänger im Plural: " + t);
    assert.ok(!/\b(ich|mich|mir|mein\w*|du|dich|dir|dein\w*)\b/i.test(t), "keine Einzahl: " + t); assert.ok(t.length <= 400); } }
}
const { WG_SPRUECHE: ich, WG_SPRUECHE_WIR: wir } = alleSprueche;
{ const WG = { plural: false, text: ich.lustig[0], eigen: ich.lustig[0] }, w = welt(WG);
  w.wgPluralWechsel(false); assert.equal(w.gezeichnet(), 0, "schon gewählte Seite: nichts passiert");
  w.wgPluralWechsel(true); assert.equal(WG.plural, true); assert.equal(WG.eigen, wir.lustig[0]); assert.equal(w.feld.value, wir.lustig[0], "gewählter Spruch wird umgeschrieben"); assert.equal(w.gezeichnet(), 1);
  w.wgPluralWechsel(false); assert.equal(WG.eigen, ich.lustig[0], "und wieder zurück"); }
{ const WG = { plural: false, text: ich.kurz[0], eigen: "Mein eigener Gruß" }, w = welt(WG); w.wgPluralWechsel(true); assert.equal(WG.eigen, "Mein eigener Gruß", "Selbstgeschriebenes bleibt"); }
{ const WG = { plural: false, text: "", eigen: "" }, w = welt(WG); w.wgPluralWechsel(true); assert.equal(WG.eigen, "", "ohne Spruch nichts vorbelegt"); assert.equal(w.wgSpruchListe(), w.WG_SPRUECHE_WIR); }
assert.ok(/id="wgPlural"/.test(app) && /\[false, "👤 Ich → dir", "Einzahl"\], \[true, "👥 Wir → euch", "Plural"\]/.test(app) && /onclick="wgPluralWechsel\(\$\{p\}\)" aria-pressed="\$\{!!WG\.plural === p\}"/.test(app) && /\.wg-umschalter button\.an \{ background: #e6b93f;/.test(css) && /id: "weihnachtsgruss_plural"/.test(app), "Umschalter mit zwei Seiten (4.165.0) und Hilfethema");
assert.ok(/@keyframes wgPulsDrei \{ 0%, 25%, 100% \{ transform: scale\(1\)/.test(css) && /\.wg-puls3 \{ animation: wgPulsDrei 4s/.test(css) && /\.wg-puls3b \{ animation-delay: 1s; \} \.wg-puls3c \{ animation-delay: 2s; \} \.wg-puls3d \{ animation-delay: 3s; \}/.test(css), "vier Tasten (4.172.0) nacheinander, nie zwei zugleich");
assert.ok(/\.wg-puls3 \{ animation-name: wgPulsDreiRuhig; \}/.test(css) && /:root\.ohne-anim \.wg-puls3, \.wg-grau \.wg-puls3 \{ animation: none; \}/.test(css), "ruhig bei „Bewegung reduzieren“, aus ohne Animationen");
console.log("weihnachtsgruss-plural: ok");
