// 3.69.0 KC-CLUB-ADVENT-NEUTRAL + KC-CLUB-ADVENT-EINLADUNG (Hansi 30.11.2026)
// „Meldung neutral. Nur ein Türchen wartet heute auf dich.“ – „Um alle in die Club-App zu locken, sollten alle eine Meldung Push und E-Mail bekommen:
// Hallo Klaus, schau doch mal in die Club-App. Ab dem ersten Dezember wartet jeden Tag ein Türchen darauf, von dir geöffnet zu werden. Liebe Grüße“
// (Antworten: heute Abend, Mitglieder und Aushilfen, Gruß „Hansi“). Aufruf: node tests/advent-einladung.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const app = lies("app.js"), srv = lies("supabase/functions/kc-club/index.ts");

// --- Laufband neutral: verrät nichts über den Inhalt ---
const lb = app.slice(app.indexOf('add({ id: "advent:" + ah'), app.indexOf('auf: "akZeigen()"', app.indexOf('add({ id: "advent:" + ah')));
assert.ok(lb.includes('t: "Adventskalender: Ein Türchen wartet heute auf dich"'), "Laufband: „Ein Türchen wartet heute auf dich“");
assert.ok(!/Süß|riegel|🍬/.test(lb), "Laufband: kein Hinweis auf Süßigkeiten");

// --- Server: Einladung ---
const c = srv.slice(srv.indexOf('case "advent_einladung": {'), srv.indexOf('return json({ ok: true, empfaenger: leute.length, gesendet, fehler, ruhezeit, push, mail, ohneMail, nichtErreicht });'));
assert.ok(c.length > 200, "Server-Aktion advent_einladung vorhanden");
assert.ok(/nurAdmin\(ich\);/.test(c), "nur Admin");
assert.ok(/\(await freigaben\(\)\)\.adventskalender !== "alle"\) throw/.test(c), "nur, wenn der Kalender für alle freigegeben ist");
assert.ok(/aktion", "advent_einladung"\)/.test(c) && /if \(schon\?\.length\) throw/.test(c), "höchstens einmal im Jahr");
assert.ok(/if \(p\.vorschau === true\) return json/.test(c) && c.indexOf("p.vorschau === true") < c.indexOf("sendenGewaehlt("), "Vorschau verschickt nichts");
assert.ok(/sendenGewaehlt\("club_nachricht", \[m\.person_id\], \["push", "email"\]/.test(c), "je Person Push und E-Mail");
assert.ok(c.includes("Hallo ${vn || \"du\"},\\n\\nschau doch mal in die Club-App. Ab dem 1. Dezember wartet jeden Tag ein Türchen darauf, von dir geöffnet zu werden.") && c.includes("Liebe Grüße\\nHansi"), "Text wie gewünscht, mit Vornamen, Gruß Hansi");
assert.ok(/!ng\.ids\.has\(m\.person_id\) \|\| aushilfen\.has\(m\.person_id\)/.test(c) && /m\.person_id !== ich\.person_id/.test(c), "Mitglieder und Aushilfen (keine Gäste/Passiven), nicht an mich selbst");
assert.ok(!/Süß|Nikolaus|Kinderriegel|Verlosung|Frühstück|Gutschein/.test(c), "Einladung verrät keine Inhalte");
assert.ok(/protokoll\(ich\.person_id, "advent_einladung", \{ empfaenger: leute\.length, gesendet, fehler, ruhezeit, push, mail, ohne_mail: ohneMail, nicht_erreicht: nichtErreicht \}\)/.test(c), "Protokoll nur Zahlen");
// 3.71.0 KC-CLUB-ADVENT-MELDUNG: Meldung sagt, was wirklich passiert ist
assert.ok(/z = r\?\.zustellung\?\.\[m\.person_id\]/.test(c) && /if \(p1\) push\+\+; if \(m1\) mail\+\+;/.test(c), "Server zählt je Person den echten Zustellweg");
const t = new Function(app.slice(app.indexOf("function akEinladungText(r) {"), app.indexOf("async function akEinladung(knopf)")) + "; return akEinladungText;")();
assert.equal(t({ empfaenger: 16, push: 10, mail: 16, ohneMail: 0, nichtErreicht: 0 }), "📣 16 eingeladen · 10 per Push · alle per E-Mail (die E-Mails gehen nach und nach raus)");
assert.equal(t({ empfaenger: 16, push: 10, mail: 14, ohneMail: 2, nichtErreicht: 1 }), "📣 16 eingeladen · 10 per Push · 14 per E-Mail (gehen nach und nach raus) · 2 ohne E-Mail-Adresse · ⚠️ 1 gar nicht erreicht");
assert.ok(!/hat nicht geklappt/.test(app.slice(app.indexOf("async function akEinladung(knopf)"), app.indexOf("// ---------- KC-CLUB-DB-AUFRAEUMEN"))), "kein irreführendes „hat nicht geklappt“ mehr");

// --- App: Knopf unter Freigaben, mit Vorschau und Rückfrage ---
assert.ok(app.includes('f.id === "adventskalender" ?') && app.includes('onclick="akEinladung(this)">📣 Einladung an alle senden (Push + E-Mail)</button>'), "Knopf beim Adventskalender unter Freigaben");
assert.ok(/disabled title="Erst für alle freigeben"/.test(app), "Knopf ausgegraut, solange nicht für alle freigegeben");
const f = app.slice(app.indexOf("async function akEinladung(knopf)"), app.indexOf("// ---------- KC-CLUB-DB-AUFRAEUMEN"));
assert.ok(/api\("advent_einladung", \{ vorschau: true \}\)/.test(f) && f.indexOf("vorschau: true") < f.indexOf("await frage(") && f.indexOf("await frage(") < f.indexOf('api("advent_einladung", {}'), "erst Vorschau, dann Rückfrage, dann senden");
assert.ok(/if \(id === "adventskalender" && fuer === "alle"\) setTimeout\(\(\) => akEinladung\(\), 400\);/.test(app), "beim Freigeben gleich anbieten");
console.log("advent-einladung: ok");
