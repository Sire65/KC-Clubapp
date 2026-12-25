// KC-CLUB-WEIHNACHTSTAFEL (Hansi 24.12.2026: „Können wir für den zweiten Weihnachtstag noch ein weiteres Bild erstellen“ → Vorschlag Festtafel → Bild
// geschickt → „Dann mach, dass die Fee von Kerze zu Kerze schwebt und anzündet“). Aufruf: node tests/weihnachtstafel.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), html = seiteText();
const k = app.slice(app.indexOf("// ---------- KC-CLUB-WEIHNACHTSTAFEL"), app.indexOf("// ---------- KC-CLUB-WEIHNACHTSGRUSS (Wunsch Hansi 22.12.2026"));
assert.ok(k.length > 2500, "Festtafel-Block vorhanden");
assert.ok(fs.existsSync(new URL("../weihnachtstafel.webp", import.meta.url)) && fs.statSync(new URL("../weihnachtstafel.webp", import.meta.url)).size < 300000 && !lies("sw.js").includes("weihnachtstafel.webp"), "Bild von Hansi, klein, nur am Tag geladen");
assert.ok(/const ftTag = \(b = akBerlin\(akJetzt\(\)\)\) => b\.m === 12 && b\.t === 26;/.test(k), "nur am 26.12.");
assert.ok(/szeneZeigen\(\{ bild: TAFEL\.bild, klasse: "ft",/.test(k) && /gruss: "Guten Appetit und einen schönen 2\. Weihnachtstag", lied: FT_LIED, bass: FT_BASS,/.test(k), "gemeinsamer Rahmen, Gruß, Lied");
assert.ok(/merken: \(\) => \{ try \{ localStorage\.setItem\(WBAUM\.key, wbMerk\(heute\)\); \} catch \(e\) \{ stillFehler\(e\); \} spur\("weihnachtstafel"\); \}/.test(k) && /weihnachtstafel: "/.test(app), "zählt wie der Baum als gesehen; Spurname");
// fünf Kerzen, die Fee zündet sie nacheinander an, danach wird es hell und die Fee fliegt hinaus
const r = new Function("akBerlin", "akJetzt", "KR_T", k.slice(k.indexOf("const TAFEL ="), k.indexOf("function ftZeigen")) + "; return { TAFEL, FT_LIED, FT_BASS, FT_SCHRITT };")
  (() => null, () => null, { c4: 261.63, d4: 293.66, e4: 329.63, f4: 349.23, g4: 392, a4: 440, h4: 493.88, c5: 523.25 });
assert.ok(r.TAFEL.kerzen.length === 5 && r.TAFEL.kerzen.every(([x, y], i, l) => x > 0 && x < 100 && y > 15 && y < 40 && (!i || x > l[i - 1][0])), "fünf Kerzen von links nach rechts");
assert.ok(/class="fee wb-fee ft-fee" aria-hidden="true">\$\{typeof FEE_SVG === "string" \? FEE_SVG : ""\}/.test(k), "die Fee der App");
assert.ok(/flammen\.forEach\(\(f, i\) => \{ spaeter\(1800 \+ i \* FT_SCHRITT, \(\) => \{ f\.classList\.add\("an"\);/.test(k) && /if \(i \+ 1 < flammen\.length\) spaeter\(1800 \+ i \* FT_SCHRITT \+ 220, \(\) => zu\(i \+ 1\)\);/.test(k), "Kerze an, dann schwebt die Fee zur nächsten");
assert.ok(/spaeter\(letzte \+ 300, hell\);/.test(k) && /fee\.style\.left = "118%";/.test(k) && 1800 + 4 * r.FT_SCHRITT + 300 < 8000, "hell vor „Weiter“ (8 s), Fee fliegt nach rechts hinaus");
const summe = (l) => l.reduce((n, e) => n + e[1], 0);
assert.ok(summe(r.FT_LIED) === 128 && summe(r.FT_BASS) === 128 && r.FT_LIED.every((e) => e[0] > 200 && e[0] < 800), "„O du fröhliche“: 16 Takte, Begleitung gleich lang");
assert.ok(/\.ft-flamme\.an \{ opacity: 1; transform: none;/.test(html) && /\.wb\.ft\.wb-an \.ft-dampf i \{ animation: ft-dampf/.test(html) && /\.wb \.ft-fee \{[^}]*transition: left/.test(html), "Flammen, Dampf, Fee");
assert.ok(/t === 26 \? "🕯️ Festtafel"/.test(app), "Admin-Vorschau");
console.log("weihnachtstafel: ok");
