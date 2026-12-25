// KC-CLUB-HILFE-4820 (Wunsch Hansi 18.12.2026: Hilfen nach 4.70.0 prüfen und nachziehen; weiter gilt „nirgends etwas von Admin erwähnen und schreiben“):
// Neuheiten 4.71.0–4.82.0 – Kontoauszug einfach/erweitert, Geburtstag in der Laufschrift, Geburtstags-Zettel ab 0 Uhr, Geburtstagsblume im Eselsohr,
// Ableger verschenken, Club-Küche: Klammermarken und Termine aus dem Kalender.
// Aufruf: node tests/hilfe-4820.test.mjs
import { seiteText } from "./seite.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { programmText } from "./programm.mjs";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const app = lies("app.js") + "\n" + lies("teile/hilfetexte.js") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, hilfe = lies("teile/hilfe.js"), videos = lies("teile/videos.js"), server = lies("supabase/functions/kc-club/index.ts");
const programm = programmText() + seiteText();
const SEIT = "4.84.0"; // Version, mit der dieses Paket erscheint (🆕 / Tipp des Tages) – beim Einspielen mit der echten Versionsnummer gleich halten

// --- HILFE ---
const h0 = app.indexOf("const HILFE = ["), HILFE = app.slice(h0, app.indexOf("\n];", h0));
const zeile = (id) => HILFE.split("\n").find((z) => z.includes(`{ id: "${id}",`)) || "";
const themen = new Set([...app.slice(app.indexOf("const HILFE_THEMEN = ["), app.indexOf("const HILFE_TIPP_THEMA")).matchAll(/\{ id: "([a-z]+)"/g)].map((m) => m[1]));
const texte = (z) => [...z.matchAll(/\b(?:t|x): "((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join(" ");
const geaendert = ["gratulieren", "stundenkonto", "geburtstag_laufband", "gebblume_laufband", "gebblume_ableger"];
for (const id of geaendert) {
  const z = zeile(id);
  assert.ok(z, `Hilfe ${id} vorhanden`);
  assert.ok(z.includes(`seit: "${SEIT}"`), `Hilfe ${id} mit seit ${SEIT} (🆕 / Tipp des Tages)`);
  assert.ok(themen.has((z.match(/thema: "([a-z]+)"/) || [])[1]), `Hilfe ${id} hat ein gültiges Thema`);
  assert.ok(/KC-CLUB-HILFE-4820/.test(z), `Hilfe ${id} trägt die Kennung`);
  assert.ok(!/nur: \(\) => !!ICH\?\.admin\b/.test(z), `Hilfe ${id} nicht nur für eine Rolle`);
  assert.ok(!/Admin/i.test(texte(z).replace(/Gruppen-Admins?/g, "")), `Hilfe ${id} ohne das Wort Admin`);
}
assert.ok(zeile("club_kueche").includes("Klammer") && /Termine aus dem Club-Kalender stehen von selbst im Heft/.test(zeile("club_kueche")), "Club-Küche: Klammermarken und Termine aus dem Kalender");
for (const id of ["gebblume_laufband", "gebblume_ableger"]) assert.ok(zeile(id).includes('nur: () => frei("garten")'), `Hilfe ${id} nur mit frei("garten")`);
for (const id of ["gratulieren", "stundenkonto", "geburtstag_laufband"]) assert.ok(!/nur: /.test(zeile(id)), `Hilfe ${id} für alle`);
const ids = [...HILFE.matchAll(/\n  \{ id: "([^"]+)",/g)].map((m) => m[1]);
assert.equal(ids.length, new Set(ids).size, "Hilfe-IDs eindeutig");

// --- Inhalt stimmt mit dem Programm überein ---
// 4.71.0 Kontoauszug
assert.ok(/🧾 Kontoauszug einfach<\/b>/.test(zeile("stundenkonto")) && /🔍 Kontoauszug erweitert<\/b>/.test(zeile("stundenkonto")) && /bei <b>Ansicht<\/b>/.test(zeile("stundenkonto")), "Stundenkonto nennt beide Knöpfe und die Umschaltung");
assert.ok(/<label class="feld"[^>]*>Ansicht\$\{wahl\("kaAnsicht"/.test(programm), "Druckfenster hat die Auswahl „Ansicht“");
// 4.72.0 / 4.73.0 Geburtstag
assert.ok(/Laufschrift<\/b>/.test(zeile("gratulieren")) && /Geburtstags-Zettel an der 📌 Pinnwand/.test(zeile("gratulieren")) && /Mitternacht/.test(zeile("gratulieren")), "Gratulieren: Laufschrift und Zettel ab Mitternacht");
assert.ok(/gebZettelLauf/.test(server), "Server hängt den Geburtstags-Zettel von selbst auf (4.72.0)");
assert.ok(/id: "geb:" \+ g\.person_id, stufe: "gold"/.test(programm) && /g\.person_id !== ICH\?\.person_id/.test(programm), "Laufschrift: Geburtstag gelb, nicht beim Geburtstagskind");
assert.ok(/Das Geburtstagskind selbst sieht sich dort nicht/.test(zeile("geburtstag_laufband")) && /nach den dringenden roten Meldungen/.test(zeile("geburtstag_laufband")), "Geburtstage in der Laufschrift: Reihenfolge und Ausnahme");
// 4.76.0 Geburtstagsblume im Eselsohr
assert.ok(/const ES_GEB_HINWEIS_TAGE = 7\b/.test(programm) && /bis zu 7 Tage lang/.test(zeile("gebblume_laufband")), "Hinweis höchstens 7 Tage");
assert.ok(/!esAn\(\)/.test(app.slice(app.indexOf("function ilGebBlume()"), app.indexOf("function esGebBlumeAuf()"))) && /Eselsohr ausgeblendet, kommt kein Hinweis/.test(zeile("gebblume_laufband")), "ohne Eselsohr kein Hinweis");
// 4.77.0 Ableger
assert.ok(/ABLEGER_AB_TAGE = 120, ABLEGER_BIS_TAGE = 365, ABLEGER_FRIST_TAGE = 7, ABLEGER_SPAETER_TAGE = 7, GARTEN_ABLEGER_MAX = 12/.test(server), "Server: 120 Tage, 1 Jahr, 7 Tage Frist, 7 Tage später, 12 Ableger");
const ab = zeile("gebblume_ableger");
assert.ok(/Vier Monate/.test(ab) && /<b>7 Tage<\/b>/.test(ab) && /in einer Woche wieder/.test(ab) && /bis zu 12 Ableger/.test(ab) && /ein Jahr alt/.test(ab), "Ableger: Zahlen wie im Server");
assert.ok(/Ableger bilden keine weiteren Ableger/.test(ab) && /erfährt das niemand/.test(ab), "Ableger: keine weiteren Ableger, Ablehnung bleibt still");

// --- Beschriftungen aus den Texten stehen so im Programm ---
const f0 = hilfe.indexOf("const TW_FAQ = ["), FAQ = hilfe.slice(f0, hilfe.indexOf("\n];", f0));
const l0 = hilfe.indexOf("// KC-CLUB-HILFE-4820: Neuheiten 4.71.0–4.82.0 – auch per 🎤"), l1 = hilfe.indexOf("// KC-CLUB-HILFE-4820 Ende", l0), LUPE = hilfe.slice(l0, l1);
assert.ok(l0 > 0 && l1 > l0 && LUPE.length > 500, "Lupe-Block KC-CLUB-HILFE-4820");
const ohneHilfe = programm.replace(HILFE, "").replace(FAQ, "").replace(LUPE, "");
for (const k of ["🧾 Kontoauszug einfach", "🔍 Kontoauszug erweitert", "Einfach – nur deine Stunden", "Erweitert – mit Wunsch, Soll und Buchungen", "💬 Gratulieren", "🎂 Ich möchte auch gratulieren",
  "Deine Geburtstagsblume blüht im Eselsohr", "🌸 Ansehen", "🎁 Ja, verschenken", "⏰ Später", "🙂 Nein, danke", "👥 An alle", "🎁 Verschenken", "🌱 Ableger verschenken", "🌱 Ein Geschenk für dich!",
  "🌱 Einpflanzen", "🌱 Ja, einpflanzen", "🌱 Ablegerbeet", "Ableger von ", "hat deinen Ableger eingepflanzt", "Druckbögen A4 quer", "So wird es ein Heft", "hellgrauen Klammermarken", "Im Kalender"])
  assert.ok(ohneHilfe.includes(k), "Beschriftung steht im Programm: " + k);

// --- Twinkey ---
const faq = (id) => FAQ.split("\n").find((z) => z.includes(`{ id: "${id}",`)) || "";
const fragen = ["geburtstag", "kontoauszug", "kontoauszug-einfach", "geburtstag-pinnwand", "blume-eselsohr", "ableger-verschenken", "ableger-bekommen", "heft-klammern"];
for (const id of fragen) {
  const z = faq(id); assert.ok(z, "Twinkey-Frage " + id);
  const ziel = (z.match(/hzZuEintrag\("h:([a-z_0-9]+)"\)/) || [])[1];
  assert.ok(ziel && zeile(ziel), `Twinkey ${id} führt zu einer vorhandenen Hilfe`);
  const nurH = (zeile(ziel).match(/nur: \(\) => ([^,]+),/) || [])[1], nurF = (z.match(/nur: \(\) => ([^,]+),/) || [])[1];
  if (nurH) assert.equal(nurF, nurH, `Twinkey ${id} hat dieselbe Freigabe wie die Hilfe ${ziel}`);
  assert.ok(!/Admin/i.test(texte(z).replace(/Gruppen-Admins?/g, "")), "Twinkey ohne das Wort Admin: " + id);
}
assert.ok(/Kontoauszug einfach“<\/b>/.test(faq("kontoauszug")) && /Kontoauszug erweitert“<\/b>/.test(faq("kontoauszug")) && !/Zeitraum und Spalten wählen/.test(faq("kontoauszug")), "Twinkey: Kontoauszug nennt beide Knöpfe");
assert.ok(/Laufschrift<\/b>/.test(faq("geburtstag")) && !/Info-Feld<\/b> der Startseite\. Mit einem Tipp schickst du/.test(faq("geburtstag")), "Twinkey: Gratulieren über die Laufschrift");
const fids = [...FAQ.matchAll(/\n  \{ id: "([^"]+)",/g)].map((m) => m[1]);
assert.equal(fids.length, new Set(fids).size, "Twinkey-IDs eindeutig");

// --- Lupe ---
const lupeZiele = [...LUPE.matchAll(/hzZuEintrag\("h:([a-z_0-9]+)"\)/g)].map((m) => m[1]);
for (const h of lupeZiele) assert.ok(zeile(h), "Lupe führt zu vorhandener Hilfe: " + h);
for (const h of [/* stundenkonto und geburtstag_laufband: Lupe-Zeilen stehen seit 4.83.0 (KC-CLUB-HILFE-NACHZUG) direkt darüber */ "gratulieren", "gebblume_laufband", "gebblume_ableger", "club_kueche"]) assert.ok(lupeZiele.includes(h), "Lupe findet " + h);
for (const [h, f] of [["gebblume_laufband", 'frei("garten")'], ["gebblume_ableger", 'frei("garten")'], ["club_kueche", 'frei("magazin")']]) {
  const z = LUPE.split("\n"); const i = z.findIndex((x) => x.includes(`hzZuEintrag("h:${h}")`));
  let j = i; while (j >= 0 && !z[j].includes("...(")) j--;
  assert.ok(j >= 0 && z[j].includes(f), `Lupe: ${h} nur mit ${f}`);
}
assert.ok(!/Admin/i.test(LUPE), "Lupe-Block ohne Admin");

// --- „?“ je Bereich und Videos ---
const sicht = app.slice(app.indexOf("const HZ_SICHT_HILFEN")).slice(0, 6000);
assert.ok(/"start": \[[^\n]*"h:geburtstag_laufband"/.test(sicht), "„?“ auf der Startseite zeigt Geburtstage in der Laufschrift");
assert.ok(/"pinnwand": \[[^\n]*"h:gratulieren"/.test(sicht), "„?“ an der Pinnwand zeigt das Gratulieren");
assert.ok(/"h:geburtstag_laufband": \["mitglieder"\]/.test(app) && /"h:gratulieren": \["mitglieder"\]/.test(app), "Twinkey zeigt zum Geburtstag das Mitglieder-Video");
assert.ok(/\{ id: "mitglieder", stand: "4", zeit: "18\.12\.2026", sym:/.test(app), "Video mitglieder: Fassung 4 vom 18.12.2026");
assert.ok(/x: "Hat heute jemand Geburtstag, steht es auf der Startseite vorn in der Laufschrift und unter Heute wichtig\./.test(videos) && !/x: "Auf der Startseite steht es unter Heute wichtig\. Ein Tipp auf Gratulieren/.test(videos), "Mitglieder-Video erzählt die Laufschrift");

// --- Dokumente (4.74.0): Anleitung V11 und Karteikarten 4.8 – die Hilfe nennt keine alte Fassung ---
assert.ok(/Koecheclub-App_Anleitung_V11\.pdf/.test(app) && /Bilderrechner-Training_Karteikarten_V4\.8\.pdf/.test(app), "Dokumente: V11 und Karteikarten 4.8");
assert.ok(!/Version 10\b|77 Seiten|Karteikarten V?4\.6/.test(HILFE + FAQ), "Hilfe und Twinkey nennen keine alte Fassung der Anleitung");

// --- Version ---
assert.ok(/const APP_VERSION = "(\d+)\.(\d+)\.\d+"/.test(app));
const [, gr, kl] = app.match(/const APP_VERSION = "(\d+)\.(\d+)\.\d+"/).map(Number);
assert.ok(gr > 4 || (gr === 4 && kl >= 82), "App mindestens 4.82.0");
console.log("hilfe-4820: ok");
