// 2.869.0 KC-CLUB-ADVENT-2026 (Konzept docs/adventskalender-2026, Wunsch Hansi 06.11.2026): neuer Adventskalender.
// Aufruf: node tests/advent-2026.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";

const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const js = programmText(), seite = seiteText();
const block = js.slice(js.indexOf("const AK_NASCH = ["), js.indexOf("const AK_REIHE"));
const { AK_NASCH, AK_TUERCHEN, AK_ARTEN, AK_MEHR } = new Function(block + "; return { AK_NASCH, AK_TUERCHEN, AK_ARTEN, AK_MEHR };")();

// KC-CLUB-ADVENT-SUESS (Wunsch Hansi 28.11.2026): jeder zweite Tag 🍬 Süßigkeit, dazwischen ✂️ Basteln → 💬 Spruch → 📖 Geschichte, Tag 24 Einladung
// (vorher 2.869.0: Nascherei → Basteln → Deko, Preis-Türchen nur 6./20.12.)
assert.equal(AK_TUERCHEN.length, 24, "24 Türchen");
assert.equal(AK_TUERCHEN.map((T) => T.art[0]).join(""), "srbrgrsrbrgrsrbrgrsrbrge", "Reihenfolge der Sorten");
AK_TUERCHEN.forEach((T, i) => assert.ok(AK_ARTEN[T.art] && T.sym && T.t, `Tag ${i + 1}: Sorte, Symbol, Titel`));
assert.equal(AK_TUERCHEN[23].art, "einladung", "Türchen 24: Einladung");
assert.equal(AK_TUERCHEN[5].preis, "nikolaus", "6.12. Schoko-Nikolaus bleibt");
assert.equal(AK_TUERCHEN[19].preis, "kinderriegel", "20.12. Kinderriegel bleibt");
assert.equal(AK_TUERCHEN.filter((T) => T.art === "riegel").length, 11, "11 Süßigkeiten (2.–22.12.)");
assert.equal(AK_TUERCHEN.filter((T) => T.art === "basteln").length, 4, "4 Bastelanleitungen");
assert.equal(AK_TUERCHEN.filter((T) => T.art === "spruch").length, 4, "4 Sprüche");
assert.equal(AK_TUERCHEN.filter((T) => T.art === "geschichte").length, 4, "4 Geschichten");
for (const T of AK_TUERCHEN.filter((x) => x.art === "spruch")) assert.ok(T.zeilen?.length >= 4 && T.von, "Spruch mit Zeilen und Herkunft: " + T.t);
for (const T of AK_TUERCHEN.filter((x) => x.art === "geschichte")) assert.ok(T.absaetze?.length >= 3 && T.von && T.absaetze.join(" ").length < 2600, "kurze Geschichte mit Herkunft: " + T.t);
for (const T of AK_TUERCHEN.filter((x) => x.quelle)) assert.match(T.quelle, /^https:\/\/(de\.wikisource\.org|ebible\.org)\//, "gemeinfreie Quelle: " + T.t);
assert.ok(/function akTextKarte\(T, n\)/.test(js) && /sprechen\(\[T\.t/.test(js), "Spruch/Geschichte mit Vorlesen (vorhandene Stimme)");

// Anleitungen: Material, 4 Schritte, Tipp; Basteln/Deko mit Dauer, Kinder-Hinweis und Link
for (const T of [...AK_TUERCHEN, ...AK_MEHR].filter((x) => ["naschen", "basteln", "deko"].includes(x.art))) {
  assert.ok(T.z?.length >= 3 && T.z.length <= 5, "3–5 Zutaten/Materialien: " + T.t);
  assert.ok(T.s?.length === 4 || T.t === "Engel aus Nudeln (Baumschmuck)", "4 Schritte: " + T.t);
  assert.ok(T.tipp, "Tipp: " + T.t);
  if (T.art !== "naschen") assert.ok(T.dauer && (T.kinder === true || T.kinder === "mit Hilfe"), "Dauer + Kinder-Hinweis: " + T.t);
  if (T.art !== "naschen" && !T.essbar) assert.match(T.link, /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//, "Link zur echten Anleitung: " + T.t);
  if (T.link) assert.doesNotMatch(T.link, /selbst\.de|wunderweib\.de|rossmann\.de|tutkit\.com|lusini\.com/, "keine Seite mit Bezahl-/Einwilligungs-Sperre: " + T.t);
}
assert.ok(/href="\$\{esc\(T\.link\)\}" target="_blank" rel="noopener"/.test(js), "Link öffnet neues Fenster mit noopener");

// Keine Anleitung geht verloren: alle 22 Naschereien + Engel bleiben, Kalender-Naschereien kommen aus AK_NASCH
assert.equal(AK_NASCH.length, 23, "alle bisherigen Anleitungen bleiben");
for (const t of ["Lokomotive aus Dominosteinen", "Schneemann aus Pfeffernüssen", "Lebkuchen-Kerze mit Mandel-Flamme", "Hexenhaus aus Butterkeksen", "Mandarinen-Licht (Luciatag)", "Obst-Tannenbaum"]) assert.ok(AK_NASCH.some((x) => x.t === t), "bleibt: " + t);
for (const T of AK_TUERCHEN.filter((x) => x.art === "naschen")) assert.ok(AK_NASCH.some((x) => x.t === T.t), "Kalender-Nascherei stammt aus AK_NASCH: " + T.t);
assert.ok(/function akNaschFach\(\)/.test(js) && /onclick="akNaschFach\(\)">📖 Alle Bastel- und Naschideen</.test(js), "Fach „Alle Bastel- und Naschideen“");
assert.equal(AK_MEHR.length, 11, "die 11 übrigen Bastel-/Deko-Ideen bleiben im Fach (seit 29.11. auch Schneeflocken und Geschenke verpacken)");
// KC-CLUB-ADVENT-NASCHFOTO (Hansi 29.11.2026): Türchen 9 Süße Lokomotive, 21 Hexenhaus – Basteln zum Naschen, mit Foto; Raster zeigt Fotos
assert.equal(AK_TUERCHEN[8].t, "Süße Lokomotive aus Dominosteinen"); assert.equal(AK_TUERCHEN[20].t, "Hexenhaus aus Butterkeksen");
assert.ok(AK_TUERCHEN[8].essbar && AK_TUERCHEN[20].essbar, "Basteln zum Naschen");
for (const T of AK_TUERCHEN.filter((x) => x.foto)) assert.ok(fs.existsSync(new URL("../" + T.foto, import.meta.url)) && /\.webp$/.test(T.foto), "Foto vorhanden: " + T.t);
assert.ok(/const akMiniBild = \(T\) =>/.test(js) && /\$\{akMiniBild\(AK_TUERCHEN\[n - 1\]\)\}/.test(js), "Raster zeigt Fotos");
assert.ok(/T\.fotoKI \? '<div class="ak-ki">Beispielbild \(KI\)<\/div>'/.test(js), "KI-Bild gekennzeichnet");

// Preis-Türchen: Gutschein fürs Weihnachtsessen im Januar; seit 2.947.0 (Wunsch #89, Hansi 15.11.2026) „🎁 Ja, den nehme ich“ → Hansis Liste.
// Nur die drei eigenen Server-Wege, kein „Eingelöst“-Abhaken.
const riegel = js.slice(js.indexOf("function akRiegelKarte"), js.indexOf("const AK_FRUEHSTUECK"));
assert.ok(/Weihnachtsessen im Januar/.test(riegel) && !/Eingelöst/.test(riegel), "Gutschein fürs Weihnachtsessen");
assert.deepEqual([...new Set((riegel.match(/api\("([a-z_]+)"/g) || []).map((x) => x.slice(5, -1)))].sort(), ["advent_preis_melden", "advent_preise_liste", "advent_preise_meine"], "nur die Advent-Preis-Wege");
assert.ok(!/KINDERRIEGEL[^<]*<img|ferrero/i.test(riegel), "kein Markenlogo");

// Türchen 24: Termin folgt, Antwort über die vorhandene Abstimmung (kein neuer Server-Weg)
const einl = js.slice(js.indexOf("function akEinladungKarte"), js.indexOf("function akTuer("));
assert.ok(/Termin wird noch bekannt gegeben/.test(einl) && /frohe Weihnachten/.test(einl), "Einladung mit Gruß, ohne Terminauswahl");
assert.ok(/api\("vorschlaege_liste"\)/.test(einl) && /vorschlagInfo\(/.test(einl) && (einl.match(/api\("/g) || []).length === 1, "nur vorhandene Abstimmung");

// Mitglieder und Aushilfen, Gäste nie (KC-CLUB-ADVENT-AUSHILFEN, Wunsch Hansi 22.11.2026: „Adventskalender auch für Aushilfen.“ – vorher 2.869.0 nur Mitglieder);
// Hintergrundbild klein und vorhanden
assert.ok(/const akSichtbar = \(\) => \(zugang\(\) === "mitglied" \|\| zugang\(\) === "aushilfe"\) &&/.test(js) && /function akZeigen\(\) \{\n  if \(!akSichtbar\(\)\) return;/.test(js), "Kalender für Mitglieder und Aushilfen, nie für Gäste");
{ const lp = (q, name) => { const t = q.slice(q.indexOf("const ZUGANG_AKTIONEN")); return t.slice(t.indexOf(name + ": ["), t.indexOf("]", t.indexOf(name + ": ["))); };
  const srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
  for (const q of [js, srv]) {
    for (const a of ["advent_preis_melden", "advent_preise_meine", "advent_gadget_stand", "advent_gadget_mitmachen"]) assert.ok(lp(q, "aushilfe").includes(`"${a}"`) && !lp(q, "basis").includes(`"${a}"`), `Aushilfen ja, Gäste nein: ${a}`);
    assert.ok(!lp(q, "basis").includes('"advent_preise_liste"') && !lp(q, "aushilfe").includes('"advent_preise_liste"'), "Wer bekommt was: nicht in den Zugangslisten (nur Admin)");
  }
  const fall = srv.slice(srv.indexOf('case "advent_preis_melden"'), srv.indexOf('case "advent_gadget_stand"'));
  assert.ok(/ich\.zugang !== "mitglied" && ich\.zugang !== "aushilfe"/.test(fall) && /advent_preise_liste[\s\S]*if \(!ich\.admin\)/.test(fall), "Server: Preise für Mitglieder+Aushilfen, Liste nur Admin"); }
const bild = fs.statSync(new URL("../advent/rathaus.webp", import.meta.url));
assert.ok(bild.size > 10_000 && bild.size <= 150_000, "Rathaus-Bild ≤ 150 KB");
assert.ok(/\.ak-blatt \.blatt-innen \{ background: #1b1815 url\(advent\/rathaus\.webp\)/.test(seite) && /Bild: Altes Rathaus Werne im Advent – Hansi/.test(js), "Hintergrund + Bildnachweis");
assert.ok(/body\.grosseschrift \.ak-raster \{ grid-template-columns: repeat\(3, 1fr\); \}/.test(seite), "große Schrift: 3 Spalten");
// Hansi 06.11.: Türchen 24 immer größer (2 × 2), Text: Grillen im August ausgefallen
assert.ok(/\.ak-tuer\.ak-24 \{ grid-column: span 2; grid-row: span 2;/.test(seite) && /\$\{n === 24 \? " ak-24" : ""\}/.test(js), "Türchen 24 doppelt so groß");
assert.ok(/Grillen im August<\/b> bei mir leider ausgefallen/.test(js) && !/tolles Clubjahr/.test(js), "Einladungstext");
console.log("advent-2026: ok");
// KC-CLUB-ADVENT-LAUFBAND (Fund Hansi 01.12.2026: „Ich sehe nix im Laufband“): das Türchen fällt nie aus der „höchstens 7“-Auswahl und kommt gleich nach den roten Meldungen
assert.ok(/String\(m\.id\)\.startsWith\("advent:"\) \|\|( String\(m\.id\)\.startsWith\("geb:"\) \|\|)? l\.indexOf\(m\) < 7\)/.test(js) && /const ai = rest\.findIndex\(\(m\) => String\(m\.id\)\.startsWith\("advent:"\)\); if \(ai > 0\) rest\.unshift\(\.\.\.rest\.splice\(ai, 1\)\);/.test(js), "Adventskalender im Laufband vorn");
// KC-CLUB-ADVENT-FENSTER (Hansi 01.12.2026: „Jeden Tag ein Begrüßungsfenster für alle“): einmal je Tag und Gerät, nur wenn sichtbar, Erinnerung an und Türchen noch zu
{
  const f = js.slice(js.indexOf("function akFensterPruefen()"), js.indexOf("function agVorschau()"));
  assert.ok(/if \(!h \|\| !ICH \|\| !akSichtbar\(\) \|\| !akAn\(\) \|\| \(akOffen\(\)\.includes\(h\) && !akVerpasst\(\)\.length\)\) return;/.test(f), "nur sichtbar (Freigabe), Erinnerung an, Türchen zu (3.91.0: oder ein verpasstes noch zu)");
  assert.ok(/localStorage\.getItem\("kc_club_advent_fenster"\) === tag/.test(f) && /localStorage\.setItem\("kc_club_advent_fenster", tag\)/.test(f), "einmal je Tag und Gerät");
  assert.ok(/FENSTER_OFFEN \+ ", \.dlg, #rgSchicht"/.test(f) && /aktuelleAnsicht !== "start"/.test(f), "wartet, bis die Startseite frei ist");
  assert.ok(!/AK_TUERCHEN\[h - 1\]\.(t|art|preis)/.test(f), "verrät den Inhalt nicht (KC-CLUB-ADVENT-NEUTRAL)");
  assert.ok(/setTimeout\(akFensterPruefen, 9500\)/.test(js), "beim Start nach dem Advents-Gruß");
}
// KC-CLUB-ADVENT-FRECH (Hansi 01.12.2026): spätere Türchen → einer von 20 Sprüchen + wann es aufgeht, Türchen wackelt; nie zweimal derselbe hintereinander
{
  const frech = new Function(js.slice(js.indexOf("const AK_FRECH = ["), js.indexOf("function akTuer(n)")) + "; return { AK_FRECH, akFrech };")();
  assert.equal(frech.AK_FRECH.length, 20, "20 Sprüche");
  assert.equal(new Set(frech.AK_FRECH).size, 20, "alle verschieden");
  for (const w of ["Na, kannst du es nicht abwarten?", "So, so – neugierig?", "Nicht so voreilig!", "Morgen darfst du doch wieder ein Türchen öffnen!"]) assert.ok(frech.AK_FRECH.some((x) => x.startsWith(w)), "Wunsch Hansi: " + w);
  let alt = ""; for (let i = 0; i < 200; i++) { const x = frech.akFrech(); assert.notEqual(x, alt, "nie zweimal hintereinander"); alt = x; }
  assert.ok(/if \(n > h && !akVorschau\(\)\) \{ \/\/ KC-CLUB-ADVENT-FRECH/.test(js) && /melde\(`\$\{akFrech\(n\)\} \$\{wann\}`, true\);/.test(js), "Spruch beim zu frühen Antippen");
  assert.ok(/\.ak-tuer\.ak-wackel \{ animation: akWackel/.test(seite), "Türchen wackelt");
}
// KC-CLUB-ADVENT-ZUFRUEH (Hansi 01.12.2026: „ja aufzeichnen“): zu frühes Klopfen landet in der Nutzungs-Spur (Türchen als Kennung, kein freier Text)
assert.ok(/spur\("advent_zufrueh", "tuer" \+ n\);/.test(js) && /advent_zufrueh: "🙈 Adventskalender: zu früh an ein Türchen geklopft –"/.test(js), "zu früh geklopft wird aufgezeichnet");
// KC-CLUB-ADVENT-ZWEI (Hansi 01.12.2026): mehrere Karten im Türchen → goldener Hinweis oben mit Sprungknöpfen (Verlosung, Dankeschön)
assert.ok(/function akZweiHinweis\(\)/.test(js) && /Heute stecken \$\{karten\.length === 2 \? "zwei" : karten\.length\} Sachen in deinem Türchen!/.test(js), "Hinweis bei zwei Sachen");
assert.ok((js.match(/akZweiHinweis\(\); \/\/ KC-CLUB-ADVENT-ZWEI/g) || []).length === 2, "nach Verlosung und nach Dankeschön aufgerufen");
assert.ok(/\.ak-zwei \{[^}]*background: #f1c40f/.test(seite), "gut sichtbar (gold)");
