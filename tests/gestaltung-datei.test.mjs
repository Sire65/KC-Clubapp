// KC-CLUB-GESTALTUNG-DATEI (KC-CLUB-TEILE Stufe 7): die Gestaltung steht in gestaltung.css, Seite und Service Worker kennen genau diese Fassung (nie Mischstand, Regel 16)
import assert from "node:assert/strict"; import fs from "node:fs"; import { createHash } from "node:crypto"; import { seiteText } from "./seite.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const seite = lies("index.html"), css = lies("gestaltung.css"), sw = lies("sw.js");
const sri = "sha384-" + createHash("sha384").update(css).digest("base64"), adresse = "gestaltung.css?h=" + sri.slice(7, 23).replace(/\+/g, "-").replace(/\//g, "_");
assert.ok(seite.includes(`<link rel="stylesheet" id="gestaltung" href="${adresse}" integrity="${sri}">`), "index.html: Fingerabdruck passt nicht – node tools/teile-pruefsumme.mjs ausführen");
assert.ok(sw.includes(`const GESTALTUNG = "${adresse}";`), "sw.js: Fingerabdruck passt nicht – node tools/teile-pruefsumme.mjs ausführen");
assert.ok(!/<style[\s>]/.test(seite), "neue Gestaltung gehört in gestaltung.css, nicht in index.html");
assert.ok(!/<\/?style|<!--/.test(css), "reines CSS");
assert.ok(seite.indexOf('id="gestaltung"') < seite.indexOf('href="magazin/premium.css"') && seite.indexOf('href="magazin/premium.css"') < seite.indexOf("</head>"), "Reihenfolge: Gestaltung, dann Magazin");
assert.ok(seite.indexOf("function gestaltungNeu(") < seite.indexOf('id="gestaltung" href'), "Rückfall steht vor dem Laden");
for (const m of css.matchAll(/url\(\s*["']?([^"')]+)/g)) if (!/^(data:|#|%23)/.test(m[1])) assert.ok(fs.existsSync(new URL("../" + m[1], import.meta.url)), `Bild aus gestaltung.css fehlt: ${m[1]}`);
assert.ok(seiteText().includes(css) && seiteText().length > seite.length + css.length - 400, "Prüfhilfe setzt die Gestaltung ein");
// Service Worker: beim Einrichten dabei, aus dem Speicher der alten Version übernehmen, genau diese Adresse, offline nie „ungefähr“
const w = new Function(sw.slice(0, sw.indexOf("self.addEventListener(\"install\"")) + ";return { DATEIEN, istGestaltung };")();
assert.ok(w.DATEIEN.includes(adresse), "im Speicher der Version");
const u = (a) => new URL("https://x.test/KC-Clubapp/" + a);
assert.ok(w.istGestaltung(u(adresse)) && !w.istGestaltung(u("gestaltung.css?h=alt")) && !w.istGestaltung(u("gestaltung.css")), "nur die passende Fassung");
assert.match(sw, /u\.startsWith\("teile\/"\) \|\| u === GESTALTUNG\n\s*\? caches\.match\(u\)/);
assert.match(sw, /ignoreSearch: [^}]*!url\.pathname\.endsWith\("\/gestaltung\.css"\)/);
assert.equal(sw.match(/t\.includes\(GESTALTUNG\)/g).length, 2, "Seite wird nur mit passender Gestaltung gemerkt");
console.log(`OK – Gestaltung in gestaltung.css (${Math.round(css.length / 1024)} KB), index.html nur noch ${Math.round(seite.length / 1024)} KB`);
