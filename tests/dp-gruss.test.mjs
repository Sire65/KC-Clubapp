// 3.25.0 KC-CLUB-DP-GRUSS: Morgengruß am Diensttag und Änderungs-Nachricht aus dem freigegebenen Sollplan
import assert from "node:assert/strict";
import { DPG, dpgHeute, dpgMorgenText, dpgAenderungen, dpgAenderungText, dpgZeit, dpgTag, dpgVorabendText, dpgJackeSatz } from "../supabase/functions/kc-club/dp-gruss.js";

const plan = (tage) => ({ tage });
const alt = plan([
  { d: "2026-12-04", leute: [{ n: "Manfred Schoppmann", p: "KC-P-M0011", s: [18, 23] }, { n: "Frank Brösel", p: "KC-P-M0003", s: [19.5, 23] }, { n: "Ohne Id", s: [10, 12] }, { n: "Test", p: "KC-P-TEST-1", s: [10, 12] }], ber: [] },
  { d: "2026-12-05", leute: [{ n: "Manfred Schoppmann", p: "KC-P-M0011", s: null }], ber: [{ n: "Klaus Zander", p: "KC-P-M0009", s: [17, 23] }] },
  { d: "2026-12-01", leute: [{ n: "Frank Brösel", p: "KC-P-M0003", s: [9, 12] }], ber: [] },
]);
const neu = plan([
  { d: "2026-12-04", leute: [{ n: "Manfred Schoppmann", p: "KC-P-M0011", s: [18, 23] }, { n: "Frank Brösel", p: "KC-P-M0003", s: [18, 23] }], ber: [] },
  { d: "2026-12-05", leute: [{ n: "Manfred Schoppmann", p: "KC-P-M0011", s: [17, 23] }, { n: "Klaus Zander", p: "KC-P-M0009", s: [12, 16] }], ber: [{ n: "Klaus Zander", p: "KC-P-M0009", s: [18, 23] }] },
  { d: "2026-12-01", leute: [], ber: [] },
]);

assert.equal(DPG.ab, 8);
assert.equal(dpgZeit([17, 23]), "17:00 – 23:00 Uhr");
assert.equal(dpgZeit([19.5, 23]), "19:30 – 23:00 Uhr");
assert.equal(dpgTag("2026-12-04"), "Fr 04.12.");

// heute: nur gültige Kennungen, Dienst und Bereitschaft je Person
const h = dpgHeute(alt, "2026-12-04");
assert.deepEqual([...h.keys()].sort(), ["KC-P-M0003", "KC-P-M0011"], "ohne/Test-Kennung nicht");
assert.equal(dpgHeute(alt, "2026-12-24").size, 0);

// Text wie von Hansi vorgegeben
const m = dpgMorgenText("Manfred", { dienst: [17, 23], ber: null });
assert.equal(m.text, "Hallo Manfred,\n\nheute hast du Dienst von 17:00 – 23:00 Uhr. Wir wünschen dir einen angenehmen Dienst in der Weihnachtsmarkthütte.\n\nLiebe Grüße\nKöcheclub Werne");
assert.equal(m.titel, "🗓️ Heute hast du Dienst"); assert.equal(m.kurz, "Heute Dienst von 17:00 – 23:00 Uhr");
const b = dpgMorgenText("Klaus", { dienst: [12, 16], ber: [18, 23] });
assert.ok(/heute hast du Dienst von 12:00 – 16:00 Uhr und Bereitschaft von 18:00 – 23:00 Uhr\./.test(b.text));
const nb = dpgMorgenText("Ruth", { dienst: null, ber: [13, 17] });
assert.equal(nb.titel, "🛎️ Heute hast du Bereitschaft"); assert.ok(/Bereitschaft von 13:00 – 17:00 Uhr\. Wir melden uns, falls wir dich brauchen\./.test(nb.text));

