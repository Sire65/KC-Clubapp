// KC-CLUB-MAGAZIN-AUFBAU · KC-CLUB-MAGAZIN-SAUBER · KC-CLUB-MAGAZIN-FARBEN · KC-CLUB-MAGAZIN-ALLERGENE (14.12.2026, Wunsch Hansi „bessere Farbauswahl,
// bessere Anordnung der Themen“). Aufruf: node tests/magazin-aufbau.test.mjs (offline)
// Prüft: Heftdramaturgie (Clubleben → Küche → Menschen → Unterhaltung, Witz zum Schluss), optionale Rubriken nur mit Inhalt, Inhaltsverzeichnis mit
// echten Seitenzahlen, fertiges Heft ohne Redaktionsplätze (Admin-Entwurf mit), Druck ohne offene Angaben, helle Kästen statt Dunkelgrün,
// Allergene und „Dazu passt“, Rezept des Monats auf dem Titel, Ferien nur NRW + Nachbarländer.
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const teil = lies("teile/magazin.js"), html = seiteText(), premium = lies("magazin/premium.css");
const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lade = (admin, heute) => new Function("esc", "jsArg", "heuteIso", "fTagDp", "ICH", "IMPRESSUM", "localStorage",
  teil + "; return { magSeiten, MAG, MAG_RUBRIKEN, MAG_AUSGABEN, magFerienHtml };")(esc, JSON.stringify, () => heute, { format: (d) => d.toISOString().slice(0, 10) },
  { admin }, { anbieter: "Köcheclub Werne" }, { getItem: () => null, setItem: () => {} });

// 1. Reihenfolge und neue Rubriken
const m = lade(true, "2026-12-14"), ids = m.MAG_RUBRIKEN.map((r) => r.id);
const pos = (i) => ids.indexOf(i);
assert.ok(pos("rueckblick") === 0, "Clubleben (Rückblick) steht als Aufmacher vorn");
assert.ok(pos("termine") < pos("rezept"), "Termine vor dem Küchenteil");
assert.ok(pos("rezept") < pos("backstube") && pos("backstube") < pos("saison") && pos("tipp") < pos("latein"), "Küchenteil zusammen");
assert.ok(pos("portraet") > pos("latein") && pos("roman") > pos("portraet"), "Menschen vor Unterhaltung");
assert.equal(ids[ids.length - 1], "witz", "Küchenwitz zum Schluss");
for (const i of ["club", "spenden", "nachgekocht", "archiv"]) assert.ok(m.MAG_RUBRIKEN.find((r) => r.id === i)?.optional, "neue optionale Rubrik: " + i);
for (const i of ["rezept", "backstube", "saison", "tipp", "latein", "witz", "rueckblick", "portraet", "roman", "termine", "hobby", "raetsel", "links"]) assert.ok(ids.includes(i), "bestehende Rubrik bleibt: " + i);

// 2. Admin-Entwurf: alle Rubriken (auch leere) mit Plätzen; Inhalt mit echten Seitenzahlen
Object.assign(m.MAG, { jahr: 2027, monat: 1 });
const entwurf = m.magSeiten({ termine: [], rezept: null });
assert.equal(entwurf.length, 3 + ids.length + 3, "Entwurf: Titel, Vorwort, Inhalt, alle Rubriken, Vorschau, Impressum, Rückseite (Nr. 1 hat eine Anzeige)");
assert.ok(!entwurf[3].html.includes("mag-fertig"), "Entwurf zeigt Redaktionsplätze");
const inhalt = entwurf[2].html;
entwurf.slice(3, -3).forEach((s, i) => assert.ok(inhalt.includes(`onclick="blGehe(${3 + i})"`) && s.magSeitenNr === 4 + i, "Sprung und Seitenzahl: " + s.register));

