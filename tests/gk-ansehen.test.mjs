// KC-CLUB-GK-ANSEHEN (Fund Hansi 18.12.2026 „Karte im Chat nicht abrufbar?“): der Knopf „💌 Deine Geburtstagskarte öffnen“ steht auch beim Absender im Chat –
// wer die Karte gestartet oder unterschrieben hat, sieht die verschickte Karte (30 Tage, nur ansehen). Aufruf: node tests/gk-ansehen.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8") + "\n" + fs.readFileSync(new URL("../teile/hilfetexte.js", import.meta.url), "utf8") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
// ---- Server ----
const l = server.slice(server.indexOf("// Liste: offene Karten – nie die für mich selbst."), server.indexOf('case "fl_informieren": {'));
assert.ok(l.includes("const meine = p.meine === true, dabei = !meine && p.dabei === true;"), "„meine“ hat Vorrang");
const d = l.slice(l.indexOf("if (dabei) {"), l.indexOf("} else ({ data: karten } = meine"));
assert.ok(d.includes('from("kc_club_gk_unterschrift").select("karte_id").eq("person_id", ich.person_id)'), "meine Unterschriften");
assert.ok(d.includes('.eq("status", "gesendet").neq("fuer_person_id", ich.person_id).gt("erledigt_am", gkSeit)'), "nur verschickte, nie die an mich, höchstens 30 Tage");
assert.ok(l.includes("gkSeit = new Date(Date.now() - 30 * 86400000).toISOString()"), "30 Tage");
assert.ok(d.includes('gesendet().eq("gestartet_von", ich.person_id)') && d.includes('gesendet().in("id", usIds)'), "gestartet oder unterschrieben – sonst niemand (auch nicht Admin)");
assert.ok(!/ich\.admin|leitung/.test(d), "kein Sonderrecht für Admin/Clubleitung");
assert.ok(d.includes("if (gestartet.error || unterschrieben.error) throw new Fehler("), "Fehler ist nicht „keine Karte“");
assert.ok(l.includes("darfSenden: !meine && !dabei &&") && l.includes("const gkMeinStart = (k: any) => !meine && !dabei &&"), "nur ansehen: kein Senden, keine „Fehlt noch“-Liste");
assert.ok(l.includes('...(dabei ? { ansicht: "dabei" } : {})') && l.includes("...(dabei ? { nurAnsehen: true, gesendetAm: k.erledigt_am } : {})"), "Antwort gekennzeichnet");
assert.ok(l.includes('.eq("status", "gesendet").eq("fuer_person_id", ich.person_id)') && l.includes('.eq("status", "offen").neq("fuer_person_id", ich.person_id).order("gestartet_am").limit(20)'), "bisherige Listen unverändert");
// ---- App ----
const m = app.slice(app.indexOf("async function gkMeineOeffnen("), app.indexOf("const GK_DANKE = ["));
assert.ok(m.includes("if (!k) return gkGesendetAnsehen();"), "keine Karte an mich → verschickte ansehen");
assert.ok(!app.includes("sie liegt auch in deinem Chat"), "irreführender Hinweis ist weg");
const a = m.slice(m.indexOf("async function gkGesendetAnsehen("));
assert.ok(a.includes('api("gk_gemeinsam_liste", { dabei: true }'), "Abruf");
assert.ok(a.includes('d?.ansicht === "dabei" ? (d.karten || []).filter((k) => k.nurAnsehen) : []'), "älterer Server: nie offene Karten zeigen");
assert.ok(a.includes("if (karten.length === 1) return gkGesendetZeigen(karten[0]);") && a.includes('blattAuf("gkGesendetWahl"'), "eine Karte direkt, mehrere zur Auswahl");
const z = a.slice(a.indexOf("async function gkGesendetZeigen("));
assert.ok(!/gk_danke|gkDankeFragen|gartenGeschenk|data-w="danke"/.test(z), "kein Danke, kein Geschenk für Absender");
assert.ok(z.includes("Du kannst sie hier nur ansehen.") && z.includes("await gkZeichnen(daten)"), "gleiche Zeichnung, Hinweis");
// Titel der Auswahl: Name + Versanddatum (Berliner Zeit), ohne Datum nur der Name
const titel = new Function(a.slice(a.indexOf("const gkGesendetTitel ="), a.indexOf("async function gkGesendetZeigen(")) + "; return gkGesendetTitel;")();
assert.equal(titel({ fuerName: "Klaus", gesendetAm: "2026-12-16T23:04:00Z" }), "Karte für Klaus – verschickt am 17.12.");
assert.equal(titel({ fuerName: "Klaus" }), "Karte für Klaus");
assert.ok(/Hast du eine Karte <b>gestartet oder unterschrieben<\/b>, öffnet derselbe Knopf/.test(app), "Hilfe nachgezogen");
console.log("gk-ansehen: ok");
