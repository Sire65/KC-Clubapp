// 4.98.0 KC-CLUB-JAHRESWECHSEL (Hansi 20.12.2026): Silvester-/Neujahrsgruß. Aufruf: node tests/jahreswechsel.test.mjs
// Konzept: KICC docs/club-app-jahreswechsel/KONZEPT.md (Tests T1–T17, hier ohne Browser: Zeitregeln, Texte, Merker, Teilen, Sperren)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { programmText } from "./programm.mjs";

const app = programmText(), html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const stueck = (name) => { // ganze Funktion; einzeilige enden am Zeilenende
  const a = app.search(new RegExp(`\\n(async )?function ${name}\\(`)); assert.ok(a >= 0, name);
  const z = app.slice(a + 1, app.indexOf("\n", a + 1)); if (z.trimEnd().endsWith("}") && z.split("{").length === z.split("}").length) return "\n" + z + "\n";
  return app.slice(a, app.indexOf("\n}\n", a) + 2); };
const zeile = (name) => { const a = app.indexOf(`const ${name} =`); assert.ok(a >= 0, name); return app.slice(a, app.indexOf(";\n", a) + 2); };
const block = (name) => { const a = app.indexOf(`const ${name} = [`); assert.ok(a >= 0, name); return app.slice(a, app.indexOf("\n];\n", a) + 4); };

// reine Logik herauslösen
const kern = [block("JW_SILVESTER"), block("JW_NEUJAHR"), zeile("JW_KOPF"), zeile("JW_TEIL_KOPF"), zeile("jwNeuesJahr"), zeile("jwSchluessel"), zeile("jwMerkWert"),
  ...["jwTeile", "jwPhase", "jwGesehen", "jwMerken", "jwNr", "jwName", "jwText", "jwRest", "jwRestText"].map(stueck)].join("\n");
const speicher = new Map();
const localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)) };
const ICH = { person_id: "p-123", vorname: "Hansi" };
const J = new Function("localStorage", "ICH", "akJetzt", "KC_CD", kern + "\nreturn { jwTeile, jwPhase, jwGesehen, jwMerken, jwNr, jwName, jwText, jwRest, jwRestText, JW_SILVESTER, JW_NEUJAHR };")(localStorage, ICH, () => new Date(), { zeile: "Gemeinsam kochen, gemeinsam helfen" });
const berlin = (iso) => J.jwTeile(new Date(iso));

// Zeitregeln (Berliner Zeit, auch wenn das Handy woanders steht – T11)
assert.equal(J.jwPhase(berlin("2026-12-30T22:59:59Z")), null, "T6: 30.12. nichts");
assert.equal(J.jwPhase(berlin("2026-12-30T23:00:00Z")), "silvester", "31.12. 0:00 Berlin = Silvester");
assert.equal(J.jwPhase(berlin("2026-12-31T09:00:00Z")), "silvester", "T1: 31.12. 10 Uhr");
assert.equal(J.jwPhase(berlin("2026-12-31T22:59:59Z")), "silvester", "23:59:59 noch Silvester");
assert.equal(J.jwPhase(berlin("2026-12-31T23:00:00Z")), "neujahr", "0:00 Berlin = Neujahr");
assert.equal(J.jwPhase(berlin("2027-01-01T00:00:00Z")), "neujahr", "T11: New York 31.12. 19 Uhr = 1.1. 1 Uhr Berlin");
assert.equal(J.jwPhase(berlin("2027-01-01T08:00:00Z")), "neujahr", "T4");
assert.equal(J.jwPhase(berlin("2027-01-02T08:00:00Z")), "nachtraeglich", "T5: 2.1.");
assert.equal(J.jwPhase(berlin("2027-01-06T22:59:59Z")), "nachtraeglich", "6.1. 23:59 noch nachträglich");
assert.equal(J.jwPhase(berlin("2027-01-06T23:00:00Z")), null, "T5b: 7.1. nichts");
assert.equal(J.jwPhase(berlin("2027-12-31T12:00:00Z")), "silvester", "läuft jedes Jahr wieder");

