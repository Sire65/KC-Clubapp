// KC-CLUB-WA-HOLEN (Wunsch Hansi 16.11.2026: „Wie kriegen wir WhatsApp-Nachrichten in die Club-App – direkt oder über Umwege?“ → Weg 2 Teilen/Einfügen, „Ja“).
// Aufruf: node tests/wa-holen.test.mjs (offline)
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), html = seiteText();
const teil = (a, b) => { const i = app.indexOf(a); assert.ok(i >= 0, a); return app.slice(i, app.indexOf(b, i)); };
const aufb = teil("const WA_TEL =", "function waEinsetzen("), zu = teil("function waMitgliedZuName(", "function waEinfuegenAuto(");
const lade = (MITGLIEDER = [], ICH = { person_id: "ICH", name: "Hansi H", vorname: "Hansi" }) => new Function("MITGLIEDER", "ICH", aufb + zu + "; return { waAufbereiten, waMitgliedZuName };")(MITGLIEDER, ICH);
const M = [{ person_id: "M", vorname: "Marianne", name: "Marianne Muster" }, { person_id: "A", vorname: "Anne", name: "Anne Alt" }, { person_id: "A2", vorname: "Anne", name: "Anne Neu" }, { person_id: "ICH", vorname: "Hansi", name: "Hansi H" }];
const { waAufbereiten: u, waMitgliedZuName: z } = lade(M);
// WhatsApp-Kopie (Android „[hh:mm, Datum] Name:“ und Export „Datum, hh:mm - Name:“) wird erkannt, Namen kommen mit
const a = u("[21:03, 16.11.2026] Marianne Muster: Hallo Hansi\n[21:04, 16.11.2026] Marianne Muster: Ruf an: 0171 1234567");
assert.equal(a.wa, true); assert.deepEqual(a.namen, ["Marianne Muster"]);
assert.ok(a.text.startsWith("📋 Aus WhatsApp:\nMarianne (21:03): Hallo Hansi") && a.text.includes("[Nummer entfernt]"), "aufbereitet, Nummer entfernt");
assert.equal(u("16.11.26, 21:03 - Anne Neu: Moin").wa, true);
// normaler Text: kein WhatsApp → beim Einfügen bleibt alles wie es ist
assert.ok(!u("Hallo zusammen, morgen 18 Uhr").wa);
// Mitglied zum Namen – nur eindeutig, ich selbst zählt nicht
assert.equal(z(["Marianne"])?.person_id, "M", "Vorname");
assert.equal(z(["Marianne Muster", "Hansi H"])?.person_id, "M", "ganzer Name");
assert.equal(z(["Anne"]), null, "zwei Annes → kein Vorschlag");
assert.equal(z(["Anne Neu"])?.person_id, "A2", "ganzer Name eindeutig");
assert.equal(z(["Mama"]), null);
assert.equal(z(["Marianne", "Anne Neu"]), null, "zwei Personen → kein Vorschlag");
// Einbau
assert.ok(/<textarea id="text" [^>]*onpaste="waEinfuegenAuto\(event\)"/.test(html), "normales Einfügen ins Schreibfeld erkennt WhatsApp-Text (kein neuer Knopf)");
assert.ok(/if \(!w\?\.wa\) return;\n  e\.preventDefault\(\);/.test(app), "nur WhatsApp-Text wird umgewandelt, sonst normales Einfügen");
assert.ok(/if \(!dateien\.length && text\) return waTeilenWahl\(text\);/.test(app), "geteilter Text: selbst wählen (Chat oder Ablagekorb)");
assert.ok(/waTeilenKorb\(\)">📥 In den Ablagekorb/.test(app), "Ablagekorb bleibt wählbar");
assert.ok(/if \(!text \|\| WA_HOLEN\.aus \|\|/.test(app) && /waLieberJetzt\(text\); WA_HOLEN\.aus = false;/.test(app), "übernommener Text öffnet nicht wieder WhatsApp");
// KC-CLUB-TEILEN-IN-CHAT (4.188.0, Hansi 28.12.2026: „Ich möchte die Nachrichten aus WhatsApp direkt in die Club-App haben“ → „Ja, Teilen aus WhatsApp
// so bauen, jedes Mitglied darf“): auch Fotos/Dateien gehen nicht mehr ungefragt in den Ablagekorb – jedes Mitglied wählt Club-Chat oder Korb
{ const q = app.slice(app.indexOf("function geteiltWahl(text, dateien, titel) {"), app.indexOf("async function geteiltKorb()"));
  const lauf = (darfKorb, text, dateien) => { let blatt = "", einfach = null; const TEILEN_ = {};
    const f = new Function("zugangAktion", "teilenWahl", "waAufbereiten", "blattAuf", "einwHtml", "esc", "INIT", "document", q + "; geteiltWahl(...arguments[8]); return TEILEN;");
    let teilen; try { teilen = f(() => darfKorb, (...a) => { einfach = a; }, (t) => ({ wa: false, text: t }), (id, h) => { blatt = h; }, () => "", String, { adminName: "Hansi" }, {}, [text, dateien, ""]); } catch (e) { teilen = e; }
    return { blatt, einfach, teilen }; };
  const foto = { name: "IMG-WA0003.jpg", type: "image/jpeg" }, pdf = { name: "Liste.pdf", type: "application/pdf" };
  assert.ok(/geteiltWahl\(text, dateien, info\.titel\);/.test(app), "geteilte Dateien: erst fragen");
  const a = lauf(true, "Schaut mal!", [foto, foto]);
  assert.ok(a.blatt.includes('class="knopf haupt" onclick="teilenChatWahl()">💬 In einen Club-Chat') && a.blatt.includes('onclick="geteiltKorb()">📥 In den Ablagekorb – Hansi entscheidet') && a.blatt.includes("<b>2 Fotos</b>") && a.blatt.includes("Schaut mal!"), "Club-Chat ist der Hauptknopf, Ablagekorb bleibt wählbar");
  assert.ok(lauf(true, "", [foto, pdf]).blatt.includes("<b>2 Dateien</b>") && lauf(true, "", [pdf]).blatt.includes("<b>1 Datei</b>") && lauf(true, "", [foto]).blatt.includes("<b>1 Foto</b>"), "Zählung");
  const g = lauf(false, "x", [pdf]); assert.ok(g.einfach && g.einfach[0] === "x" && !g.blatt, "ohne Ablagekorb (Gast/Aushilfe): einfache Auswahl wie bisher");
  assert.ok(/async function geteiltKorb\(\) \{[\s\S]{0,200}if \(!\(await ablkAblegen\(t\.text, t\.dateien, t\.titel\)\)\) teilenWahl\(t\.text, t\.dateien\);/.test(app), "Ablagekorb wie bisher; nicht erreichbar → einfache Auswahl");
  assert.ok(/for \(const d of t\.dateien\) \{\s*const e = \{ name: d\.name, laedt: true/.test(app), "im Chat hängen die Dateien am Entwurf – gesendet wird erst mit ➤"); }
console.log("✅ wa-holen: alle Prüfungen bestanden");
