// KC-CLUB-FOTOSTATUS (4.153.0, Wunsch Hansi 24.12.2026: „ähnlich WhatsApp. Im Status einen Eintrag für manuell. Dann ein Foto, mehrere Fotos, Selfie,
// Galerie, Datei usw. Einen Status ablaufen lassen. Und abfragen, wer sich den Status angesehen hat“ – „Ja so bauen, aber Aushilfen dürfen auch,
// sichtbar alle oder nur ausgewählte, alle Details“). Aufruf: node tests/fotostatus.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), html = seiteText(), srv = lies("supabase/functions/kc-club/index.ts"), mig = lies("supabase/migrations/20261224_kc_club_fotostatus.sql");
const block = app.slice(app.indexOf("// ---------- 4.153.0 KC-CLUB-FOTOSTATUS"), app.indexOf("// ---------- Eigener Status ----------"));
assert.ok(block.length > 8000, "Foto-Status-Block vorhanden");

// Einstieg: Knopf im Fenster „Mein Status“, Leiste auf der Startseite, Ring im zentralen Kreis
assert.ok(/id="fstKnopf"[^>]*onclick="\$\('statusBlatt'\)\.classList\.add\('versteckt'\);fstMein\(\)">📷 Eigener Status \(Foto\/Text\)/.test(html), "Eintrag im Status-Fenster");
assert.ok(/id="fstLeiste" class="fst-leiste versteckt"/.test(html) && /el\.classList\.toggle\("versteckt", !l\.length\)/.test(block), "Leiste nur, wenn jemand einen Status hat");
assert.ok(/const fst = fstRing\(m\?\.person_id\);/.test(app) && /\.avatar\.fst-ring \{ outline: 3px solid #9aa0a6;[^}]*\} \.avatar\.fst-ring\.fst-neu \{ outline-color: #25d366; \}/.test(html), "Ring: grün = neu, grau = gesehen");
assert.ok(/const fstDarf = \(\) => zugang\(\) === "mitglied" \|\| zugang\(\) === "aushilfe";/.test(block), "Mitglieder und Aushilfen, keine Gäste");

// Erstellen: Kamera, Selfie, Galerie (mehrere), Dateien (mehrere), nur Text; Dauer 1/3/7; alle oder ausgewählte
assert.ok(/id="fstKamera"[^>]*capture="environment"/.test(block) && /id="fstSelfie"[^>]*capture="user"/.test(block) && /id="fstGalerie"[^>]*accept="image\/\*" multiple/.test(block) && /id="fstDatei" class="versteckt" type="file" multiple/.test(block) && /fstNurText\(\)/.test(block), "fünf Wege");
assert.ok(/FSTN = \{ eintraege: \[\], tage: 1, alle: true, personen: \[\] \};/.test(block) && /\[\[1, "1 Tag \(24 Std\.\)"\], \[3, "3 Tage"\], \[7, "7 Tage"\]\]/.test(block), "Standard 1 Tag, wählbar 3 und 7");
assert.ok(/\[\[true, "👥 Alle"\], \[false, "👤 Nur ausgewählte"\]\]/.test(block), "alle oder nur ausgewählte");
assert.ok(/if \(FSTN\.eintraege\.length >= 10\) \{ zuviel = true; break; \}/.test(block) && /const cv = await fotoKlein\(d\)/.test(block), "höchstens 10, Fotos verkleinert");
assert.ok(/async function fotoKlein\(d, max = 1600\)/.test(app) && (app.match(/await fotoKlein\(d\)/g) || []).length === 2, "ein Foto-Verkleinerer für Weihnachtskarte und Status");
assert.ok(/api\("anlage_hochladen", \{ name: "Status\.jpg", mime: "image\/jpeg"/.test(block) && /api\("fstatus_neu", \{ eintraege, tage: FSTN\.tage, an: FSTN\.alle \? \{ alle: true \} : \{ personen: FSTN\.personen \} \}/.test(block), "Hochladen erst beim Veröffentlichen");

// Ansehen: läuft durch, tippen rechts/links, halten = Pause, „gesehen“ melden; nur der Ersteller sieht, wer angesehen hat
assert.ok(/FST_SEK = 6/.test(block) && /el\.dataset\.vollfenster = "fstZu"/.test(block) && /fstSchritt\(e\.clientX - r\.left < r\.width \/ 3 \? -1 : 1\)/.test(block) && /gehalten = true; fstPause\(true\);/.test(block), "Ablauf und Bedienung");
assert.ok(/if \(!s\.person\.eigen && !b\.gesehen\) \{ b\.gesehen = true; api\("fstatus_gesehen", \{ id: b\.id \}, \{ still: true \}\)/.test(block), "Ansehen wird gemeldet (nicht beim eigenen)");
assert.ok(/async function fstWer\(id\)/.test(block) && /Noch nicht angesehen:/.test(block) && /fstUhr\(g\.zeit\)/.test(block), "Namen mit Uhrzeit, offene bei Ausgewählten");
assert.ok(/fstBlatt: "📷 Foto-Status", fstNeuBlatt: "📷 Neuer Status"/.test(app) && /fotostatus_neu: "/.test(app) && /fotostatus_angesehen: "/.test(app), "Fenster- und Spurnamen");

// Server
const s = srv.slice(srv.indexOf('case "fstatus_neu": case "fstatus_liste"'), srv.indexOf('case "wg_senden": case "wg_liste"'));
assert.ok(s.length > 3000 && /if \(ich\.zugang !== "mitglied" && ich\.zugang !== "aushilfe"\) throw new Fehler\("Den Foto-Status gibt es für Mitglieder und Aushilfen\.", 403\);/.test(s), "Server: Mitglieder und Aushilfen");
assert.ok(/const fstSichtbar = \(b: any, ich: \{ person_id: string \}\) => b\.person_id === ich\.person_id \|\| !Array\.isArray\(b\.nur_fuer\) \|\| b\.nur_fuer\.includes\(ich\.person_id\);/.test(srv), "sichtbar: Ersteller, alle oder Ausgewählte");
assert.ok(/\.filter\(\(b\) => fstSichtbar\(b, ich\)\)/.test(s) && /\.\.\.\(eigen \? \{ angesehen: meine\.length,/.test(s), "Liste nur Sichtbares; Zahl der Ansichten nur beim eigenen");
assert.ok(/if \(a === "fstatus_wer"\) \{[\s\S]{0,300}\.eq\("id", bid\)\.eq\("person_id", ich\.person_id\)/.test(s), "wer angesehen hat: nur der Ersteller");
assert.ok(/if \(a === "fstatus_loeschen"\) \{[\s\S]{0,200}\.eq\("person_id", ich\.person_id\)/.test(s) && /async function fstEntfernen\(ids: string\[\]\)[\s\S]{0,400}dateienEntfernen/.test(srv), "löschen: nur eigene, Fotos gehen mit");
assert.ok(/FST_TAGE = \[1, 3, 7\]/.test(srv) && /FST_TAGE\.includes\(Number\(p\.tage\)\) \? Number\(p\.tage\) : 1/.test(s) && /FST_MAX_EINTRAEGE = 10/.test(srv), "Dauer und Höchstzahl");
assert.ok(/startsWith\(`club\/\$\{ich\.person_id\}\/`\) && String\(x\.mime_type \|\| ""\)\.startsWith\("image\/"\)/.test(s), "nur eigene Bilder");
assert.ok(/if \(stuendlich\) await fstAufraeumen\(\)/.test(srv) && /async function fstAufraeumen\(\)[\s\S]{0,200}\.lte\("ablauf", jetzt\(\)\)/.test(srv), "abgelaufene werden stündlich gelöscht");
const sicht = srv.slice(srv.indexOf('if (art === "fotostatus") {'), srv.indexOf('if (art === "weihnachtsgruss") {'));
assert.ok(/new Date\(b\.ablauf\)\.getTime\(\) > Date\.now\(\) && fstSichtbar\(b, ich\)/.test(sicht), "Foto nur, solange der Status läuft und sichtbar ist");
assert.ok(/fotostatus: await pFst,/.test(srv), "Start der App liefert, wer einen Status hat");

// Zugang Aushilfen: Server- und App-Liste gleich (Foto-Status und Weihnachtspost)
for (const a of ["fstatus_neu", "fstatus_liste", "fstatus_gesehen", "fstatus_wer", "fstatus_loeschen", "wg_senden", "wg_liste", "wg_gesehen", "wg_danke", "wg_geplant_loeschen", "wg_wand"]) {
  const zeile = (t) => t.slice(t.indexOf('  aushilfe: ["mein_dienst"'), t.indexOf("\n};", t.indexOf('  aushilfe: ["mein_dienst"')));
  assert.ok(zeile(srv).includes(`"${a}"`) && zeile(app).includes(`"${a}"`), "Aushilfen dürfen: " + a);
}

// Datenbank
for (const t of ["kc_club_fotostatus", "kc_club_fotostatus_gesehen"]) assert.ok(new RegExp(`create table if not exists public\\.${t} `).test(mig) && new RegExp(`alter table public\\.${t} enable row level security`).test(mig)
  && new RegExp(`'${t}', 'Club-App', 'normal', false, true, true`).test(mig) && new RegExp(`kc_neon_resume_tables[^;]*'${t}'`).test(mig), "Tabelle geschützt, gespiegelt, gesichert: " + t);
assert.ok(/revoke all on public\.kc_club_fotostatus, public\.kc_club_fotostatus_gesehen from public, anon, authenticated/.test(mig) && /'weihnachtsgruss','fotostatus'\]\)\)/.test(mig), "keine Rechte für anon; Anlagen-Art");
console.log("fotostatus: ok");