// Countdown ab 23 Uhr
assert.equal(J.jwRestText(berlin("2026-12-31T21:59:00Z")), "", "vor 23 Uhr kein Countdown");
assert.equal(J.jwRestText(berlin("2026-12-31T22:18:00Z")), "⏳ Noch 42 Minuten bis 2027");
assert.equal(J.jwRestText(berlin("2026-12-31T22:59:30Z")), "⏳ Noch 30 Sekunden bis 2027!");
assert.equal(J.jwRestText(berlin("2026-12-31T22:59:59Z")), "⏳ Noch 1 Sekunde bis 2027!");
assert.equal(J.jwRest(berlin("2026-12-31T23:00:00Z")), null);

// Merker: einmal je Tag und Gerät (T2), Silvester und Neujahr getrennt, „nachträglich“ nur ohne Neujahrsgruß (T5a)
const sil = berlin("2026-12-31T09:00:00Z"), neu = berlin("2027-01-01T09:00:00Z"), spaet = berlin("2027-01-03T09:00:00Z");
assert.ok(!J.jwGesehen("silvester", sil)); J.jwMerken("silvester", sil); assert.ok(J.jwGesehen("silvester", sil), "T2");
assert.ok(!J.jwGesehen("neujahr", neu), "beide Grüße");
assert.ok(!J.jwGesehen("nachtraeglich", spaet), "T5: nachträglich, wenn Neujahr nicht gesehen");
J.jwMerken("neujahr", neu); assert.ok(J.jwGesehen("nachtraeglich", spaet), "T5a: nach Neujahrsgruß kein „nachträglich“");
assert.ok(!J.jwGesehen("silvester", berlin("2027-12-31T09:00:00Z")), "nächstes Jahr wieder");
assert.deepEqual([...speicher.keys()].sort(), ["kc_club_jw_neujahr", "kc_club_jw_silvester"]);

// Sprüche wörtlich wie freigegeben (6 + 7), fester Spruch je Mitglied und Tag (T7), Vorname (T8)
assert.equal(J.JW_SILVESTER.length, 6); assert.equal(J.JW_NEUJAHR.length, 7);
const t1 = J.jwText("silvester", sil), t2 = J.jwText("silvester", sil);
assert.deepEqual(t1, t2, "T7: gleicher Spruch");
assert.equal(J.jwName(J.JW_SILVESTER[0][0], "Hansi"), "Hallo Hansi! 🥂 Das Jahr ist fast gar – jetzt nur noch kurz ruhen lassen. Komm gut rüber und rutsch gut ins neue Jahr!");
assert.equal(J.jwName(J.JW_SILVESTER[0][0], ""), "Hallo du! 🥂 Das Jahr ist fast gar – jetzt nur noch kurz ruhen lassen. Komm gut rüber und rutsch gut ins neue Jahr!", "T8");
assert.equal(J.jwName(J.JW_SILVESTER[1][0], ""), "Letzter Gang des Jahres! Wir wünschen dir einen guten Rutsch – und dass du mit einem Lächeln ins neue Jahr stolperst. 🎉");
for (const [eigen] of [...J.JW_SILVESTER, ...J.JW_NEUJAHR]) assert.ok(!/\{|\}/.test(J.jwName(eigen, "").replaceAll("{J}", "").replaceAll("{Z}", "")), "ohne Vorname keine Lücke: " + eigen);
const n1 = J.jwText("neujahr", neu, "Hansi");
assert.equal(n1.kopf, "Frohes neues Jahr, Hansi! 🎆"); assert.equal(J.jwText("neujahr", neu, "").kopf, "Frohes neues Jahr! 🎆");
assert.equal(J.jwText("nachtraeglich", spaet, "Hansi").kopf, "Nachträglich ein frohes neues Jahr, Hansi! 🎆");
assert.ok(!/\{[JZV]\}/.test(n1.text) && !/\{[JZV]\}/.test(n1.teilen));
const zIdx = J.JW_NEUJAHR.findIndex(([x]) => x.startsWith("{Z}")); assert.ok(zIdx >= 0, "Club-Spruch-Text");
let zTag = 1; while (J.jwNr(7, `2027-1-${zTag}`) !== zIdx && zTag < 400) zTag++; // irgendein Tag mit diesem Text (Tag > 31 egal – nur Prüfsumme)
assert.equal(J.jwText("neujahr", { j: 2027, m: 1, t: zTag, h: 10, min: 0, s: 0 }, "Hansi").text, "Gemeinsam kochen, gemeinsam helfen: Das bleibt auch 2027 unser Rezept. Schön, dass du dazugehörst!", "Club-Spruch eingesetzt");
assert.ok(J.JW_NEUJAHR.map(([t]) => t.replaceAll("{J}", "2027")).includes("2027 ist wie ein frisches, leeres Schneidebrett. Was du drauflegst, bestimmst du – und wir sind an deiner Seite."));
const verteilt = new Set(Array.from({ length: 40 }, (_, i) => J.jwNr(6, "2026-12-31", "p" + i))); assert.ok(verteilt.size >= 4, "Sprüche verteilt");

