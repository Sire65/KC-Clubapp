// KC-CLUB-SILVESTER-SCHOENER (Hansi 31.12.2026: „Die Disco an Silvester und das Feuerwerk sieht nicht gut aus. Die Spiegelkugel und Spot sollen tiefer
// und besser zu sehen sein. Und erst ab 16.00 Uhr aktivieren. Das Feuerwerk muss besser sein und auch in der Mitte, nicht nur am Rand“ + „evtl. noch
// einen kurzen Laser-Effekt“). Statische Prüfung (offline).
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8");
const app = programmText(), sz = lies("teile/szenen.js"), css = lies("gestaltung.css");

// Disco zu Silvester: am 31.12. erst ab 16 Uhr deutscher Zeit, der 1.1. ganztags
assert.ok(/DISCO_SILVESTER_AB = 16/.test(app), "ab 16 Uhr");
assert.ok(/if \(jahreszeitArt\(d\) === "silvester"\) return !\(HW_TAG\.format\(d\)\.slice\(5\) === "12-31" && berlinStunde\(d\) < DISCO_SILVESTER_AB\);/.test(app), "31.12. vor 16 Uhr keine Disco");
// Kugel im Kopf tiefer und größer, mit Lichthof und Spots schon beim Tanzen; Bühne („Nur Musik hören“) bleibt bei der alten Lage
assert.ok(/function discoMalen\(c, D, w, h, k, T, a = 1, o = \{\}\)/.test(sz) && /ky = o\.kugelY \?\? 14 \* k, kr = o\.kugelR \?\? 10 \* k/.test(sz), "Lage und Größe einstellbar, Standard wie bisher oben");
assert.ok(/discoMalen\(c, F\.ds, JZB\.w, JZB\.h, JZB\.k, JZB\.T, 1, \{ kugelY: JZB\.h \* \.24, kugelR: 18 \* JZB\.k \}\)/.test(sz), "im Kopf tiefer und größer");
assert.ok(/discoMalen\(c, DISCO_B\.D, w, h, k, DISCO_B\.T\);/.test(sz), "Bühne unverändert");
assert.ok(/createRadialGradient\(kx, ky, kr \* \.6, kx, ky, kr \* 2\.4\)/.test(sz) && /if \(tanz\) \{ c\.save\(\); c\.globalCompositeOperation = "lighter"; \/\/ Spots/.test(sz), "Lichthof + Spots");
// Laser: zwei kurze Einsätze je Lauf
const laser = new Function(sz.match(/const DISCO_LASER = [^;]+;/)[0] + " return DISCO_LASER;")();
assert.ok(laser.length === 2 && laser.every(([a, b]) => b - a === 5 && a > 4 && b < 38), "zweimal 5 Sekunden, während getanzt wird und vor dem Nebel");
assert.ok(/for \(const \[von, bis\] of DISCO_LASER\) \{ if \(t < von \|\| t > bis\) continue;/.test(sz), "Laser nur in seinen Zeiten");
// Feuerwerk: eigene Fläche über dem Kopf, Tippen geht hindurch, Raketen abwechselnd Mitte und Seiten, hört auf, wenn die Schicht weg ist
const f = app.slice(app.indexOf("function jzFeuerwerk(h)"), app.indexOf("function jahreszeitUmschalten("));
assert.ok(/\.hero > \.jz-fw \{[^}]*pointer-events: none;[^}]*z-index: 6;/.test(css), "über den Karten, Tippen geht hindurch");
assert.ok(/const mitte = n\+\+ % 2 === 0, x = w \* \(mitte \? \.3 \+ Math\.random\(\) \* \.4 :/.test(f), "jede zweite Rakete in der Mitte");
assert.ok(/if \(!cv\.isConnected\) return;/.test(f) && /if \(document\.hidden \|\| aktuelleAnsicht !== "start" \|\| jetzt - letzt < 32\) return;/.test(f), "läuft nur, solange der Kopf zu sehen ist; höchstens ~30 Bilder/Sek.");
assert.ok(/funken\.length < 320/.test(f), "Obergrenze für Funken");
assert.ok(/h\.querySelector\("\.jz-fw"\)\?\.remove\(\);/.test(app) && /if \(art === "silvester"\) try \{ if \(jzFeuerwerk\(h\)\) s\.remove\(\); \}/.test(app), "wird mit der Schicht weggeräumt; Emoji nur noch als Ersatz");
// KC-CLUB-DISCO-STROBO (Hansi 31.12.2026: „nur kurz, nicht zu oft, nicht zusammen mit Laser“ → „vor Nebel, Schalter an, trotzdem laufen“)
{
  const von = sz.indexOf("const DISCO_STROBO = "), bis = sz.indexOf("}", sz.indexOf("function discoStrobo(t)")) + 1;
  const S = new Function(sz.slice(von, bis).replace(/const discoStroboAn[^\n]*\n/, "") + " return { discoStrobo, DISCO_STROBO, DISCO_STROBO_HZ, DISCO_STROBO_HELL };")();
  const nebel = new Function("return " + sz.match(/DISCO_NEBEL = (\[[^\]]+\])/)[1])();
  assert.deepEqual(S.DISCO_STROBO, [35, 37], "einmal je Lauf, 2 Sekunden");
  assert.ok(laser.every(([a, b]) => b <= S.DISCO_STROBO[0] || a >= S.DISCO_STROBO[1]), "nie zusammen mit dem Laser");
  assert.ok(S.DISCO_STROBO[1] <= nebel[0], "vor dem Nebel");
  assert.ok(S.DISCO_STROBO_HZ <= 3 && S.DISCO_STROBO_HELL <= .5, "höchstens 3 Blitze je Sekunde, kein Vollweiß");
  let blitze = 0, vorher = 0; for (let t = 0; t < 60; t += .01) { const x = S.discoStrobo(t); if (x > 0 && vorher <= 0) blitze++; vorher = x; if (t < 35 || t >= 37.001) assert.equal(x, 0, `außerhalb aus (${t.toFixed(2)})`); }
  assert.equal(blitze, 6, "6 Blitze in 2 Sekunden");
  assert.ok(/const sb = discoStroboAn\(\) \? discoStrobo\(t\) : 0;/.test(sz) && /einst\("discoStrobo", true\)/.test(sz), "Schalter, ab Werk an");
  const html = lies("index.html"); assert.ok(/id="setDiscoStrobo"[^>]*onchange="einstellung\('discoStrobo', this\.checked\)"/.test(html) && /\$\("setDiscoStrobo"\)\.checked = einst\("discoStrobo", true\)/.test(app), "Schalter in den Einstellungen");
}
console.log("silvester-schoener: ok");
