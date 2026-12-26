// KC-CLUB-ADVENT-TUER24-ABSTIMMUNG (4.145.0, Fund Hansi 24.12.2026: „Erst wenn das 24. Türchen auf ist, darf die Abstimmung für das Frühstück für das
// Mitglied freigeschaltet werden. Jetzt kann man schon vorher abstimmen“ → „wer schon abgestimmt hat, nicht noch mal“).
// Aufruf: node tests/advent-tuer24-abstimmung.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const srv = lies("supabase/functions/kc-club/index.ts"), app = lies("app.js");
// Erkennung wie in der App (Titel „Frühstück“), nur im Dezember freigeschaltete Abstimmungen
assert.ok(/const AK24_TITEL = \/fr\(ü\|ue\)hst\(ü\|ue\)ck\/i;/.test(srv) && /const AK_FRUEHSTUECK = \/fr\(ü\|ue\)hst\(ü\|ue\)ck\/i;/.test(app), "Server und App erkennen dieselbe Abstimmung");
assert.ok(/\.filter\(\(v\) => v\.tag\.slice\(5, 7\) === "12"\)/.test(srv) && /if \(monat > 2 && monat < 12\) return/.test(srv), "nur Dezember-Abstimmungen; außerhalb Dezember–Februar keine Abfrage");
// Wer sie immer sieht: Admin, Ersteller, wer schon abgestimmt hat, wer Türchen 24 (dieses Jahres) geöffnet hat
const g = srv.slice(srv.indexOf("async function ak24Gesperrt"), srv.indexOf("async function vorschlaegeListe(ich: Ich)"));
assert.ok(/const kandidaten = ich\.admin \? \[\] : \(await ak24Liste\(\)\)\.filter\(\(v\) => v\.von !== ich\.person_id\);/.test(g), "Admin und Ersteller sehen sie immer");
assert.ok(/kandidaten\.filter\(\(v\) => !gestimmt\.has\(v\.id\) && !jahre\.includes\(v\.jahr\)\)/.test(g), "schon abgestimmt oder Türchen des Jahres geöffnet → sichtbar");
assert.ok(/if \(!kandidaten\.length\) return new Set\(\);/.test(g), "ohne solche Abstimmung keine weitere Abfrage");
// überall dieselbe Sperre: Liste, Zähler im Start-Paket, Abstimmen
assert.ok(/async function vorschlaegeListe\(ich: Ich\) \{[^\n]*\n\s+const \[liste, gesperrt\] = await Promise\.all\(\[vorschlaegeListeAlle\(ich\), ak24Gesperrt\(ich\)/.test(srv), "Liste ohne die gesperrte Abstimmung");
assert.ok(/const pAk24 = ak24Gesperrt\(ich\)\.catch\(\(\) => new Set<string>\(\)\);/.test(srv) && /x\.art === "abstimmung" && !ak24\.has\(String\(x\.id\)\)/.test(srv) && /\.filter\(\(v: any\) => !ak24\.has\(String\(v\.id\)\)\)/.test(srv), "Zähler (Kachel, Laufschrift) zählen sie erst nach dem Türchen");
assert.ok(/case "vorschlag_stimme": \{[\s\S]{0,500}ak24Gesperrt\(ich\)[^\n]*\.has\(String\(v\.id\)\)\) throw new Fehler\("Diese Frage steckt hinter Türchen 24/.test(srv), "abstimmen erst nach dem Türchen");
// Melden des Türchens: nur 24.–31.12., nur das Jahr
assert.ok(/case "advent_tuer24": \{[\s\S]{0,400}if \(m !== 12 \|\| t < 24\) throw new Fehler/.test(srv) && /schluessel: "advent24", wert: \{ jahre: \[\.\.\.jahre, j\]\.slice\(-5\) \}/.test(srv), "Server merkt nur das Jahr");
assert.ok(/if \(T\.art === "einladung"\) akTuer24Melden\(\)\.finally\(akAntwortLaden\);/.test(app) && /if \(AK24_GEMELDET \|\| !akHeute\(\)\) return;/.test(app) && /api\("advent_tuer24", \{\}, \{ still: true \}\)/.test(app), "App meldet das Öffnen, dann erst die Abstimmung");
// KC-CLUB-ADVENT-TUER24-AUSHILFEN (Fund Hansi 25.12.2026: Leon, Aushilfe): die Meldung muss auch für Aushilfen erlaubt sein – Server und App
for (const [name, q] of [["Server", srv], ["App", app]]) { const i = q.indexOf('  aushilfe: ["mein_dienst"'); assert.ok(i > 0 && q.slice(i, q.indexOf("\n};", i)).includes('"advent_tuer24"'), name + ": Aushilfen dürfen Türchen 24 melden"); }
// KC-CLUB-ADVENT-SCHON-GEANTWORTET (Fund Hansi 26.12.2026: Willfried stimmte zweimal ab): wer geantwortet hat, sieht seine Antwort statt „Jetzt antworten“
{ const q = app.slice(app.indexOf("async function akAntwortLaden()"), app.indexOf("function akTextKarte("));
  const zeig = async (v) => { const el = { innerHTML: "" }; await new Function("$", "api", "AK_FRUEHSTUECK", "VORSCHLAG_MAP", "esc", q + "; return akAntwortLaden();")(() => el, async () => ({ vorschlaege: v ? [{ id: "x", art: "abstimmung", status: "offen", titel: "Einladung zum Frühstück", ...v }] : [] }), /fr(ü|ue)hst(ü|ue)ck/i, new Map(), String); return el.innerHTML; };
  const ja = await zeig({ abgestimmt: true, meine: "Ja, gern" }), offen = await zeig({ abgestimmt: false, meine: null });
  assert.ok(ja.includes("✅ Du hast geantwortet: Ja, gern") && ja.includes("Antwort ändern") && !ja.includes("Jetzt antworten"), "schon geantwortet: eigene Antwort, kleiner Knopf zum Ändern");
  assert.ok(offen.includes("Jetzt antworten") && !offen.includes("Du hast geantwortet"), "noch offen: Jetzt antworten");
  assert.ok((await zeig(null)).includes("sobald Hansi die Frage freigeschaltet hat"), "keine Abstimmung: Hinweis wie bisher");
  assert.ok(/vorschlaegeLaden\(\); neuLaden\(\); akAntwortLaden\(\);/.test(app), "nach dem Abstimmen zeigt das Türchen gleich die Antwort"); }
console.log("advent-tuer24-abstimmung: alle Prüfungen bestanden");