// Teilen (T17): ohne eigenen Vornamen, Gruppen-Anrede
for (const p of ["silvester", "neujahr", "nachtraeglich"]) for (const d of [sil, neu, spaet]) { const k = J.jwText(p, d, "Hansi"); assert.ok(!k.teilen.includes("Hansi") && !/\bdu\b|\bdir\b|\bdich\b/.test(k.teilen), p + ": " + k.teilen); }
assert.ok(J.jwText("neujahr", neu).teilen.startsWith("Frohes neues Jahr euch allen! 🎆\n"));

// App-Verträge: Sperren, Start-Haken, kein Server, keine Spur, Unterschrift, Schalter, Teilen ohne automatisches Senden (T9, T14–T16)
const pr = stueck("jwPruefen");
assert.ok(pr.includes('meldungAn("a_advent")') && pr.includes("!jwAn() || !ICH"), "T9: Schalter und Admin-Meldungen");
assert.ok(/aktuelleAnsicht !== "start"\) \{ JW\.offen = true; if \(\+\+JW\.versuche < 100\) setTimeout\(jwPruefen, 3000\); return; \}/.test(pr), "wartet auf freie Startseite");
assert.ok(app.includes("setTimeout(jwPruefen, 7700); /* KC-CLUB-JAHRESWECHSEL */"), "beim Start eingehängt");
assert.ok(app.includes('if (v === "start") try { if (JW.offen) { JW.versuche = 0; setTimeout(jwPruefen, 1800); } } catch (e) { stillFehler(e); }'), "beim Zurückkommen nachholen");
const alle = ["jwPruefen", "jwZeigen", "jwTeilen", "jwInDenClubchat", "jwVorschau", "jwMitternachtStellen"].map(stueck).join("\n");
assert.ok(!/\bapi\(|\bspur\(|fetch\(/.test(alle), "kein Server, keine Spur");
assert.ok(stueck("jwZeigen").includes("Dein Köcheclub Werne"), "Unterschrift");
assert.ok(/gezeigt === "silvester" && p === "neujahr"\) \{ vorlesenStopp\(\); return fuellen\("neujahr", b\); \}/.test(stueck("jwZeigen")), "T3: live zu Neujahr um 0 Uhr");
assert.ok(/if \(!vorschau\) jwMerken\(p, b\)/.test(stueck("jwZeigen")), "Vorschau zählt nicht");
const ch = stueck("jwInDenClubchat");
assert.ok(ch.includes("textVorbelegen(text)") && !/senden\(|absenden\(|nachrichtSenden/.test(ch), "T14: nur vorbelegen, nichts senden");
const tl = stueck("jwTeilen");
assert.ok(tl.includes("navigator.share({ text })") && tl.includes("navigator.clipboard.writeText(text)") && tl.includes("Spruch kopiert ✔"), "T15/T16");
assert.ok(tl.includes('zugang() === "mitglied"'), "Clubchat nur für Mitglieder");
assert.ok(html.includes('id="setJwGruss"') && html.includes("einstellung('jwgruss', this.checked)") && html.includes('onclick="jwVorschau()"'), "Schalter + Vorschau in ⚙️");
assert.ok(app.includes('$("setJwGruss").checked = einst("jwgruss", true);'), "Schalter wird gefüllt");
assert.ok(/@media \(prefers-reduced-motion: reduce\) \{ \.jw-funkeln i, \.jw-huepf/.test(html), "T10: Bewegung reduzieren");
assert.ok(app.includes('id: "jahreswechsel_gruss"'), "Hilfethema");
console.log("jahreswechsel: ok");
