// KC-CLUB-GLUECKSSCHWEIN (Hansi 27.12.2026, Bild geschickt: „Wer Neujahr die App öffnet, könnte dieses Glücksschwein bekommen mit oben Name und einem
// Spruch“ → „Ja so bauen und einspielen, Neujahrskarte danach behalten und den Spruch C“). Aufruf: node tests/gluecksschwein.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), css = lies("gestaltung.css");
const k = app.slice(app.indexOf("// ---------- KC-CLUB-GLUECKSSCHWEIN"), app.indexOf("// ---------- KC-CLUB-WEIHNACHTSGRUSS (Wunsch Hansi 22.12.2026"));
assert.ok(k.length > 2500, "Block vorhanden");
const bild = new URL("../gluecksschwein.webp", import.meta.url);
assert.ok(fs.existsSync(bild) && fs.statSync(bild).size < 300000 && !lies("sw.js").includes("gluecksschwein.webp") && lies("tools/cloudflare/paket-bauen.mjs").includes('"gluecksschwein.webp"'), "Bild von Hansi, klein, nur bei Bedarf geladen, im Cloudflare-Paket");
// Spruch C mit dem neuen Jahr, oben „Hallo <Vorname>!“, Unterschrift
const r = new Function("KR_T", "jwTeile", "localStorage", k.slice(k.indexOf("const GS ="), k.indexOf("// Steht das Glücksschwein")) + "; return { GS, GS_SCHRITT, gsSpruch, GS_LIED, GS_BASS, gsHeute, gsHeuteGezeigt };");
const lager = {}, g = r({ c4: 261.63, d4: 293.66, e4: 329.63, f4: 349.23, g4: 392 }, () => ({ j: 2027, m: 1, t: 1 }), { getItem: (n) => lager[n] ?? null });
assert.equal(g.gsSpruch(2027), "Unser Rezept für 2027: ganz viel Glück, eine große Portion Gesundheit und immer nette Leute am Tisch.", "Spruch C");
assert.ok(/<div class="gs-spruch"><b>Hallo\$\{vn \? " " \+ esc\(vn\) : ""\}!<\/b><span>\$\{esc\(gsSpruch\(jahr\)\)\}<\/span><em>Dein Köcheclub Werne<\/em><\/div>/.test(k), "Name oben, Spruch, Unterschrift");
// vier Raketen, dann hell – vor „Weiter“ (8 s); Musik: 2 × 8 Takte, Begleitung gleich lang
assert.ok(g.GS.raketen.length === 4 && 700 + 4 * g.GS_SCHRITT + 150 < 8000 && /rk\.forEach\(\(r, i\) => spaeter\(700 \+ i \* GS_SCHRITT,/.test(k) && /el\.classList\.add\("gs-fest"\); hell\(\);/.test(k), "Raketen nacheinander, dann strahlt das Bild");
const summe = (l) => l.reduce((n, e) => n + e[1], 0);
assert.ok(summe(g.GS_LIED) === 128 && summe(g.GS_BASS) === 128 && g.GS_LIED.every((e) => e[0] > 200 && e[0] < 800), "Melodie und Begleitung gleich lang");
assert.ok(/szeneZeigen\(\{ bild: GS\.bild, klasse: "gs",/.test(k) && /spur: "gluecksschwein",/.test(k) && /gluecksschwein: "🐷/.test(app), "gemeinsamer Rahmen, Spurname");
// Wann: am 1.1. (und nachträglich bis 6.1.) VOR der Neujahrskarte, die bleibt; nie am selben Tag die nachgeholte Krippe
assert.ok(/if \(ph === "neujahr" \|\| ph === "nachtraeglich"\) return gsZeigen\(\(\) => jwZeigen\(jwPhase\(jwTeile\(\)\) \|\| ph\)\);/.test(app), "erst das Glücksschwein, dann die Neujahrskarte");
assert.ok(/function gsFaellig\(b = jwTeile\(\)\) \{ const ph = jwPhase\(b\); return \(ph === "neujahr" \|\| ph === "nachtraeglich"\) && meldungAn\("a_advent"\) && jwAn\(\) && !jwGesehen\(ph, b\); \}/.test(k), "fällig wie die Neujahrskarte (auch abschaltbar)");
assert.ok(/const nachhol = krNachholTag\(b\) && !krGesehen\(b\) && !gsFaellig\(\) && !gsHeuteGezeigt\(\);/.test(app), "keine nachgeholte Krippe am Tag des Glücksschweins");
assert.equal(g.gsHeuteGezeigt(), false); lager[g.GS.key] = "2027-1-1"; assert.equal(g.gsHeuteGezeigt(), true); assert.equal(g.gsHeuteGezeigt({ j: 2027, m: 1, t: 2 }), false, "am nächsten Tag darf die Krippe wieder");
// Vorschau für den Admin, Aussehen
assert.ok(/\["schwein", "🐷 Glücksschwein \+ Neujahr \(1\.1\.\)"\]/.test(app) && /if \(b\.dataset\.jwv === "schwein"\) return gsZeigen\(\(\) => jwZeigen\("neujahr", "neujahr"\), true\);/.test(app), "Admin-Vorschau");
assert.ok(/\.wb\.gs \.wb-rahmen \{[^}]*aspect-ratio: 2 \/ 3;/.test(css) && /\.gs-rakete\.an i::after \{ animation: gs-platz/.test(css) && /\.wb\.wb-aus \.gs-spruch \{ opacity: 0;/.test(css) && /\.wb\.gs \.wb-text \{ display: none; \}/.test(css), "ganzes Bild, Raketen, Spruch erst mit dem Licht");
console.log("gluecksschwein: ok");
