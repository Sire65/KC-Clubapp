// KC-CLUB-HOERNCHEN „🐿️ Streifenhörnchen“ (Konzept docs/KONZEPT_STREIFENHOERNCHEN.md, Entscheidungen Hansi 11.12.2026):
// Nuss-Rechnung, eine Tageszählung mit dem Garten, füttern nur mit 3 Nüssen, verschenken nur Clubleitung, erst nur Admin, sparsam, Bild und Teil vorhanden.
import { seiteText } from "./seite.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
const srv = fs.readFileSync("supabase/functions/kc-club/index.ts", "utf8"), app = fs.readFileSync("app.js", "utf8"), hz = fs.readFileSync("teile/hoernchen.js", "utf8");
const gt = fs.readFileSync("teile/garten.js", "utf8"), mig = fs.readFileSync("supabase/migrations/20261211_kc_club_hoernchen.sql", "utf8");

// 1) Nuss-Rechnung (Server): je 30 Tage, je Tat, je Geschenk 3 Nüsse; minus Startabzug und Gefüttertes; ohne Spalten → null
const koerper = srv.match(/function hoernchenAus\(g: any\) \{\n([\s\S]*?)\n\}/)[1].replace(/: (any|string)\b/g, "");
const aus = new Function("g", "HOERNCHEN_TAGE", "HOERNCHEN_NUESSE", koerper);
const n = (g) => aus({ taten: [], nuss_basis: 0, nuss_geschenkt: 0, nuss_gefuettert: 0, ...g }, 30, 3);
assert.deepEqual([0, 29, 30, 59, 60, 95].map((tage) => n({ tage }).nuesse), [0, 0, 3, 3, 6, 9], "je 30 Tage dabei 3 Walnüsse");
assert.equal(n({ tage: 30, nuss_gefuettert: 3 }).nuesse, 0, "nach dem Füttern sind es 3 weniger");
assert.equal(n({ tage: 10, taten: ["rezept"] }).nuesse, 3, "besondere Tat (wie im Garten) → 3 Walnüsse");
assert.equal(n({ tage: 10, nuss_geschenkt: 2 }).nuesse, 6, "Geschenk der Clubleitung → je 3 Walnüsse");
assert.equal(n({ tage: 400, nuss_basis: 12 }).nuesse, 3, "lange dabei: zum Start einmal 3, nicht alle verpassten");
assert.equal(n({ tage: 10, nuss_gefuettert: 9 }).nuesse, 0, "nie weniger als 0");
assert.equal(n({ tage: 45 }).naechste, 60, "nächste Nüsse bei 60 Tagen");
assert.equal(n({ tage: 10, taten: ["neujahr-2027"] }).nuesse, 0, "4.175.0: Neujahrstütchen ist keine besondere Tat");
assert.equal(aus({ tage: 90, taten: [] }, 30, 3), null, "Migration noch nicht eingespielt → kein Hörnchen, sonst nichts anders");
assert.ok(/const HOERNCHEN_TAGE = 30, HOERNCHEN_NUESSE = 3;/.test(srv), "30 Tage, 3 Nüsse (Antwort Hansi 1)");

// 2) Eine Tageszählung für Garten und Hörnchen (KICC-Regel 3: vorhandenen Kern nutzen) – garten_tag zählt jeden Tag nur einmal
assert.ok(/const gd = await gartenDarf\(ich\);\n\s*if \(!gd && !\(a === "garten_tag" && hz\)\) throw/.test(srv), "garten_tag auch mit Hörnchen-Freigabe, sonst nichts vom Garten");
assert.ok(/\.\.\.\(hz \? \{ hoernchen: hoernchenAus\(g\) \} : \{\}\)/.test(srv), "Nüsse kommen mit garten_tag (keine eigene Start-Abfrage)");
assert.ok(/if \(!g\.letzter_tag \|\| g\.letzter_tag < heute\)/.test(srv), "Server zählt jeden Tag nur einmal");
assert.ok(/if \(mitNuss\) \(zeile as any\)\.nuss_basis = Math\.max\(0, Math\.floor\(tage \/ HOERNCHEN_TAGE\) - 1\)/.test(srv), "neue Zeile: einmal 3 Nüsse");
assert.ok(/if \("hoernchen" in r && typeof hoernchenMerken === "function"\) hoernchenMerken\(r\.hoernchen\)/.test(gt), "Garten-Teil reicht die Nüsse weiter");

// 3) Füttern und Verschenken
const fall = srv.match(/case "hoernchen_fuettern": case "hoernchen_schenken": \{[\s\S]*?\n      \}\n/)[0];
assert.ok(/if \(!\(await hoernchenDarf\(ich\)\)\) throw/.test(fall), "nur mit Freigabe");
assert.ok(/if \(h\.nuesse < HOERNCHEN_NUESSE\) throw new Fehler\("Du hast gerade keine 3 Walnüsse im Vorrat\.", 409\)/.test(fall), "füttern nur mit 3 Nüssen");
assert.ok(/nuss_gefuettert: h\.gefuettert \+ HOERNCHEN_NUESSE/.test(fall), "füttern zählt 3 Nüsse");
assert.ok(/if \(!ich\.vorstand\) throw new Fehler\("Nüsse verschenken kann nur die Clubleitung\.", 403\)/.test(fall), "verschenken nur Clubleitung (Antwort Hansi 3)");
assert.ok(/pid === ich\.person_id/.test(fall) && /\.eq\("org_id", ORG\)\.eq\("active", true\)/.test(fall), "nicht an sich selbst, nur aktive Mitglieder");
assert.ok(!/senden\(|webpush/i.test(fall), "kein Push");

// 4) Erst nur Admin; Kachel nur mit Freigabe; Aushilfen dürfen füttern (gleich in App und Server)
assert.ok(/hoernchen: \{ t: "🐿️ Streifenhörnchen", [^}]*standard: "admin" \}/.test(srv), "Freigabe Standard nur Admin");
assert.ok(/\{ id: "hoernchen", sym: "🐿️", t: "Streifenhörnchen",[^\n]*nur: \(\) => frei\("hoernchen"\) \}/.test(app), "Kachel nur mit Freigabe");
const zugangLinie = /\n    "hoernchen_fuettern", \/\/ KC-CLUB-HOERNCHEN/;
assert.ok(zugangLinie.test(app) && zugangLinie.test(srv), "Aushilfen: hoernchen_fuettern in App und Server");
assert.ok(/aushilfe: \[[^\]]*"hoernchen"/.test(app), "Kachel auch für Aushilfen");

