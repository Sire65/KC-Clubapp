// KC-CLUB-CHAT-FILTER (Wunsch Hansi 1.1.2027): Filter in der Chat-Übersicht – Alle → Gelesen → Nicht gelesen → Neu für mich.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8"), css = readFileSync(new URL("../gestaltung.css", import.meta.url), "utf8");
const von = app.indexOf("const UH_FILTER = "), bis = app.indexOf("function uhFilterWeiter()");
assert.ok(von > 0 && bis > von, "Filter-Kern gefunden");
const F = new Function(app.slice(von, bis) + " return { UH_FILTER, UH_FILTER_FOLGE, uhFilterPasst, uhFilterZahlen };")();
assert.deepEqual(F.UH_FILTER_FOLGE, ["", "gelesen", "nicht", "neu"], "Reihenfolge beim Weiterschalten");
const einzelGelesen = { meinStand: { empf: 1, angekommen: 1, gelesen: 1 } }, einzelAngekommen = { meinStand: { empf: 1, angekommen: 1, gelesen: 0 } }, einzelGesendet = { meinStand: { empf: 1, angekommen: 0, gelesen: 0 } };
const gruppeTeil = { meinStand: { empf: 5, angekommen: 5, gelesen: 3 } }, gruppeAlle = { meinStand: { empf: 5, angekommen: 5, gelesen: 5 } }, nieGeschrieben = { ungelesen: 2 }, leer = {};
assert.ok(F.uhFilterPasst(einzelGelesen, "gelesen") && !F.uhFilterPasst(einzelGelesen, "nicht"));
assert.ok(F.uhFilterPasst(einzelAngekommen, "nicht") && F.uhFilterPasst(einzelGesendet, "nicht") && !F.uhFilterPasst(einzelAngekommen, "gelesen"), "angekommen/gesendet = nicht gelesen");
assert.ok(F.uhFilterPasst(gruppeTeil, "nicht") && !F.uhFilterPasst(gruppeTeil, "gelesen") && F.uhFilterPasst(gruppeAlle, "gelesen"), "Gruppe gilt erst als gelesen, wenn alle gelesen haben");
assert.ok(!F.uhFilterPasst(nieGeschrieben, "gelesen") && !F.uhFilterPasst(nieGeschrieben, "nicht") && F.uhFilterPasst(nieGeschrieben, "neu"), "ohne eigene Nachricht weder gelesen noch nicht gelesen");
assert.ok(!F.uhFilterPasst(leer, "neu") && F.uhFilterPasst(leer, "") && F.uhFilterPasst(einzelGelesen, ""), "Alle zeigt alles");
assert.deepEqual(F.uhFilterZahlen([einzelGelesen, einzelAngekommen, einzelGesendet, gruppeTeil, gruppeAlle, nieGeschrieben, leer]), { gelesen: 2, nicht: 3, neu: 1 });
assert.ok(/filter: "", filterZahl: null \};/.test(app) && !/localStorage\.setItem\([^)]*uhFilter/i.test(app), "Filter wird nicht gespeichert – nach Neustart wieder „Alle“");
assert.ok(/if \(UH\.filter\) zeigen = zeigen\.filter\(\(u\) => uhFilterPasst\(u, UH\.filter\)\);/.test(app), "Filter wirkt in der Übersicht");
assert.ok(/onclick="uhGliedSetzen\('\$\{k\}'\)">\$\{t\}<\/button>`\)\.join\(""\)\}\$\{uhFilterKnopf\(\)\}/.test(app), "Knopf steht rechts neben Zeit · Art · Name");
assert.ok(/onclick="uhFilterAus\(\)"/.test(app) && /\.uhf-knopf\.an/.test(css) && /\.uhf-hinweis/.test(css), "Hinweis mit ✕ und Gestaltung");
// KC-CLUB-CHAT-KLAPPKNOPF: ein Knopf statt zwei – Pfeil und Wort zeigen, was beim Antippen passiert
{
  const K = new Function(app.slice(app.indexOf("const uhgAlleKnopf = "), app.indexOf("function uhGliedAlle(auf)")) + " return uhgAlleKnopf;")();
  assert.ok(/onclick="uhGliedAlle\(false\)"/.test(K(true)) && />▲ Zu</.test(K(true)), "etwas offen → ▲ Zu klappt alles zu");
  assert.ok(/onclick="uhGliedAlle\(true\)"/.test(K(false)) && />▼ Auf</.test(K(false)), "alles zu → ▼ Auf klappt alles auf");
  assert.ok(/uhgAlleKnopf\(liste\.some\(\(g\) => \(g\.k in merk \? merk\[g\.k\] : g\.offen\)\)\)/.test(app) && !app.includes('onclick="uhGliedAlle(true)"') && !app.includes('onclick="uhGliedAlle(false)"'), "richtet sich nach dem Sichtbaren; die zwei alten Knöpfe sind weg");
}
console.log("chat-filter: ok");
