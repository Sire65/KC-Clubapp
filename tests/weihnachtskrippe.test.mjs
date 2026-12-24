// KC-CLUB-WEIHNACHTSKRIPPE (Wunsch Hansi 24.12.2026: „Für morgen beim Start der Club-App die Szene Jesu Geburt … Oben leuchtet der Stern mit dem Schweif“
// – „Bild lasse ich bauen von ChatGPT. Soll am 25. den Baum ersetzen“ – „Ich finde es minimal zu dunkel“). Aufruf: node tests/weihnachtskrippe.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), html = lies("index.html");
const k = app.slice(app.indexOf("// ---------- KC-CLUB-WEIHNACHTSKRIPPE"), app.indexOf("// ---------- KC-CLUB-WEIHNACHTSGRUSS (Wunsch Hansi 22.12.2026"));
assert.ok(k.length > 3000, "Krippen-Block vorhanden");
assert.ok(fs.existsSync(new URL("../weihnachtskrippe.webp", import.meta.url)) && /const KRIPPE = \{ bild: "weihnachtskrippe\.webp", stern: \[\d+, \d+\], kind: \[\d+, \d+\] \};/.test(k), "Bild von Hansi, Lage von Stern und Krippe");
assert.ok(/const krTag = \(b = akBerlin\(akJetzt\(\)\)\) => b\.m === 12 && b\.t === 25;/.test(k), "nur am 25.12.");
// am 25.12. statt des Baums: beim Start, beim Antippen des kleinen Baums, in der Admin-Vorschau
assert.ok(/if \(baum\) \(krTag\(b\) \? krZeigen : wbZeigen\)\(\(\) => \{ if \(karte\) wkZeigen\(t\); else if \(!t\) wkZeigen\(b\.t\); \}\); else wkZeigen\(t\);/.test(app), "Start: Krippe ersetzt den Baum, die Karte folgt wie bisher");
assert.ok(/\(krTag\(\) \? krZeigen : wbZeigen\)\(null, true\);/.test(app) && /\(t === 25 \? krZeigen : wbZeigen\)\(\(\) => wkZeigen\(t, true\), true\);/.test(app), "Kopf-Baum und Vorschau");
// Ablauf: dunkel → Stern zieht herein → Licht, Musik, Gruß; Bedienung wie beim Baum
assert.ok(/el\.className = "wb wb-aus kr";/.test(k) && /spaeter\(600, \(\) => el\.classList\.add\("kr-kommt"\)\);/.test(k) && /spaeter\(3900, \(\) => \{ el\.classList\.remove\("wb-aus"\); el\.classList\.add\("wb-an"\);/.test(k), "dunkel, Stern kommt, dann Licht");
assert.ok(/<b>Frohe und gesegnete Weihnachten\$\{vn \? ", " \+ esc\(vn\) : ""\}!<\/b>/.test(k) && /melodieSpielen\(KR_LIED, \{[^}]*klang: "spieluhr", begleitung: KR_BASS \}\)/.test(k), "Gruß mit Vornamen, „Stille Nacht“ als Spieluhr");
assert.ok(/localStorage\.setItem\(WBAUM\.key, wbMerk\(\)\)/.test(k) && /el\.dataset\.vollfenster = "";/.test(k) && /const ende = setTimeout\(zu, WBAUM\.dauer \* 1000\);/.test(k), "Merker, Zurück-Taste und 20 Sekunden wie beim Baum");
assert.ok(/const ohne = \(\) => \{ if \(entschieden\) return; entschieden = true; wbZeigen\(danach, vorschau\); \};/.test(k), "lädt das Bild nicht → der Baum");
// Lied: Achtel-Längen ergeben volle 6/8-Takte, Begleitung gleich lang
const rechnen = new Function(k.slice(k.indexOf("const KR_T ="), k.indexOf("const KR_STERN")) + "; return { KR_LIED, KR_BASS };")();
const lang = rechnen.KR_LIED.reduce((n, x) => n + x[1], 0);
assert.ok(lang % 6 === 0 && rechnen.KR_LIED.every((x) => x[0] === 0 || (x[0] > 200 && x[0] < 800)) && rechnen.KR_BASS.length * 3 === lang, "Melodie in ganzen Takten, Begleitung passt: " + lang);
assert.ok(/\.wb\.kr\.kr-kommt \.kr-stern \{ opacity: 1; transform: none; \}/.test(html) && /\.wb\.kr\.wb-an \.kr-strahl \{ opacity: 1;/.test(html) && /\.wb\.kr \.wb-rahmen img \{ transition: filter 1\.8s; filter: brightness\(1\.22\)/.test(html), "Stern, Lichtstrahl, Bild leicht aufgehellt");
assert.ok(/weihnachtskrippe: "/.test(app), "Spurname");
console.log("weihnachtskrippe: ok");