// 5) Sparsam: Teil nur laden, wenn heute nicht geholt oder neue Nüsse; Karte je neue Nüsse einmal
assert.ok(/if \(c\?\.tag === heuteIso\(\) && !\(c\.h\?\.nuesse >= 3 && c\.h\.nuesse > \(Number\(c\.gemeldet\) \|\| 0\)\)\) return;/.test(app), "heute geholt, nichts Neues → nichts laden");
assert.ok(/if \(h\.nuesse < 3 \|\| h\.nuesse <= \(Number\(c\.gemeldet\) \|\| 0\)\) return;/.test(hz) && /hoeGemeldet\(h\.nuesse\)/.test(hz), "Karte nur bei neuen Nüssen");
assert.ok(/hoeGemeldet\(r\.hoernchen\?\.nuesse \|\| 0\)/.test(hz), "nach dem Füttern kommt die nächste Runde wieder als Karte");

// 6) Entscheidungen: Kopfbild + Bühne (2), 5–20 s (4), Ton nur mit Ton an (5), ruhig ohne Bewegung
assert.ok(/const warten = 5000 \+ Math\.random\(\) \* 15000;/.test(hz), "5 bis 20 Sekunden");
assert.ok(/#v-start \.hero/.test(hz) && /el\.onclick = \(e\) => \{ e\.stopPropagation\(\); weg\(\); hoernchenBuehne\(true, vorschau\); \}/.test(hz), "läuft im Kopfbild, antippen öffnet die Bühne");
assert.ok(/function hoeKnabbern\(\) \{\n  if \(!einst\("ton", true\)\) return;/.test(hz), "Knabbern nur mit Ton an");
assert.ok(/if \(hoeRuhig\(\) \|\| \(!held && !vorschau\)\) return hoernchenBuehne\(true, vorschau\)/.test(hz), "ohne Bewegung gleich die Bühne");
assert.ok(/Hast du was zu essen für mich\?/.test(hz), "die Frage des Hörnchens");
assert.ok(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(hz), "nichts aus dem Netz");

// 7) Bild, Teil-Liste, Service Worker, Migration nur additiv
const bild = fs.readFileSync("bilder/streifenhoernchen.webp");
assert.equal(bild.subarray(0, 4).toString(), "RIFF"); assert.equal(bild.subarray(8, 12).toString(), "WEBP"); assert.ok(bild.length < 60000, "Bild klein");
assert.ok(/hoernchen: \{ einstieg: \["hoernchenTag", "hoernchenBuehne", "hoernchenSchenken", "hoernchenVorschau"\], sri: "sha384-/.test(app) && /hoernchen: "[\w-]{16}"/.test(fs.readFileSync("sw.js", "utf8")));
assert.ok(!/create table|drop |disable row level security|grant /i.test(mig.replace(/^--.*$/gm, "")), "Migration: nur Spalten, nichts an Rechten/RLS");
assert.equal((mig.match(/add column if not exists nuss_\w+ integer not null default 0 check/g) || []).length, 3, "drei Zähler, wiederholbar");
console.log("hoernchen: ok");

// Vorschau + Schalter unter ⚙️ → ✨ Effekte (Wunsch Hansi 11.12.2026: „als Vorschau auch unter Effekte zu sehen und einschaltbar“)
const html = seiteText();
assert.match(html, /id="hoeZeile" hidden[\s\S]*?onclick="hoernchenVorschau\(\)"[\s\S]*?id="setHoernchen"[^>]*einstellung\('hoernchen', this\.checked\)/, "Effekte-Zeile mit Vorschau-Knopf und Häkchen");
assert.match(app, /\$\("setHoernchen"\)\.checked = einst\("hoernchen", true\); \$\("hoeZeile"\)\.hidden = !frei\("hoernchen"\)/, "Zeile nur sichtbar, wenn freigegeben");
assert.match(app, /"hoernchenVorschau"\]/, "Einstieg im Teile-Lader");
assert.match(app, /frei\("hoernchen"\) && einst\("hoernchen", true\)\) setTimeout\(hoernchenPruefen/, "abgeschaltet: kommt nicht mehr von selbst");
assert.match(hz, /function hoernchenVorschau\(\)/);
assert.match(hz, /if \(HOE\.vorschau\) h = \{ \.\.\.HOE_PROBE \}/, "Vorschau mit Spiel-Zahlen");
assert.match(hz, /if \(HOE\.vorschau\) r = \{ hoernchen:[^\n]*\n\s*else \{ try \{ r = await api\("hoernchen_fuettern"\)/, "Vorschau füttert ohne Server");
assert.match(hz, /const leitung = !HOE\.vorschau &&/, "Vorschau ohne Verschenken");
console.log("✓ hoernchen: Vorschau + Schalter unter Effekte");