// 3. Fertiges Heft (Mitglied): leere Rubriken fallen weg, Platzhalter versteckt, Sprünge stimmen
const mm = lade(false, "2027-01-02"); Object.assign(mm.MAG, { jahr: 2027, monat: 1 });
const fertig = mm.magSeiten({ termine: [], rezept: null });
const regs = fertig.map((s) => s.register);
for (const t of ["Spenden & Engagement", "Nachgekocht"]) assert.ok(!regs.includes(t), "leere Rubrik nicht im fertigen Heft: " + t);
assert.ok(regs.includes("Aus dem Archiv"), "Archiv hat seit 4.107.0 einen Beitrag (Hochzeit 1991)");
assert.ok(regs.includes("Aus dem Club"), "Rubrik mit Inhalt erscheint");
assert.ok(fertig.every((s) => !s.leer), "keine leere Seite im fertigen Heft");
assert.ok(fertig.slice(1).every((s) => s.html.includes("mag-seite mag-fertig")) && !fertig[0].html.includes("Titelfoto – wählt die Redaktion"), "Klasse mag-fertig auf allen Seiten, kein Titelfoto-Hinweis");
const vorK = fertig.findIndex((s) => s.register === "Vorschau");
assert.ok(fertig[2].html.includes(`onclick="blGehe(${vorK})"`) && fertig[2].html.includes(`>${vorK + 1}</span>`), "Inhalt springt zur Vorschau");
assert.ok(fertig[vorK].html.includes("mag-mitmachen") && fertig[vorK].html.includes("Beitrag einsenden"), "ein Mitmachen-Kasten statt vieler Platzhalter");
assert.ok(/\.mag-fertig \.mag-platz, \.mag-fertig \.mag-offen, \.mag-fertig \.mag-leer \{ display: none/.test(html), "CSS blendet Plätze im fertigen Heft aus");
const rb = fertig.find((s) => s.register === "Rückblick").html;
assert.ok(!/<small>Helfende/.test(rb) && rb.includes('mag-zitat mag-leer') && rb.includes('<div class="mag-leer"><h4 class="mag-h4">📸 Impressionen'), "offene Angaben im Rückblick als mag-leer (Helfende seit 21.12.2026 raus)");

// 4. Druck: offene Angaben und leere Rubriken nie auf Papier
assert.ok(teil.includes('#druck .mag-platz, #druck .mag-offen, #druck .mag-leer{display:none}') && teil.includes('x.register !== "Inhalt" && !x.leer'), "A4-Druck");
assert.ok(teil.includes('.mag-platz, .mag-offen, .mag-leer").forEach((e) => e.remove())') && teil.includes("const nurPlatz = (x) => { if (x.leer) return true;"), "A5-Heft");

// 5. Farben: helle Kästen statt Dunkelgrün (Bildschirm und Druck), Marken lesbar
assert.ok(!/\.mag-kasten \{ background: #2f5d4e/.test(html) && /\.mag-kasten \{ background: #faf5ec; color: #2b2020;[^}]*border-left: 4px solid #741521/.test(html), "Druck-CSS: helle Kästen");
assert.ok(/\.mag-kasten \{[^}]*background: var\(--mag-paper-warm\);[^}]*color: var\(--mag-ink\)/.test(premium) && !/background: var\(--mag-green\)/.test(premium), "Bildschirm: helle Kästen");
assert.ok(/\.mag-marke-klein \{[^}]*color: #8a6a2e/.test(html) && /\.mag-kasten-wein \{ background: #741521; color: #fff8ef/.test(html), "Marken lesbar, Weinkasten hell beschriftet");

// 6. Heft 1: Rezept auf dem Titel, Allergene, Getränk, Titelthema
const h1 = mm.MAG_AUSGABEN[1];
assert.ok(h1.schlagzeilen.some(([s, t]) => s === "🍲" && /Rezept des Monats/.test(t)) && !h1.schlagzeilen.some(([, t]) => /Witz/.test(t)), "Rezept des Monats auf dem Titel");
assert.ok(fertig[0].html.includes('class="mag-titelthema">Titelthema</small>Nachlese'), "Titelthema-Marke über der ersten Schlagzeile");
const rz = mm.magSeiten({ termine: [], rezept: { ...h1.rezept, gewaehlt: true } }).find((s) => s.register === "Rezept des Monats").html;
assert.ok(rz.includes("mag-allergene") && rz.includes("Milch (Schmand)") && rz.includes("Dazu passt") && rz.includes("Riesling"), "Rezept: Allergene und Getränk");
assert.ok(fertig.find((s) => s.register === "Backstube").html.includes("Schalenfrüchte (Haselnuss im Toffifee)"), "Backstube: Allergene");

// 7. Ferien nur NRW + Nachbarn, Feiertage nur in NRW; Zitate ohne Fachbegriff-Einschub
const fe = mm.magFerienHtml(2027, 1);
assert.ok(fe.includes("Nordrhein-Westfalen") && fe.includes("Hessen") && !fe.includes("Bayern") && !fe.includes("Hamburg"), "Ferien NRW + Nachbarländer");
assert.ok(!fe.includes("Heilige Drei Könige") && fe.includes("Neujahr"), "Feiertage nur in NRW");
const tipp = fertig.find((s) => s.register === "Küchentipp").html, zit = tipp.match(/<blockquote[\s\S]*?<\/blockquote>/)?.[0] || "";
assert.ok(zit && !zit.includes("mag-erkl"), "keine Fachbegriff-Erklärung im Zitat");
// 8. Heft 1: Aus dem Club – Geburtstag Klaus, Schoko-Kosmee, Hinweis Club-Garten (KC-CLUB-MAGAZIN-CLUB, Hansi 17.12.2026)
const club = fertig.find((s) => s.register === "Aus dem Club")?.html || "";
assert.ok(club.includes("17. Dezember 2026") && club.includes("Klaus") && club.includes("Schoko-Kosmee") && club.includes("Cosmos atrosanguineus"), "Bericht und Artikel im Heft");
assert.ok(club.includes("Club-Garten ansehen") && club.includes("Mein Garten"), "Hinweis auf den Club-Garten in der App");
assert.ok(fertig.findIndex((s) => s.register === "Aus dem Club") === fertig.findIndex((s) => s.register === "Rückblick") + 1, "Aus dem Club direkt nach dem Rückblick");
console.log("magazin-aufbau: alle Prüfungen bestanden");

// KC-CLUB-MAGAZIN-TERMIN-ZUSATZ · KC-CLUB-MAGAZIN-PORTRAET-WER (Hansi 21.12.2026)
{
  const z = lade(false, "2027-01-02"); Object.assign(z.MAG, { jahr: 2027, monat: 1 });
  const s = z.magSeiten({ termine: [{ tag: "2027-01-16", zeit: "18:00", sym: "📅", text: "Essen in Panhoffs Tenne, Stockum" }], rezept: null });
  const t = s.find((x) => x.magRubrik === "termine").html;
  assert.ok(t.includes("Essen in Panhoffs Tenne, Stockum<br><small>Wer Mitfahrgelegenheiten anbietet"), "Zusatzzeile unter dem Tenne-Termin");
  assert.equal((t.match(/Mitfahrgelegenheiten/g) || []).length, 1, "Zusatz genau einmal");
  const p = s.find((x) => x.magRubrik === "portraet").html;
  assert.ok(p.includes("Wer kocht da eigentlich? In dieser Ausgabe: Hansi"), "Porträt-Unterzeile nennt das Mitglied der Ausgabe");
}
console.log("✓ Termin-Zusatz und Porträt-Unterzeile");

// KC-CLUB-MAGAZIN-RUECKSEITE (Hansi 30.12.2026): Grünkohl-Anzeige als letzte Seite, nicht im Inhaltsverzeichnis, im A5-Heft als Rückseite
{
  const r = lade(false, "2027-01-02"); Object.assign(r.MAG, { jahr: 2027, monat: 1 });
  const s = r.magSeiten({ termine: [], rezept: null }), letzte = s[s.length - 1];
  assert.equal(letzte.register, "Rückseite", "Rückseite ist die letzte Seite");
  assert.ok(letzte.magRueckseite && letzte.html.includes('src="magazin/rueckseite/nr01-gruenkohl.webp"') && /Weihnachtsmarkt Werne/.test(letzte.html), "Anzeige mit Bild und Beschreibung");
  assert.ok(fs.existsSync(new URL("../magazin/rueckseite/nr01-gruenkohl.webp", import.meta.url)), "Bild liegt im Repo");
  assert.ok(!s[2].html.includes("Rückseite"), "nicht im Inhaltsverzeichnis");
  assert.equal(s[s.length - 2].register, "Impressum", "Impressum davor");
  assert.ok(teil.includes("!x.magRueckseite && (") && teil.includes("if (anzeige) bilder.push(await magHeftBild("), "A5-Heft: Anzeige als Rückseite, nicht im Fließtext");
  const r2 = lade(false, "2027-02-02"); Object.assign(r2.MAG, { jahr: 2027, monat: 2 });
  const s2 = r2.magSeiten({ termine: [], rezept: null });
  assert.equal(s2[s2.length - 1].register, "Impressum", "Ausgabe ohne Anzeige: wie bisher");
}
console.log("✓ Rückseite mit Grünkohl-Anzeige");
