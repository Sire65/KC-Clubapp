// KC-CLUB-WEIHNACHTSGRUSS-FOTO (4.148.0, Hansi 24.12.2026: „dass man als Weihnachtsgrußkarte auch selber ein Bild wählen kann oder auch mit gerahmtem
// Hintergrund, wo man sein eigenes Bild einsetzen kann … von Kamera, aus Datei“ – „Stufe 1 … am besten mit Stufe 2 … übersichtlich und bedienerfreundlich“
// – „Zwischenschritt mit Vorlage oder eigenes Bild … die 4 Rahmen anbieten oder ohne Rahmen“). Aufruf: node tests/weihnachtsgruss-foto.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), html = seiteText(), srv = lies("supabase/functions/kc-club/index.ts"), mig = lies("supabase/migrations/20261224_kc_club_weihnachtsgruss_foto.sql");
const block = app.slice(app.indexOf("const WGF_LEER ="), app.indexOf("// 4.124.0 Fund Hansi 22.12.2026 (Outlook:"));
assert.ok(block.length > 5000, "Foto-Karten-Block vorhanden");

// Zwischenschritt: erst „Fertige Karte“ oder „Eigenes Foto“ (pulsiert, bis gewählt), dann Vorlagen ODER 4 Rahmen + „Ohne Rahmen“
assert.ok(/id="wgArt"/.test(app) && /\["vorlage", "🖼️ Fertige Karte"\], \["spruch", "✍️ Karte mit Spruch"\], \["foto", "📷 Eigenes Foto"\]\]\.filter\(/.test(app), "Auswahl Fertige Karte / Eigenes Foto");
assert.ok(/wgPuls\(i, !WG\.art\)/.test(app) && /const wgPuls = \(i, an\) => \(an \? " wg-puls3" \+ \(\["", " wg-puls3b", " wg-puls3c", " wg-puls3d"\]\[i\]/.test(app), "Knöpfe pulsieren einzeln nacheinander, bis gewählt ist");
assert.ok(/\$\("wgVorlagen"\)\.innerHTML = !WG\.art \? "" : WG\.art === "foto" \?/.test(app), "ohne Wahl keine Karten; bei Foto die Rahmen");
assert.ok(/onclick="wgFotoAuf\('\$\{r\.id\}'\)"/.test(app) && /onclick="wgFotoAuf\('voll'\)"/.test(app) && /Ohne Rahmen/.test(app), "Rahmen und „Ohne Rahmen“ wählbar");
const rahmen = [...block.matchAll(/\{ id: "([a-z]+)", name: "[^"]+", bild: "(weihnachtskarten\/rahmen\/[a-z]+\.webp)", klein: "(weihnachtskarten\/rahmen\/klein\/[a-z]+\.webp)"/g)];
assert.equal(rahmen.length, 5, "fünf Rahmen (Bilder von Hansi; Weihnachtskugel 4.171.0)");
assert.ok(/id: "kugel"[^\n]*vorn: true, glas: \["#[0-9a-f]{6}", "#[0-9a-f]{6}"\]/.test(block) && /if \(r\.vorn\) return c\.drawImage\(rb, 0, 0, 1024, 1536\);/.test(block), "Weihnachtskugel: Rahmen liegt über dem Foto");
{ const b = fs.readFileSync(new URL("../weihnachtskarten/rahmen/kugel.webp", import.meta.url)); assert.ok(b.toString("latin1", 12, 16) === "VP8X" && (b[20] & 0x10), "Rahmenbild hat ein durchsichtiges Loch"); }
for (const [, , gross, klein] of rahmen) { assert.ok(fs.existsSync(new URL("../" + gross, import.meta.url)), gross); assert.ok(fs.existsSync(new URL("../" + klein, import.meta.url)), klein); }

// Foto-Fenster: Kamera, Galerie, Dateien; zurechtrücken mit Finger und Regler
assert.ok(/id="wgfKamera"[^>]*accept="image\/\*" capture="environment"/.test(block) && /id="wgfGalerie"[^>]*accept="image\/\*"/.test(block) && /id="wgfDatei" class="versteckt" type="file" onchange/.test(block), "drei Quellen");
assert.ok(/Foto aufnehmen/.test(block) && /Aus der Galerie/.test(block) && /Aus Dateien/.test(block), "drei große Knöpfe");
assert.ok(/const cv = await fotoKlein\(d\);/.test(block) && /async function fotoKlein\(d, max = 1600\)[\s\S]{0,500}max \/ Math\.max\(qb, qh\)/.test(app), "Foto wird gleich verkleinert (gemeinsamer Verkleinerer, 4.153.0)");
assert.ok(/id="wgfZ" type="range" min="1" max="4"/.test(block) && /pointermove/.test(block) && /P\.size === 1/.test(block), "Regler, ein Finger schiebt, zwei Finger vergrößern");
assert.ok(/wgFotoBlatt: "📷 Karte mit eigenem Foto"/.test(app) && /weihnachtsgruss_foto: "/.test(app), "Fenster- und Spurname");
assert.ok(/\.wgf-buehne canvas \{[^}]*touch-action: none/.test(html), "Bühne nimmt die Finger selbst");

// Ausschnitt rechnen: bleibt immer im Bild, Seitenverhältnis des Rahmens
const rechnen = new Function(block.slice(block.indexOf("const WGF_RAHMEN"), block.indexOf("function wgfZuschnitt")) + "; return { wgfAusschnitt, WGF_RAHMEN };")();
for (const r of rechnen.WGF_RAHMEN) for (const [z, cx, cy] of [[1, .5, .5], [4, 0, 0], [2.5, 1, 1], [9, .3, 2]]) {
  const a = rechnen.wgfAusschnitt({ bild: { width: 1600, height: 1200 }, stil: r.id, z, cx, cy });
  assert.ok(a.sx >= 0 && a.sy >= 0 && a.sx + a.sw <= 1600.001 && a.sy + a.sh <= 1200.001, `Ausschnitt im Bild (${r.id}, ${z})`);
  assert.ok(Math.abs(a.sw / a.sh - r.rx / r.ry) < .001, "Seitenverhältnis des Rahmen-Lochs");
}
{ const a = rechnen.wgfAusschnitt({ bild: { width: 900, height: 1600 }, stil: "voll", z: 1, cx: .5, cy: .5 }); assert.ok(Math.abs(a.sw / a.sh - 4 / 3) < .001 && a.sw === 900, "ohne Rahmen: 4:3, volle Breite"); }

// Senden: Kartenbild erst beim Senden hochladen; Weihnachtswand nur mit Haken
assert.ok(/if \(WG\.vorlage === "foto"\) \{\s*if \(!WG\.foto\) return melde/.test(app) && /api\("anlage_hochladen", \{ name: `\$\{wgAnlassVon\(\)\.karte\}\.jpg`, mime: "image\/jpeg"/.test(app), "Upload beim Senden");
assert.ok(/\.\.\.\(bild \? \{ bild, wand: WG\.alle && WG\.wand === true \} : \{\}\)/.test(app), "bild + wand gehen mit");
assert.ok(/id="wgWandFeld"/.test(app) && /!\(WG\.vorlage === "foto" && WG\.alle\)/.test(app), "Haken nur bei Foto-Karte an alle");
assert.ok(/if \(g\.vorlage === "foto" && g\.bild\) return `<div class="wgk wgk-foto/.test(app) && /function wgFotoLaden\(img\) \{ if \(img\.getAttribute\("src"\) === WGF_LEER && img\.dataset\.anlage\) bildLaden\(img\); \}/.test(app), "Empfang: Kartenbild über bildLaden");
assert.ok(/if \(wgfRahmen\(f\.stil\)\) return wgFotoKarteBauen\(\{ \.\.\.g, foto: f \}\);/.test(app), "Teilen/Speichern nutzt dieselbe Karte");

// Server
assert.ok(/'weihnachtsgruss'\]\)\)/.test(mig) && /add column if not exists ohne_wand boolean not null default false/.test(mig), "Migration: Art + ohne_wand");
const sicht = srv.slice(srv.indexOf('if (art === "weihnachtsgruss") {'), srv.indexOf('if (art === "aktentasche")'));
assert.ok(/ich\.zugang !== "mitglied" && ich\.zugang !== "aushilfe"\) return false/.test(sicht) && /\.eq\("von", ich\.person_id\)/.test(sicht) && /\.eq\("an", ich\.person_id\)\.or\(wgSichtbar\(\)\)/.test(sicht)
  && /\.eq\("an_alle", true\)\.eq\("ohne_wand", false\)\.or\(wgSichtbar\(\)\)/.test(sicht), "Bild sehen: Absender, Empfänger ab Sendezeit, Wand nur mit Haken");
const senden = srv.slice(srv.indexOf("// wg_senden"), srv.indexOf('case "gk_gemeinsam_start"'));
assert.ok(/if \(wgFoto\(vorlage\)\) \{/.test(senden) && /startsWith\(`club\/\$\{ich\.person_id\}\/`\)/.test(senden) && /startsWith\("image\/"\)/.test(senden), "nur eigenes Bild");
assert.ok(/\.\.\.\(bild && p\.wand !== true \? \{ ohne_wand: true \} : \{\}\)/.test(senden) && /objAnlagenSetzen\(ich, "weihnachtsgruss", sendung, \[bild\]\)/.test(senden), "Bild hängt an der Sendung; ohne Haken nicht an die Wand");
assert.ok(/\.eq\("saison", saison\)\.eq\("ohne_wand", false\)\.eq\("an_alle", true\)/.test(srv), "Weihnachtswand ohne Karten ohne Haken");
assert.ok(/bild: bilder\.get\(g\.sendung\) \|\| null/.test(srv) && /bild: bilder\.get\(k\.sendung\) \|\| null/.test(srv), "Post und Wand liefern die Bild-Kennung");
assert.ok(/async function wgFotosAufraeumen\(\) \{[\s\S]{0,200}md < "01-15" \|\| md >= "12-01"\) return 0;/.test(srv) && /berlinStunde\(new Date\(\)\) === 4\) await wgFotosAufraeumen\(\)/.test(srv), "Kartenbilder werden ab 15.01. gelöscht");
assert.ok(/eq\("art", "weihnachtsgruss"\)\.eq\("objekt_id", sendung\); await dateienEntfernen/.test(srv), "geplante Karte löschen nimmt das Bild mit");
console.log("weihnachtsgruss-foto: ok");
