// 4.138.0 KC-CLUB-WEIHNACHTSKARTE-ZOOM (Wunsch Hansi 23.12.2026: „In Weihnachtskarten eine Zoom-Funktion“): Karte antippen → Großansicht,
// zwei Finger ziehen / Doppeltipp / − ＋, ohne Server. Aufruf: node tests/weihnachtskarte-zoom.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), ix = seiteText();
const teil = app.slice(app.indexOf("// 4.138.0 KC-CLUB-WEIHNACHTSKARTE-ZOOM"), app.indexOf('const wgNurEmpfang = () => ICH?.zugang === "gast";'));
assert.ok(teil.length > 2000, "Baustein vorhanden");
// Rechenkern: Grenzen und „Punkt bleibt unter dem Finger“ – aus dem Programm herausgelöst und ausgeführt
const kern = new Function(`${teil.match(/const WGZ = \{[^\n]*\};/)[0]}\n${teil.match(/function wgGrossGrenze\([\s\S]*?\n\}/)[0]}\n${teil.match(/const wgGrossUm = [^\n]*;/)[0]}\nreturn { WGZ, wgGrossGrenze, wgGrossUm };`)();
const { wgGrossGrenze: g, wgGrossUm: um, WGZ } = kern;
assert.deepEqual([WGZ.min, WGZ.max, WGZ.doppelt], [1, 4, 2.5], "100 % bis 400 %, Doppeltipp 250 %");
assert.deepEqual(g(0.3, 50, 50, 360, 400, 390, 700), { s: 1, x: 0, y: 0 }, "nie kleiner als 100 %, bei 100 % nicht verschiebbar");
assert.equal(g(9, 0, 0, 360, 400, 390, 700).s, 4, "nie größer als 400 %");
assert.deepEqual(g(2, 999, -999, 360, 400, 390, 700), { s: 2, x: 165, y: -50 }, "verschieben nur, soweit die Karte übersteht");
assert.deepEqual(g(2, 10, 0, 360, 300, 390, 700), { s: 2, x: 10, y: 0 }, "ragt die Karte in der Höhe nicht über, bleibt sie dort mittig");
assert.deepEqual(g(NaN, NaN, undefined, 360, 400, 390, 700), { s: 1, x: 0, y: 0 }, "kaputte Werte → Grundstellung");
{ // Punkt c der Bühne zeigt vor und nach dem Zoomen auf dieselbe Kartenstelle q: c = v + s·q
  const s = 1.4, n = 3.1, v = 22, c = -80, q = (c - v) / s, v2 = um(s, n, c, v);
  assert.ok(Math.abs(v2 + n * q - c) < 1e-9, "der Punkt unter dem Finger bleibt stehen");
  assert.equal(um(2, 2, 37, 11), 11, "gleiche Stufe → keine Verschiebung");
}
// Großansicht: eigene Schicht (kein .blatt), Schrift-Zoom aus, Bedienung auch ohne Geste, Schließen räumt auf
assert.ok(/el\.id = "wgGross"; el\.className = "wgz"; el\.dataset\.pinch = "";/.test(teil) && !/className = "[^"]*blatt/.test(teil), "eigene Schicht mit data-pinch, kein .blatt");
assert.ok(/role", "dialog"/.test(teil) && /aria-label", "Karte vergrößert"/.test(teil) && /class="wgz-stufe" aria-live="polite"/.test(teil), "als Dialog benannt, Stufe wird angesagt");
assert.ok(/data-z="-" aria-label="Kleiner">−</.test(teil) && /data-z="\+" aria-label="Größer">＋</.test(teil) && /data-z="zu">✕ Schließen</.test(teil), "Knöpfe − ＋ ✕");
assert.ok(/addEventListener\("pointerdown"/.test(teil) && /addEventListener\("pointermove"/.test(teil) && /addEventListener\("pointercancel", los\)/.test(teil) && /addEventListener\("wheel"/.test(teil), "Finger, Maus und Mausrad");
assert.ok(/jetzt - letzterTipp < 320\) \{ letzterTipp = 0; zoomen\(WGZ\.s > 1 \? 1 : WGZ\.doppelt/.test(teil), "Doppeltipp: 100 % ↔ 250 %");
assert.ok(/if \(e\.key === "Escape"\) \{ e\.preventDefault\(\); wgGrossZu\(\); \}/.test(teil) && /new CloseWatcher\(\)/.test(teil), "Esc und Handy-Zurück schließen nur die Großansicht");
assert.ok(/function wgGrossZu\(\) \{[\s\S]*w\?\.destroy\(\)[\s\S]*removeEventListener\("keydown", WGZ\.taste, true\)[\s\S]*el\.remove\(\)/.test(teil), "Schließen räumt Wächter, Tasten und Schicht ab");
assert.ok(!/api\(|spur\(|localStorage|fetch\(/.test(teil), "kein Server, keine Spur, kein Merker");
// Stellen: empfangene Karte, Wandkarte, Vorschau, Kartenauswahl – kleine Karten und Karten in Knöpfen öffnen nichts
assert.ok(/wgKarteHtml\(\{ \.\.\.g, von: g\.absender \|\| g\.von \}\)\}\$\{WG_LUPE\}/.test(app), "empfangene Karte");
assert.ok(/von: k\.absender \|\| k\.von \}\)\}\$\{WG_LUPE\}<p class="hinweis"/.test(app), "Karte von der Weihnachtswand");
assert.ok(/WG\.schritt < 5 \? "" : wgKarteHtml\(\{[^\n]*\}\) \+ WG_LUPE; \}/.test(app), "Vorschau vor dem Senden");
assert.ok(/\$\{v\.bild \? `<button type="button" class="wg-lupe-ecke" onclick="wgGrossVorlage\('\$\{v\.id\}'\)" aria-label="Karte \$\{esc\(v\.name\)\} vergrößern">🔍<\/button>` : ""\}/.test(app), "Kartenauswahl: 🔍 nur bei Bildkarten");
assert.ok(/class="wg-vorlage\$\{WG\.vorlage === v\.id \? " an" : ""\}" onclick="WG\.vorlage='\$\{v\.id\}';wgWeiter\(3\)"/.test(app), "Antippen des Bildes wählt weiter aus");
assert.ok(/k\.classList\.contains\("wgk-klein"\) \|\| k\.closest\("button, #wgGross"\)\) return;/.test(teil), "kleine Karten und Karten in Knöpfen bleiben, wie sie sind");
assert.ok(/class="wg-lupe" onclick="wgGross\(this\.previousElementSibling\)">🔍 Antippen zum Vergrößern</.test(teil), "Knopf unter der Karte (auch mit Tastatur)");
assert.ok(/try \{ wgGrossZu\(\); \} catch \(e\) \{ stillFehler\(e\); \} \/\/ 4\.138\.0/.test(app), "Zurück ohne CloseWatcher: Großansicht geht mit zu");
// Aussehen und Hilfe
assert.ok(/\.wgz \{ position: fixed; inset: 0; z-index: 9500;/.test(ix) && /\.wgz-buehne \{[^}]*touch-action: none;/.test(ix), "Schicht über den Fenstern, Gesten gehören der Bühne");
assert.ok(/:root\.ohne-anim \.wgz-karte \{ transition: none; \}/.test(ix) && /@media \(prefers-reduced-motion: reduce\) \{ \.wgz-karte \{ transition: none; \} \}/.test(ix), "ohne Übergang bei „Bewegung reduzieren“");
assert.ok(/\.wgz-leiste button \{ min-width: 52px; min-height: 48px;/.test(ix) && /\.wg-lupe-ecke \{[^}]*width: 40px; height: 40px;/.test(ix), "Knöpfe groß genug zum Treffen");
assert.ok(/\{ id: "weihnachtskarte_zoom", thema: "darstellung", sym: "🔍", t: "Weihnachtskarte vergrößern"/.test(app) && /seit: "4\.138\.0"/.test(app), "Hilfethema");
console.log("weihnachtskarte-zoom: ok");
