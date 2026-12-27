// KC-CLUB-WEIHNACHTSKRIPPE (Wunsch Hansi 24.12.2026: „Für morgen beim Start der Club-App die Szene Jesu Geburt … Oben leuchtet der Stern mit dem Schweif“
// – „Bild lasse ich bauen von ChatGPT. Soll am 25. den Baum ersetzen“ – „Ich finde es minimal zu dunkel“). Aufruf: node tests/weihnachtskrippe.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), html = seiteText();
const k = app.slice(app.indexOf("// ---------- KC-CLUB-WEIHNACHTSKRIPPE"), app.indexOf("// ---------- KC-CLUB-WEIHNACHTSTAFEL"));
assert.ok(k.length > 3000, "Krippen-Block vorhanden");
assert.ok(fs.existsSync(new URL("../weihnachtskrippe.webp", import.meta.url)) && /const KRIPPE = \{ bild: "weihnachtskrippe\.webp", stern: \[\d+, \d+\], kind: \[\d+, \d+\] \};/.test(k), "Bild von Hansi, Lage von Stern und Krippe");
assert.ok(/const krTag = \(b = akBerlin\(akJetzt\(\)\)\) => b\.m === 12 && b\.t === 25;/.test(k), "nur am 25.12.");
// am 25.12. statt des Baums: beim Start, beim Antippen des kleinen Baums, in der Admin-Vorschau
assert.ok(/if \(baum\) \(krTag\(b\) \? krZeigen : ftTag\(b\) \? ftZeigen : wbZeigen\)\(\(\) => \{ karteMerken\(\); if \(karte\) wkZeigen\(t\); else if \(!t\) wkZeigen\(b\.t\); \}\); else \{ karteMerken\(\); wkZeigen\(t\); \}/.test(app), "Start: Krippe ersetzt den Baum, die Karte folgt wie bisher");
assert.ok(/\(krTag\(\) \? krZeigen : ftTag\(\) \? ftZeigen : wbZeigen\)\(null, true\);/.test(app) && /\(t === 25 \? krZeigen : t === 26 \? ftZeigen : wbZeigen\)\(\(\) => wkZeigen\(t, true\), true\);/.test(app), "Kopf-Baum und Vorschau");
// Ablauf: dunkel → Stern zieht herein → Licht, Musik, Gruß; Bedienung wie beim Baum
assert.ok(/el\.className = "wb wb-aus " \+ z\.klasse;/.test(k) && /klasse: "kr"/.test(k) && /ablauf: \(\{ el, spaeter, hell \}\) => \{ spaeter\(600, \(\) => el\.classList\.add\("kr-kommt"\)\); spaeter\(3900, hell\); \}/.test(k) && /const hell = \(\) => \{ el\.classList\.remove\("wb-aus"\); el\.classList\.add\("wb-an"\);/.test(k), "dunkel, Stern kommt, dann Licht");
assert.ok(/gruss: nachgeholt \? "Gesegnete Weihnachtszeit" : "Frohe und gesegnete Weihnachten", lied: KR_LIED, bass: KR_BASS, schlag: 0\.34,/.test(k) && /<b>\$\{esc\(z\.gruss\)\}\$\{vn \? ", " \+ esc\(vn\) : ""\}!<\/b>/.test(k) && /melodieSpielen\(z\.lied, \{[^}]*klang: "spieluhr", begleitung: z\.bass \}\)/.test(k), "Gruß mit Vornamen, Lied als Spieluhr");
assert.ok(/if \(heute\.m === 12\) localStorage\.setItem\(WBAUM\.key, wbMerk\(heute\)\);/.test(k) && /el\.dataset\.vollfenster = "";/.test(k) && /const ende = setTimeout\(zu, WBAUM\.dauer \* 1000\);/.test(k), "Merker, Zurück-Taste und 20 Sekunden wie beim Baum");
assert.ok(/const ohne = \(\) => \{ if \(entschieden\) return; entschieden = true; wbZeigen\(danach, vorschau\); \};/.test(k) && /function krZeigen\(danach, vorschau = false\) \{[\s\S]{0,700}szeneZeigen\(\{ bild: KRIPPE\.bild,/.test(k), "ein gemeinsamer Rahmen (szeneZeigen); lädt das Bild nicht → der Baum");
// Lied „Ihr Kinderlein, kommet“ (4.155.0, Hansi: „Dazu muss ein anderes Lied“): Auftakt + 16 Takte zu 4 Achteln, zweimal; Begleitung gleich lang
const rechnen = new Function(k.slice(k.indexOf("const KR_T ="), k.indexOf("const KR_STERN")) + "; return { KR_LIED, KR_BASS, KR_VERS };")();
const summe = (l) => l.reduce((n, e) => n + e[1], 0);
assert.equal(summe(rechnen.KR_VERS), 64, "ein Durchgang = 64 Achtel");
assert.ok(summe(rechnen.KR_LIED) === 128 && summe(rechnen.KR_BASS) === 128 && rechnen.KR_LIED.every((e) => e[0] === 0 || (e[0] > 200 && e[0] < 800)), "Melodie zweimal, Begleitung passt");
assert.ok(/Ihr Kinderlein, kommet/.test(k) && !/Stille Nacht/.test(k), "das gewünschte Lied");
assert.ok(/\.wb\.kr\.kr-kommt \.kr-stern \{ opacity: 1; transform: none; \}/.test(html) && /\.wb\.kr\.wb-an \.kr-strahl \{ opacity: 1;/.test(html) && /\.wb\.kr \.wb-rahmen img \{ transition: filter 1\.8s; filter: brightness\(1\.22\)/.test(html), "Stern, Lichtstrahl, Bild leicht aufgehellt");
assert.ok(/weihnachtskrippe: "/.test(app), "Spurname");
// KC-CLUB-WEIHNACHTSKRIPPE-NACHHOLEN (4.156.0, Hansi: „Was machen wir mit denen, die sich über Weihnachten nicht reinwählen?“ → „Ja so bauen“)
{ const f = new Function("akBerlin", "akJetzt", "localStorage", k.slice(k.indexOf("const krTag ="), k.indexOf("const KR_T =")) + "; return { krTag, krSaison, krNachholTag, krGesehen, KR_KEY };");
  const lager = {}, r = f(() => null, () => null, { getItem: (n) => lager[n] ?? null });
  const tag = (j, m, t) => ({ j, m, t });
  for (const [b, soll] of [[tag(2026, 12, 24), false], [tag(2026, 12, 25), false], [tag(2026, 12, 26), false], [tag(2026, 12, 27), true], [tag(2026, 12, 31), true], [tag(2027, 1, 1), true], [tag(2027, 1, 6), true], [tag(2027, 1, 7), false], [tag(2027, 12, 20), false]])
    assert.equal(r.krNachholTag(b), soll, `Nachhol-Tag ${b.t}.${b.m}.`);
  assert.ok(r.krSaison(tag(2027, 1, 3)) === 2026 && r.krSaison(tag(2026, 12, 28)) === 2026, "Januar zählt zur Saison davor");
  assert.equal(r.krGesehen(tag(2027, 1, 3)), false); lager[r.KR_KEY] = "2026";
  assert.ok(r.krGesehen(tag(2027, 1, 3)) && r.krGesehen(tag(2026, 12, 29)) && !r.krGesehen(tag(2027, 12, 27)), "gesehen gilt für die Saison, nächstes Jahr wieder neu"); }
assert.ok(/const nachhol = krNachholTag\(b\) && !krGesehen\(b\) && !gsFaellig\(\) && !gsHeuteGezeigt\(\);/.test(app) && /if \(!karte && !baum && !nachhol\) return;/.test(app)
  && /if \(nachhol\) return krZeigen\(\(\) => \{ karteMerken\(\); if \(karte\) wkZeigen\(t\); else if \(!t && baum\) wkZeigen\(b\.t\); \}\);/.test(app), "verpasste Krippe wird nachgeholt – statt des nachgeholten Baums");
assert.ok(/localStorage\.setItem\(KR_KEY, String\(krSaison\(heute\)\)\);/.test(k) && /nachgeholt = !vorschau && !krTag\(heute\)/.test(k) && /weihnachtskrippe_nachgeholt: "/.test(app), "Merker je Saison, eigener Text und Spurname beim Nachholen");
// 4.158.0 Fund Hansi 25.12.2026 (Bildschirmfoto Verlauf: „weihnachtskarte_25“ stand als roher Name da): die Grußkarten der Feiertage haben lesbare Namen
for (const t of [24, 25, 26, 27, 28]) assert.ok(new RegExp(`weihnachtskarte_${t}: "[^"]*Grußkarte`).test(app), "Verlauf: Name für die Grußkarte am " + t + ".12.");
assert.ok(/if \(!vorschau\) spur\("weihnachtskarte_" \+ tag\);/.test(app), "Spur der Grußkarte je Tag");
// KC-CLUB-WEIHNACHTSBILD-ABBRUCH (4.168.0, Hansi 25.12.2026: Anne flog mit „Zurück“ aus der Krippe – danach galt sie als gesehen)
assert.equal((app.match(/fertig = true; merken\(\); uhren\.forEach/g) || []).length, 2, "Baum und Krippe/Festtafel: gesehen erst am Ende");
assert.equal((app.match(/const nochmal = !vorschau && wbZweiterAnlauf\(\); if \(nochmal\) merken\(\);/g) || []).length, 2, "zweiter Anlauf: gleich gemerkt, keine Schleife");
assert.equal((app.match(/if \(nochmal\) frei\(\);/g) || []).length, 2, "zweiter Anlauf: „Weiter“ sofort frei");
{ const lager = {}, tag = (t) => ({ j: 2026, m: 12, t }), q = app.slice(app.indexOf("const WB_ANLAUF_KEY"), app.indexOf("function wbZeigen("));
  const f = new Function("localStorage", "akBerlin", "akJetzt", q + "; return wbZweiterAnlauf;")({ getItem: (n) => lager[n] ?? null, setItem: (n, w) => { lager[n] = w; } });
  assert.deepEqual([f(tag(25)), f(tag(25)), f(tag(26)), f(tag(26))], [false, true, false, true], "je Tag genau ein zweiter Anlauf"); }
console.log("weihnachtskrippe: ok");