// Änderungen ab heute (01.12. liegt davor und zählt nicht)
const ae = dpgAenderungen(alt, neu, "2026-12-02");
assert.deepEqual([...ae.keys()].sort(), ["KC-P-M0003", "KC-P-M0009", "KC-P-M0011"]);
assert.equal(ae.get("KC-P-M0003").tage.length, 1, "Frank nur 04.12.");
const t = dpgAenderungText("Frank", ae.get("KC-P-M0003").tage);
assert.ok(t.text.includes("🗓️ Fr 04.12.: jetzt Dienst 18:00 – 23:00 Uhr (vorher Dienst 19:30 – 23:00 Uhr)"), t.text);
assert.ok(dpgAenderungText("Manfred", ae.get("KC-P-M0011").tage).text.includes("🗓️ Sa 05.12.: jetzt Dienst 17:00 – 23:00 Uhr (neu)"));
assert.ok(dpgAenderungText("Klaus", ae.get("KC-P-M0009").tage).text.includes("jetzt Dienst 12:00 – 16:00 Uhr und Bereitschaft 18:00 – 23:00 Uhr (vorher Bereitschaft 17:00 – 23:00 Uhr)"));
const weg = dpgAenderungen(neu, alt, "2026-12-02").get("KC-P-M0009").tage[0];
assert.ok(dpgAenderungText("Klaus", [weg]).text.includes("jetzt Bereitschaft 17:00 – 23:00 Uhr"));
const ganzWeg = dpgAenderungen(alt, plan([]), "2026-12-02").get("KC-P-M0003").tage[0];
assert.ok(dpgAenderungText("Frank", [ganzWeg]).text.includes("🗓️ Fr 04.12.: kein Dienst mehr (vorher Dienst 19:30 – 23:00 Uhr)"));
assert.equal(dpgAenderungen(neu, neu, "2026-12-01").size, 0, "gleicher Plan → keine Nachricht");
console.log("OK – Dienst-Nachrichten aus dem freigegebenen Sollplan (Morgengruß, Änderungen)");
// 3.29.0: an Tagen ohne Kasse Hinweis aufs Stempeln (nur mit Dienst)
assert.ok(dpgMorgenText("Hans", { dienst: [9, 13], ber: null }, true).text.includes("Heute gibt es keine Kasse: Bitte melde dich in der Club-App zum Dienst an und ab"));
assert.ok(!dpgMorgenText("Hans", { dienst: [9, 13], ber: null }).text.includes("keine Kasse") && !dpgMorgenText("Ruth", { dienst: null, ber: [13, 17] }, true).text.includes("keine Kasse"));
console.log("OK – Hinweis an Tagen ohne Kasse");
// 3.59.0 KC-CLUB-DP2-ZWEI-DIENSTE: zwei Dienste am selben Tag
{
  const p2 = { tage: [{ d: "2026-12-03", leute: [{ n: "Hans", p: "KC-P-002", s: [9, 12] }, { n: "Hans", p: "KC-P-002", s: [16, 18], zusatz: 1 }], ber: [] }] };
  const e2 = dpgHeute(p2, "2026-12-03").get("KC-P-002");
  assert.deepEqual(e2.dienste, [[9, 12], [16, 18]]);
  assert.ok(dpgMorgenText("Hans", e2).text.includes("heute hast du Dienst von 09:00 – 12:00 Uhr und von 16:00 – 18:00 Uhr."));
  const a1 = { tage: [{ d: "2026-12-03", leute: [{ n: "Hans", p: "KC-P-002", s: [9, 12] }], ber: [] }] };
  assert.ok(dpgAenderungText("Hans", dpgAenderungen(a1, p2, "2026-12-01").get("KC-P-002").tage).text.includes("jetzt Dienst 09:00 – 12:00 Uhr und 16:00 – 18:00 Uhr (vorher Dienst 09:00 – 12:00 Uhr)"));
  assert.equal(dpgAenderungen(p2, p2, "2026-12-01").size, 0);
  console.log("OK – zwei Dienste am selben Tag");
}
// 3.91.0 KC-CLUB-DP-VORABEND: freundliche Erinnerung am Vorabend
{
  const v = dpgVorabendText("Ruth", { dienst: [11, 14], dienste: [[11, 14]], ber: null }, "2026-12-02", "rot");
  assert.equal(v.titel, "🗓️ Morgen hast du Dienst");
  assert.ok(v.text.startsWith("Hallo Ruth,\n\neine kleine Erinnerung: Morgen, Mittwoch, 02.12., hast du Dienst von 11:00 – 14:00 Uhr in der Weihnachtsmarkthütte."));
  assert.ok(v.text.includes("👨‍🍳 Morgen bitte in roter Kochjacke, sofern vorhanden.") && v.text.includes("Wir wünschen dir schon jetzt einen angenehmen Dienst"));
  const b = dpgVorabendText("Klaus", { dienst: null, dienste: [], ber: [17, 23] }, "2026-12-02", "rot");
  assert.ok(b.titel.includes("Bereitschaft") && !b.text.includes("Kochjacke") && b.text.includes("Danke, dass du bereitstehst"));
  console.log("OK – Vorabend-Erinnerung");
}
// 3.97.0 KC-CLUB-DP-JACKE: Morgengruß mit Kochjacke (Sa/So rot „sofern vorhanden“, sonst weiß; ohne Markttag keine Zeile)
{
  const e = { dienst: [11, 17], dienste: [[11, 17]], ber: null };
  assert.ok(dpgMorgenText("Anne", e, false, "rot").text.includes("Wir wünschen dir einen angenehmen Dienst in der Weihnachtsmarkthütte.\n👨‍🍳 Heute bitte in roter Kochjacke, sofern vorhanden."));
  assert.ok(dpgMorgenText("Anne", e, false, "weiss").text.includes("👨‍🍳 Heute bitte in weißer Kochjacke."));
  assert.ok(!dpgMorgenText("Anne", e, true, "").text.includes("Kochjacke") && !dpgMorgenText("Ruth", { dienst: null, ber: [13, 17] }, false, "rot").text.includes("Kochjacke"));
  assert.equal(dpgJackeSatz("weiss", "Morgen"), "👨‍🍳 Morgen bitte in weißer Kochjacke.");
  console.log("OK – Kochjacke im Morgengruß und am Vorabend");
}
