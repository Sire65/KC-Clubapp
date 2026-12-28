// KC-CLUB-HILFE-4660 (Wunsch Hansi 16.12.2026 „Prüfe alle Änderungen und passe alle Beschreibungen an, sämtliche Handbücher, Videos, Kurzanleitungen, Lupe,
// Twinkey usw. Alles muss auf den neuesten Stand gebracht werden. Aber nirgends etwas von Admin erwähnen und schreiben“): Neuheiten 3.69.0–4.65.0.
// Aufruf: node tests/hilfe-4660.test.mjs
import { seiteText } from "./seite.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { programmText } from "./programm.mjs";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const app = lies("app.js") + "\n" + lies("teile/hilfetexte.js") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, hilfe = lies("teile/hilfe.js"), videos = lies("teile/videos.js");
const programm = programmText() + seiteText();

// --- HILFE ---
const h0 = app.indexOf("const HILFE = ["), HILFE = app.slice(h0, app.indexOf("\n];", h0));
const zeile = (id) => HILFE.split("\n").find((z) => z.includes(`{ id: "${id}",`)) || "";
const themen = new Set([...app.slice(app.indexOf("const HILFE_THEMEN = ["), app.indexOf("const HILFE_TIPP_THEMA")).matchAll(/\{ id: "([a-z]+)"/g)].map((m) => m[1]));
const neu = ["dienst_tausch", "gehen_fehlt", "karte_danke", "club_kueche", "mitgliederliste_kfz", "anfahrt_km"];
const geaendert = ["register_ziehen", "register_wischen", "zurueck", "dienst_erinnerung", "dp_gruss", "ist_zeiten", "mein_dienst", "dienst_stempeln", "dp_plaene", "ausweis_qr",
  "erstattung", "erstattung_entwurf", "erstattung_zeit", "sonderstunden_ohne_einsatz", "sammelmail", "parkausweis", "adventskalender", "karte_gemeinsam", "schilder", "druckordner",
  "karte_starten", "geburtstag_vogel", "geburtstagsblume", "hoernchen", "club_garten", "weihnachtskarte", "kassen_live"];
for (const id of [...neu, ...geaendert]) {
  const z = zeile(id);
  assert.ok(z, `Hilfe ${id} vorhanden`);
  assert.ok(/seit: "4\.66\.0"/.test(z), `Hilfe ${id} mit seit 4.66.0 (🆕 / Tipp des Tages)`);
  assert.ok(themen.has((z.match(/thema: "([a-z]+)"/) || [])[1]), `Hilfe ${id} hat ein gültiges Thema`);
}
const freigabe = { dienst_tausch: 'frei("dienst_tausch")', gehen_fehlt: 'frei("ist_rueckfrage")', club_kueche: 'frei("magazin")' };
for (const [id, f] of Object.entries(freigabe)) assert.ok(zeile(id).includes(`nur: () => ${f}`), `Hilfe ${id} nur mit ${f}`);
assert.ok(!/nur: /.test(zeile("karte_danke")), "Karte & Danke für alle Mitglieder");
for (const id of ["mitgliederliste_kfz", "anfahrt_km"]) assert.ok(zeile(id).includes("nur: () => !!(ICH?.vorstand || ICH?.admin)") && /\(Clubleitung\)/.test(zeile(id)), `Hilfe ${id} nur für die Clubleitung`);
const ids = [...HILFE.matchAll(/\n  \{ id: "([^"]+)",/g)].map((m) => m[1]);
assert.equal(ids.length, new Set(ids).size, "Hilfe-IDs eindeutig");

// --- „nirgends etwas von Admin erwähnen und schreiben“ ---
// Text = das, was Mitglieder lesen (t und x); Programm-Code (ICH?.admin, zeig-Funktionen) zählt nicht. Einzige Ausnahme: die Rolle „Gruppen-Admin“ einer Chat-Gruppe –
// so heißt sie im Programm selbst (👑), sie hat mit dem Admin der App nichts zu tun.
const texte = (z) => [...z.matchAll(/\b(?:t|x): "((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join(" ");
for (const z of HILFE.split("\n").filter((z) => /^\s+\{ id: "/.test(z))) {
  const id = (z.match(/id: "([^"]+)"/) || [])[1];
  if (/nur: \(\) => !!ICH\?\.admin\b/.test(z)) continue; // ältere, nur für diese Rolle sichtbare Einträge bleiben (Vertrag: nichts Freigegebenes entfernen) – Mitglieder sehen sie nie
  assert.ok(!/Admin/i.test(texte(z).replace(/Gruppen-Admins?/g, "")), "Hilfe ohne das Wort Admin: " + id);
}
const f0 = hilfe.indexOf("const TW_FAQ = ["), FAQ = hilfe.slice(f0, hilfe.indexOf("\n];", f0));
for (const z of FAQ.split("\n").filter((z) => /^\s+\{ id: "/.test(z))) {
  if (/nur: \(\) => !!ICH\?\.admin\b/.test(z)) continue;
  assert.ok(!/Admin/i.test(texte(z).replace(/Gruppen-Admins?/g, "")), "Twinkey ohne das Wort Admin: " + (z.match(/id: "([^"]+)"/) || [])[1]);
}
for (const z of HILFE.split("\n").filter((z) => /seit: "4\.66\.0"/.test(z))) assert.ok(!/nur: \(\) => !!ICH\?\.admin\b/.test(z), "4.66.0: keine Hilfe nur für diese Rolle");
// Verwaltungs-Werkzeuge werden nicht erklärt
for (const id of ["meldungen_ankreuzen", "weiteres_geraet", "am_stand", "finanzbericht", "kassenkarten"]) assert.ok(!zeile(id), "keine Hilfe zu " + id);
// Erklär-Videos für alle und für die Leitung: kein „Admin“ im gesprochenen Text (das eigene Video dieser Rolle und die Gruppen-Rolle ausgenommen)
const a0 = videos.indexOf("const RG_ADMIN = ["), a1 = videos.indexOf("\n];", a0);
assert.ok(a0 > 0 && a1 > a0, "RG_ADMIN gefunden");
const vOhne = videos.slice(0, a0) + videos.slice(a1);
for (const z of vOhne.split("\n")) {
  if (/^\s*\/\//.test(z) || /nur: \(\) => !!ICH\?\.admin\b/.test(z) || /Nur du als Admin/.test(z)) continue;
  for (const m of z.matchAll(/\bx: (?:\(\) => [^"]*)?"((?:[^"\\]|\\.)*)"/g)) assert.ok(!/Admin/.test(m[1].replace(/Gruppen-Admins?|weitere Admins/g, "")), "Video-Text ohne Admin: " + m[1].slice(0, 80));
}
assert.ok(!/Köcheclub Admin/.test(videos), "Beispiel-Absender im Installations-Video heißt „Köcheclub“");

// --- veraltete Aussagen sind weg ---
assert.ok(!/eine von 20 Pflanzen/.test(HILFE) && /eine von 21 Pflanzen/.test(zeile("mein_garten")), "Mein Garten: 21 Pflanzen");
assert.ok(!/Ausschalten: zusammen mit den Advents-Meldungen/.test(zeile("weihnachtskarte")), "Weihnachtskarte: kein Schalter versprochen");
assert.ok(!/Hat jemand aus dem Club Geburtstag, kommt ein Vogel/.test(videos) && !/Hat heute jemand Geburtstag, fliegt ein Vogel/.test(seiteText()), "Geburtstags-Vogel kommt nur zum Geburtstagskind");
assert.ok(!/Register <b>Admin<\/b>|Admin-Zentrale/.test(zeile("kassen_live") + zeile("aufbau_check")), "Kassen live / Aufbau-Check ohne Wegbeschreibung über ein Register dieser Rolle");
assert.ok(!/schVorlage\('bar'\)|rgBueroSchilder\("bar"\)/.test(videos), "Schilder-Video nutzt die Vorlage wm_bar");
assert.ok(/id: "wm_bar"/.test(programm), "Vorlage wm_bar gibt es im Programm");

// --- Beschriftungen aus den Texten stehen so im Programm ---
const ohneHilfe = programm.replace(HILFE, "").replace(FAQ, "");
for (const k of ["🔁 Tauschbörse", "Deine nächsten Dienste", "Deine Angebote", "Zurückziehen", "Gesucht – kannst du übernehmen", "Ich übernehme", "Nur einen Teil", "Doch nicht", "sucht Ersatz",
  "Jetzt gegangen", "Andere Uhrzeit", "Bin noch da", "Deine Geburtstagskarte öffnen", "Deine Karte vom Köcheclub", "Danke an alle sagen", "Anderer Vorschlag", "Danke senden", "Dein Dank ist verschickt",
  "seltene Blume aussuchen", "Ausgabe lesen", "Alle Ausgaben", "Als Heft drucken (Broschüre)", "Beitrag einsenden", "Meine Beiträge", "Dazu passt", "Alle Daten + KFZ", "Anfahrt zum Markt Werne", "✏️ km",
  "Danke, frohe Weihnachten", "Karte öffnen", "🎂 Aussuchen", "Kontoauszug", "In meinem Ordner ablegen", "Filter zurücksetzen", "oder Uhrzeit eintippen", "Nur einen Tag drucken", "Antrag senden", "Position hinzufügen"])
  assert.ok(ohneHilfe.includes(k), "Beschriftung steht im Programm: " + k);

// --- Twinkey ---
const faq = (id) => FAQ.split("\n").find((z) => z.includes(`{ id: "${id}",`)) || "";
const fragen = ["dienst-tauschen", "teil-uebernehmen", "gehen-vergessen", "kochjacke", "dienst-erinnerung-abend", "dienst-bewerten", "km-zum-dienst", "antrag-direkt", "mail-ging-nicht", "uhrzeit-eintippen",
  "ein-tag-drucken", "kontoauszug", "karte-danke", "weihnachtskarte", "register-symbole", "geburtstagsblume", "streifenhoernchen", "club-kueche"];
for (const id of fragen) {
  const z = faq(id); assert.ok(z, "Twinkey-Frage " + id);
  const ziel = (z.match(/hzZuEintrag\("h:([a-z_0-9]+)"\)/) || [])[1];
  assert.ok(ziel && zeile(ziel), `Twinkey ${id} führt zu einer vorhandenen Hilfe`);
  const nurH = (zeile(ziel).match(/nur: \(\) => ([^,]+),/) || [])[1], nurF = (z.match(/nur: \(\) => ([^,]+),/) || [])[1];
  if (nurH) assert.equal(nurF, nurH, `Twinkey ${id} hat dieselbe Freigabe wie die Hilfe ${ziel}`);
}
const fids = [...FAQ.matchAll(/\n  \{ id: "([^"]+)",/g)].map((m) => m[1]);
assert.equal(fids.length, new Set(fids).size, "Twinkey-IDs eindeutig");

// --- Lupe ---
const l0 = hilfe.indexOf("// 4.66.0 KC-CLUB-HILFE-4660: Neuheiten 3.69.0–4.65.0 – auch per 🎤"), LUPE = hilfe.slice(l0, hilfe.indexOf('["🆘", "Wo bin ich? (SOS)"', l0));
assert.ok(l0 > 0 && LUPE.length > 500, "Lupe-Block 4.66.0");
for (const m of LUPE.matchAll(/hzZuEintrag\("h:([a-z_0-9]+)"\)/g)) assert.ok(zeile(m[1]), "Lupe führt zu vorhandener Hilfe: " + m[1]);
for (const [h, f] of [["dienst_tausch", 'frei("dienst_tausch")'], ["gehen_fehlt", 'frei("ist_rueckfrage")'], ["club_kueche", 'frei("magazin")'], ["geburtstagsblume", 'frei("garten")'], ["hoernchen", 'frei("hoernchen")'], ["dienst_stempeln", 'frei("dienst_stempel")']]) {
  const z = LUPE.split("\n"); const i = z.findIndex((x) => x.includes(`hzZuEintrag("h:${h}")`));
  let j = i; while (j >= 0 && !z[j].includes("...(")) j--;
  assert.ok(j >= 0 && z[j].includes(f), `Lupe: ${h} nur mit ${f}`);
}
assert.ok(!/Admin/.test(LUPE.replace(/ICH\?\.admin/g, "")), "Lupe-Block ohne Admin");
assert.ok(/anlieferschein/.test(hilfe), "Lupe findet den Anlieferschein");

// --- „?“ je Bereich und Videos ---
for (const k of ['"h:dienst_tausch"', '"h:gehen_fehlt"', '"h:sonderstunden_ohne_einsatz"', '"h:parkausweis"']) assert.ok(app.slice(app.indexOf("const HZ_SICHT_HILFEN")).slice(0, 6000).includes(k), "„?“ zeigt " + k);
assert.ok(/"h:dienst_tausch": \["dienst"\]/.test(app), "Twinkey zeigt zum Tausch das Dienst-Video");
for (const [id, st] of [["dienst", 5], ["erstattung", 4], ["push", 3], ["oberflaeche", 5]] /* effekte: seit 4.190.0 Fassung 6, tests/hilfe-4890.test.mjs */) assert.ok(new RegExp(`\\{ id: "${id}", stand: "${st}", zeit: "16\\.12\\.2026"`).test(app), `Video ${id}: Fassung ${st} vom 16.12.2026`);
assert.ok(/t: "🔁 Tauschbörse",\n\s+x: "/.test(videos) && /nur: \(\) => frei\("dienst_tausch"\), t: "🔁 Tauschbörse"/.test(videos), "Dienst-Video erzählt die Tauschbörse nur mit Freigabe");

// --- Version ---
assert.ok(/const APP_VERSION = "(\d+)\.(\d+)\.\d+"/.test(app));
const [, gr, kl] = app.match(/const APP_VERSION = "(\d+)\.(\d+)\.\d+"/).map(Number);
assert.ok(gr > 4 || (gr === 4 && kl >= 66), "App mindestens 4.66.0");
console.log("hilfe-4660: ok");
