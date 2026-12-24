// 4.136.0 KC-CLUB-KOPF-WEIHNACHTSBAUM (Wunsch Hansi 23.12.2026): ab 24.12. 00:01 Uhr steht statt des Adventsgestecks ein kleiner geschmückter
// Weihnachtsbaum im Kopf, bis 6.1. Aufruf: node tests/kopf-weihnachtsbaum.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { programmText } from "./programm.mjs";

const app = programmText(), ix = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const stueck = (name) => { const a = app.indexOf(`function ${name}(`); assert.ok(a >= 0, name); return app.slice(a, app.indexOf("\n}\n", a) + 2); };
const { kbZeit, agAdvent, kbSvg } = new Function("kbJetzt", stueck("kbZeit") + "\n" + stueck("agAdvent") + "\n" + stueck("kbSvg") + "\nreturn { kbZeit, agAdvent, kbSvg };")(() => new Date());
const t = (s) => new Date(s);
// Zeitregeln (Wanduhr Deutschland)
assert.equal(kbZeit(t("2026-12-23T23:59:00")), false, "23.12.: noch kein Baum");
assert.equal(kbZeit(t("2026-12-24T00:00:59")), false, "24.12. 00:00 Uhr: noch kein Baum");
assert.equal(kbZeit(t("2026-12-24T00:01:00")), true, "24.12. 00:01 Uhr: Baum");
assert.equal(kbZeit(t("2026-12-31T12:00:00")), true, "Silvester: Baum");
assert.equal(kbZeit(t("2027-01-06T23:59:00")), true, "6.1.: Baum");
assert.equal(kbZeit(t("2027-01-07T00:00:00")), false, "7.1.: Baum weg");
assert.equal(kbZeit(t("2026-11-29T12:00:00")), false, "Advent: kein Baum");
// Gesteck endet genau dann, wenn der Baum kommt – nie beides, nie nichts
assert.equal(agAdvent(t("2026-12-23T23:59:00")), 4, "23.12.: Gesteck mit 4 Kerzen");
assert.equal(agAdvent(t("2026-12-24T00:00:30")), 4, "24.12. 00:00 Uhr: noch Gesteck");
assert.equal(agAdvent(t("2026-12-24T00:01:00")), 0, "24.12. 00:01 Uhr: Gesteck weg");
assert.equal(agAdvent(t("2026-12-24T18:00:00")), 0, "Heiligabend abends: kein Gesteck");
// Der Baum: Stern, 14 Lichter, 6 Kugeln, 8 Funkel-Sterne – reine Zeichnung, kein Bild
const svg = kbSvg(84);
assert.equal((svg.match(/class="kb-licht"/g) || []).length, 14, "14 Lichter");
assert.equal((svg.match(/class="kb-funke"/g) || []).length, 8, "8 Funkel-Sterne");
assert.ok(/class="kb-stern"/.test(svg) && (svg.match(/fill="url\(#kb[RO]\)"/g) || []).length === 6 && !/<image|href=/.test(svg), "Stern, 6 Kugeln, kein Bild zum Laden");
// Anzeige: derselbe Schalter wie das Gesteck, deutsche Zeit, Live-Wechsel, Vorschau
const z = stueck("agZeigen");
assert.ok(/vorschau === "baum" \|\| \(!vorschau && agAn\(\) && kbZeit\(d\)\)/.test(z) && /h\.querySelector\("\.kb-baum"\)\?\.remove\(\)/.test(z), "Baum nur mit Schalter an; alter Baum wird entfernt");
assert.ok(/new Date\(d\.getFullYear\(\), 11, 24, 0, 1, 0\) - d/.test(z) && /KB\.uhr = setTimeout\(\(\) => agZeigen\(\)/.test(z), "offene App wechselt um 00:01 Uhr von selbst");
assert.ok(/timeZone: "Europe\/Berlin"/.test(stueck("kbJetzt")) && /akJetzt\(\)/.test(stueck("kbJetzt")), "deutsche Zeit, nicht die Handy-Zeitzone");
assert.ok(/function kbVorschau\(\) \{ zeige\("start"\);/.test(app) && /onclick="kbVorschau\(\)"/.test(ix), "Vorschau-Knopf unter ⚙️");
assert.ok(/Adventsgesteck und 🎄 Weihnachtsbaum/.test(ix), "Schalter nennt beides");
// Stil: blockiert nichts, steht still bei „Bewegung reduzieren“ und ohne Animationen
assert.ok(/\.kb-baum \{ position: absolute;[^}]*pointer-events: none;/.test(ix), "Tippen geht durch den Baum");
assert.ok(/prefers-reduced-motion: reduce\) \{ \.kb-licht, \.kb-schein, \.kb-funke, \.kb-stern, \.kb-sternschein \{ animation: none; \}/.test(ix) && /:root\.ohne-anim :is\(\.kb-licht, \.kb-schein, \.kb-funke, \.kb-stern, \.kb-sternschein\) \{ animation: none; \}/.test(ix), "ruhig bei „weniger Bewegung“");
// 4.136.0 KC-CLUB-WEIHNACHTSGRUSS-PULS-BLEIBT: die beiden Tasten pulsieren, bis gewählt ist – keine Pause nach 45 s Ruhe
assert.ok(!/kc-ruhe \.wg-puls/.test(ix) && /\.wg-puls \{ animation: wgPuls 2s ease-in-out infinite;/.test(ix) && /\.wg-puls2 \{ animation-delay: 1s; \}/.test(ix), "Pulsieren läuft durch, abwechselnd");
console.log("kopf-weihnachtsbaum: ok");
// 4.146.0 KC-CLUB-KOPF-BAUM-TIPP (Hansi 24.12.2026: „wenn man oben im Kopf rechts auf den Tannenbaum tippt, der große Weihnachtsbaum mit Musik kommt“)
{ const fs2 = await import("node:fs"); const a2 = fs2.readFileSync(new URL("../app.js", import.meta.url), "utf8"), i2 = fs2.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const t = a2.slice(a2.indexOf("function kbTipp(e) {"), a2.indexOf("function agZeigen(vorschau) {"));
  if (!/<button type="button" class="kb-tipp" onclick="kbTipp\(event\)"/.test(a2)) throw new Error("Tipp-Fläche am kleinen Baum fehlt");
  if (!/if \(drunter && !drunter\.closest\("\.kb-baum"\)\) return drunter\.click\(\);/.test(t)) throw new Error("Knöpfe unter dem Baum (Tag/Nacht, Aktualisieren, Lämpchen) müssen weiter erreichbar sein");
  if (!/if \(\$\("wbSchicht"\)\) return;/.test(t) || !/\(krTag\(\) \? krZeigen : ftTag\(\) \? ftZeigen : wbZeigen\)\(null, true\);/.test(t)) throw new Error("großer Baum als Vorschau (kein Merker, keine Karte danach), nicht doppelt");
  if (!/\.kb-tipp \{ position: absolute; inset: 0; pointer-events: auto;/.test(i2)) throw new Error("Tipp-Fläche nicht antippbar");
  console.log("kopf-weihnachtsbaum: Tipp ok"); }
// 4.147.0 KC-CLUB-WEIHNACHTSBAUM-FEE (Hansi 24.12.2026: Baum erst dunkel, die Fee sagt „Hallo <Vorname>“, berührt ihn – Lichter an, „Frohe Weihnachten, <Vorname>“)
{ const fs3 = await import("node:fs"); const a3 = fs3.readFileSync(new URL("../app.js", import.meta.url), "utf8"), i3 = fs3.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const w = a3.slice(a3.indexOf("function wbZeigen(danach, vorschau = false) {"), a3.indexOf("// ---------- KC-CLUB-WEIHNACHTSGRUSS (Wunsch Hansi 22.12.2026"));
  const muss = (ok, was) => { if (!ok) throw new Error("Weihnachtsbaum-Fee: " + was); };
  muss(/el\.className = "wb wb-aus";/.test(w), "Baum startet dunkel");
  muss(/<div class="fee wb-fee" aria-hidden="true">\$\{typeof FEE_SVG === "string" \? FEE_SVG : ""\}<div class="wb-blase">Hallo\$\{vn \? " " \+ esc\(vn\) : ""\}! ✨<\/div>/.test(w), "die Fee der App grüßt mit Vornamen");
  muss(/<b>Frohe Weihnachten\$\{vn \? ", " \+ esc\(vn\) : ""\}!<\/b>/.test(w), "Gruß mit Vornamen");
  muss(/el\.classList\.remove\("wb-aus"\); el\.classList\.add\("wb-an"\);/.test(w) && /spaeter\(5200, anzuenden\);/.test(w), "Berührung schaltet die Lichter an");
  // 4.149.0 KC-CLUB-WEIHNACHTSBAUM-FEENSTAUB (Hansi 24.12.2026): von links, wartet, berührt gezielt → Feenstaub → heller Blitz → Lichter; hinaus nach rechts mit Glitzerspur
  muss(/spaeter\(700, \(\) => fee\?\.classList\.add\("da"\)\); spaeter\(3600, \(\) => fee\?\.classList\.add\("zaubert"\)\); spaeter\(4500, \(\) => el\.classList\.add\("wb-staubt"\)\); spaeter\(5200, anzuenden\);/.test(w), "Reihenfolge: herein, warten, berühren, Feenstaub, dann Licht");
  muss(/<div class="wb-staub" aria-hidden="true">\$\{staub\}<\/div>/.test(w) && /Array\.from\(\{ length: 30 \}/.test(w) && /<div class="wb-hell" aria-hidden="true"><\/div>/.test(w), "Feenstaub und heller Blitz");
  muss(/spaeter\(8200, \(\) => \{[\s\S]{0,200}fee\?\.classList\.add\("weg"\);[\s\S]{0,700}p\.className = "wb-spur";/.test(w), "Fee verliert beim Wegfliegen Feenstaub");
  muss(/\.wb \.wb-fee \{ position: absolute; left: -45%;/.test(i3) && /\.wb \.wb-fee\.weg \{ left: 118%;/.test(i3), "kommt von links, fliegt nach rechts hinaus");
  muss(/\.wb\.wb-staubt \.wb-staub i \{ animation: wb-staub/.test(i3) && /\.wb\.wb-an \.wb-hell \{ animation: wb-hell/.test(i3), "Staub und Blitz");
  // 4.150.0 KC-CLUB-WEIHNACHTSBAUM-FEE-IMMER (Fund Hansi 24.12.2026: „Nein, hat sich nix geändert. Kein Blitz, kein Staub“ – Handy mit „Bewegungen reduzieren“)
  muss(!/prefers-reduced-motion: reduce\) \{[^\n]*(wb-staub|wb-hell|wb-blitz|\.wb \.wb-fee)/.test(i3) && !/ruhig\(\)/.test(w), "Fee, Staub und Blitz laufen auch bei „Bewegungen reduzieren“");
  muss(/const anzuenden = \(\) => \{[\s\S]{0,200}if \(!lied\) \{ if \(einst\("ton", true\)\) \{ musikAn\(\);/.test(w), "Musik beginnt mit den Lichtern");
  muss(/uhren\.forEach\(clearTimeout\);/.test(w), "„Weiter“ räumt die Zeitgeber der Fee ab");
  muss(/function wbMerk\(b = akBerlin\(akJetzt\(\)\)\) \{ return b\.t <= 26 \? `\$\{b\.j\}-12-\$\{b\.t\}` : String\(b\.j\); \}/.test(a3) && /localStorage\.setItem\(WBAUM\.key, wbMerk\(\)\)/.test(a3), "24.–26.12. je einmal am Tag");
  muss(/\.wb\.wb-aus \.wb-rahmen img \{ filter: brightness\(\.38\) saturate\(\.45\); \} \.wb\.wb-aus \.wb-funken \{ opacity: 0; \} \.wb\.wb-aus \.wb-text \{ opacity: 0;/.test(i3), "dunkel: Bild abgedunkelt, keine Lichter, kein Gruß");
  console.log("kopf-weihnachtsbaum: Fee ok"); }
