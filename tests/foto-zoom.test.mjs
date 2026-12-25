// KC-CLUB-FOTO-ZOOM (4.140.0, Hansi 23.12.2026: „Wo macht Textzoom und Bilderzoom Sinn?“ → Konzept → „Ja, Foto-Zoom so bauen und einspielen“):
// Fotoalbum und Chat-Fotos lassen sich vergrößern (zwei Finger, Doppeltipp, − ＋). Ein Zoom-Kern (fzAnbringen), der mit den Grenzen der
// Weihnachtskarten-Großansicht rechnet. Chat-Fotos öffnen sich direkt groß in der App. Aufruf: node tests/foto-zoom.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js") + "\n" + lies("teile/hilfetexte.js") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, html = seiteText();
const kern = app.slice(app.indexOf("function fzAnbringen("), app.indexOf("// Großansicht für Chat-Fotos (und"));
assert.ok(kern.length > 1500, "Zoom-Kern vorhanden");
// ein Kern, kein zweiter Zoom-Rechner (AGENTS Regel 3)
assert.ok(/wgGrossGrenze\(s, x, y, bild\.offsetWidth, bild\.offsetHeight, buehne\.clientWidth, buehne\.clientHeight\)/.test(kern) && /wgGrossUm\(st\.s, n, px - mx, st\.x\)/.test(kern), "rechnet mit den Grenzen der Weihnachtskarten-Großansicht");
assert.ok(/p\.length === 2\) \{/.test(kern) && /if \(st\.s > 1\) setzen\(st\.s, start\.x \+ dx, start\.y \+ dy\);/.test(kern), "zwei Finger = Zoom, ein Finger verschiebt nur vergrößert");
assert.ok(/else if \(st\.s <= 1 && Math\.abs\(dx\) > 50 && Math\.abs\(dx\) > Math\.abs\(dy\) \* 1\.5\) opt\.beiWisch\?\.\(dx < 0 \? 1 : -1\);/.test(kern), "blättern nur unvergrößert und deutlich waagerecht");
assert.ok(/if \(jetzt - letzterTipp < 320\) \{ letzterTipp = 0; zoomen\(st\.s > 1 \? 1 : WGZ\.doppelt, e\.clientX, e\.clientY\); \}/.test(kern), "Doppeltipp 100 % ↔ groß");
assert.ok(/setTimeout\(\(\) => requestAnimationFrame\(\(\) => \{ if \(letzterTipp === jetzt\) opt\.beiTipp\(\); \}\), 330\)/.test(kern), "einmal tippen wartet kurz auf einen zweiten Tipp");
assert.ok(/else mehr = true;/.test(kern) && /e\.type === "pointerup" && !mehr/.test(kern), "nach zwei Fingern zählt das Loslassen weder als Tipp noch als Wisch");
assert.ok(/buehne\.dataset\.pinch = "";/.test(kern), "„Schrift größer ziehen“ bleibt auf der Bühne aus");
// Fotoalbum
assert.ok(/<div class="fb-buehne" id="fbBuehne"><img id="fbBild" class="fz-bild"/.test(html) && !/id="fbBild"[^>]*onclick/.test(html), "Fotoalbum: Bühne, Antippen läuft über den Zoom-Kern");
assert.ok(/const FB_Z = fzAnbringen\(\$\("fbBuehne"\), \$\("fbBild"\), \{ beiTipp: \(\) => fotoDetails\(\), beiWisch: \(r\) => fotoBlaettern\(r\) \}\);/.test(app), "Fotoalbum: antippen = Details, wischen = blättern");
assert.ok(/faIndex = i; FB_Z\.zurueck\(\);/.test(app) && /\$\("fbDetails"\)\.classList\.add\("versteckt"\); FB_Z\.zurueck\(\);/.test(app), "neues Foto / Schließen → wieder 100 %");
assert.ok(!/e\.target\.id === "fbBild" \? e\.touches\[0\]\.clientX/.test(app), "alte Wisch-Erkennung ist weg (blätterte auch vergrößert)");
assert.ok(/onclick="FB_Z\.schritt\(-1\)" aria-label="Kleiner">−<\/button><button onclick="FB_Z\.schritt\(1\)" aria-label="Größer">＋/.test(html), "Knöpfe − / ＋");
// Chat-Fotos
assert.ok(/function anlageAktion\(id, name, mime\) \{\n  if \(\/\^image\\\/\/\.test\(mime \|\| ""\)\) \{[^\n]*return cftAuf\(id, name, mime\); \}/.test(app), "Foto antippen öffnet direkt die Großansicht");
assert.ok(/data-vollfenster="cftZu"/.test(app) && /function cftZu\(\) \{ clearTimeout\(CFT\.uhr\); \$\("chatFoto"\)\?\.remove\(\);/.test(app), "Zurück/Escape schließt nur die Großansicht (Vollfenster)");
assert.ok(/function cftChatFotos\(\) \{ try \{ return anlAlleListe\(CHAT\?\.id === chatId \? CHAT\.nachrichten : \[\], anlZaehlt\)\.filter\(\(x\) => anlIstBild\(x\.a\)\)/.test(app), "blättert durch die Fotos des Chats – ohne Einmal-Fotos (anlZaehlt)");
assert.ok(/function cftTeilen\(speichern\) \{ const t = ANL_T; if \(!t \|\| !\$\("chatFoto"\)\) return; cftDateiHolen\(t\); return anlageTeilen\(speichern\); \}/.test(app), "Teilen/Speichern mit der bisherigen Technik");
assert.ok(/anlageAktion\(a\.id, a\.name \|\| \(anlIstBild\(a\) \? "Foto" : "Datei"\), a\.mime \|\| ""\);/.test(app), "Medienübersicht: Fotos groß in der App statt neues Browser-Fenster");
// Darstellung und Hilfe
assert.ok(/\.fb-buehne \{ flex: 1; min-height: 0; overflow: hidden; touch-action: none;/.test(html) && /#chatFoto \{ z-index: 9400; \}/.test(html) && /prefers-reduced-motion: reduce\) \{ \.fb-buehne img \{ transition: none; \} \}/.test(html), "Bühne: eigene Gesten, über den Fenstern, ruhig bei „Bewegung reduzieren“");
assert.ok(/\{ id: "foto_zoom", thema: "darstellung", sym: "🔍", t: "Fotos vergrößern"/.test(app), "Hilfethema");
console.log("foto-zoom: alle Prüfungen bestanden");
