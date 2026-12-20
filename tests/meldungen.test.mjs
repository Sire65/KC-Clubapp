// 4.17.0 KC-CLUB-MELDUNGEN: Tabelle „Welche Meldungen sind an?“ (Admin) – Registry, Zuordnung jeder Versand-Kennung, Entscheidung je Versand, Sperren in der App
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { MELDUNG_ZEILEN, MELDUNG_SCHLUESSEL, MELDUNG_NUR_PUSH_REGEL, meldungZeile, meldungStand, meldungWahlSaeubern, meldungAppStand, meldungEntscheid, meldungKatalog } from "../supabase/functions/kc-club/meldungen.js";
import { programmText } from "./programm.mjs";

const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const srvDir = "supabase/functions/kc-club/";
const server = readdirSync(new URL("../" + srvDir, import.meta.url)).filter((f) => /\.(ts|js)$/.test(f) && f !== "meldungen.js" && f !== "chess.js").map((f) => lies(srvDir + f)).join("\n");

// 1. Registry: eindeutige Zeilen, jede mit Vorschlag passend zur Art, Wunsch Hansi als Vorschlag
assert.equal(MELDUNG_SCHLUESSEL, "meldungen");
const ids = MELDUNG_ZEILEN.map((z) => z.id);
assert.equal(new Set(ids).size, ids.length, "doppelte Zeile");
for (const z of MELDUNG_ZEILEN) {
  assert.ok(["versand", "app"].includes(z.art) && z.sym && z.t, z.id);
  if (z.art === "app") assert.equal(typeof z.standard.an, "boolean", z.id);
  else assert.ok(typeof z.standard.push === "boolean" && typeof z.standard.mail === "boolean", z.id);
}
const vorschlag = meldungStand({}).zeilen;
for (const id of ["gruss", "advent"]) assert.deepEqual(vorschlag[id], { push: true, mail: true }, id);
for (const id of ["a_gruss", "a_advent", "a_karte"]) assert.deepEqual(vorschlag[id], { an: true }, id);
// 4.24.0 KC-CLUB-GK-MELDUNG: gemeinsame Karte eigene Zeile – Push an, auch wenn die Tabelle schon vorher gespeichert war (ohne diese Zeile)
assert.deepEqual(vorschlag.karte_gemeinsam, { push: true, mail: false }, "gemeinsame Karte: Vorschlag Push");
assert.equal(meldungZeile("club-gk:abc"), "karte_gemeinsam", "club-gk → eigene Zeile");
const altGespeichert = meldungStand({ an: true, wahl: { geburtstag: { push: false, mail: false } } });
assert.deepEqual(altGespeichert.zeilen.karte_gemeinsam, { push: true, mail: false }, "ältere gespeicherte Tabelle → Vorschlag der neuen Zeile");
assert.equal(meldungEntscheid(altGespeichert, "club_nachricht_beide", "club-gk:abc").senden, true, "Push zur gemeinsamen Karte geht raus");
assert.equal(meldungAppStand(meldungStand({ an: true, wahl: { a_infoleiste: { an: false } } })).a_karte, true, "Start-Frage zur Karte bleibt an");
for (const id of ["chat_gruppe", "erinnerungen", "termine", "dienste", "aufgaben", "pinnwand", "sonstiges", "reaktion", "geburtstag", "spiele"]) assert.deepEqual(vorschlag[id], { push: false, mail: false }, id);
for (const id of ["a_tipps", "a_hilfe", "a_neu", "a_pinnwand", "a_ungelesen", "a_rueckfragen", "a_push", "a_einladungen", "a_infoleiste", "a_bewegung", "a_vorschlag"]) assert.deepEqual(vorschlag[id], { an: false }, id);
assert.deepEqual(vorschlag.dienstgruss, { push: true, mail: false }, "Dienstgruß: Vorschlag nur Push");
assert.equal(meldungZeile("club-dp-gruss:2026-12-07:KC-P-1"), "dienstgruss"); assert.equal(meldungZeile("club-dienst-gruss:KC-P-1:2026-12-07"), "dienstgruss");
assert.equal(meldungZeile("club-dienst:KC-P-1:2026-12-07"), "dienstgruss", "Vorabend-Hinweis"); assert.equal(meldungZeile("club-dp-aenderung:x:KC-P-1"), "dienste");
assert.equal(meldungZeile("club-dienst-tausch:x"), "dienste");
assert.equal(meldungStand({}).an, false, "Grundstand nach dem Einspielen: Tabelle wirkt noch nicht");

// 2. Jede Versand-Kennung im Club-Server gehört zu einer Zeile (neue Kennung → hier eintragen, sonst ist sie im Still-Betrieb unter „Alles andere“)
const kennungen = new Set([...server.matchAll(/[`"'](club-[a-z0-9-]+)[:`"'$]/g)].map((m) => m[1]).filter((k) => k !== "club-nachricht"));
const ohne = [...kennungen].filter((k) => meldungZeile(k + ":1") === "sonstiges");
assert.deepEqual(ohne, [], "Kennungen ohne Zeile in meldungen.js: " + ohne.join(", "));
// … und keine Zeile nennt eine Kennung, die es nicht gibt (Tippfehler)
for (const z of MELDUNG_ZEILEN) for (const k of z.kennung || []) assert.ok(k.endsWith("-") ? [...kennungen].some((x) => x.startsWith(k)) || server.includes("`" + k) : kennungen.has(k), `${z.id}: Kennung ${k} kommt im Server nicht vor`);

// 3. Zuordnung
assert.equal(meldungZeile("club-startnachricht:abc"), "gruss");
assert.equal(meldungZeile("club-advent-einladung:2026:KC-P-1"), "advent");
assert.equal(meldungZeile("club-frist:1:2"), "erinnerungen");
assert.equal(meldungZeile("club-hilfe:KC-P-1"), "admin", "„braucht Hilfe mit der App“ geht an den Admin");
assert.equal(meldungZeile("club-hilfe-angebot:1"), "pinnwand", "längerer Name nicht mit club-hilfe verwechseln");
assert.equal(meldungZeile("club-buero-einladung:1"), "termine", "Anfang mit „-“");
assert.equal(meldungZeile("club-gibtsnicht:1"), "sonstiges");
assert.equal(meldungZeile("club-nachricht:1", { wichtigkeit: "notfall" }), "notfall");
assert.equal(meldungZeile("club-nachricht:1", { eilig: true, wichtigkeit: "hoch" }), "express");
assert.equal(meldungZeile("club-nachricht:1", { kcGruppe: true }), "chat_gruppe");
assert.equal(meldungZeile("club-nachricht:1", {}), "chat_persoenlich");
assert.equal(meldungZeile("club-nachricht:1:erwaehnt", { kcGruppe: true }), "chat_persoenlich", "@Erwähnung ist persönlich");
assert.equal(meldungZeile("club-nachricht:1:push", { kcGruppe: true }), "chat_gruppe");

// 4. Entscheidung je Versand
const aus = meldungStand({ an: false });
assert.deepEqual(meldungEntscheid(aus, "club_treffen", "club-treffen:1"), { senden: true, zeile: "termine", eventKey: "club_treffen", mail: true }, "Tabelle aus → wie bisher");
const st = meldungStand({ an: true, wahl: { termine: { push: true, mail: false }, dokumente: { push: false, mail: true }, admin: { push: true, mail: true } } });
assert.equal(meldungEntscheid(st, "club_erinnerung", "club-frist:1").senden, false, "nicht angehakt → nicht senden");
assert.equal(meldungEntscheid(st, "club_nachricht", "club-neu-erfunden:1").senden, false, "unbekannt → still");
assert.deepEqual(meldungEntscheid(st, "club_nachricht", "club-startnachricht:1"), { senden: true, zeile: "gruss", eventKey: "club_nachricht", mail: true });
assert.deepEqual(meldungEntscheid(st, "club_treffen", "club-treffen:1"), { senden: true, zeile: "termine", eventKey: MELDUNG_NUR_PUSH_REGEL, mail: false }, "nur Push → Regel ohne E-Mail");
assert.equal(meldungEntscheid(st, "club_treffen_mail", "club-treffen:1").senden, false, "nur Push, Versand war reine Mail → nichts");
assert.deepEqual(meldungEntscheid(st, "club_pinnwand", "club-ablagekorb:1"), { senden: false, zeile: "dokumente" }, "nur Mail, Regel nur Push → nichts");
assert.deepEqual(meldungEntscheid(st, "club_nachricht_beide", "club-ablagekorb:1"), { senden: true, zeile: "dokumente", eventKey: "club_nachricht_mail", mail: true }, "nur Mail → _mail-Regel");
assert.deepEqual(meldungEntscheid(st, "club_fehler", "club-waechter:1"), { senden: true, zeile: "admin", eventKey: "club_fehler", mail: true });
const pers = meldungStand({ an: true }); // Vorschlag: persönlich Push ja, Mail nein
assert.deepEqual(meldungEntscheid(pers, "club_nachricht", "club-nachricht:9", {}), { senden: true, zeile: "chat_persoenlich", eventKey: MELDUNG_NUR_PUSH_REGEL, mail: false });
assert.equal(meldungEntscheid(pers, "club_nachricht_mail", "club-nachricht:9", {}).senden, false, "Mitglied ohne App: Mail-Weg aus → nichts");
assert.equal(meldungEntscheid(pers, "club_nachricht", "club-nachricht:9", { kcGruppe: true }).senden, false, "Gruppe aus");
assert.equal(meldungEntscheid(pers, "club_nachricht_beide", "club-nachricht:9", { wichtigkeit: "notfall" }).eventKey, "club_nachricht_beide", "Notfall bleibt");

assert.equal(meldungEntscheid(pers, "club_nachricht_mail", "club-sammel:KC-P-1:2026-12-06T18").senden, false, "Sammel-E-Mail nur mit ✉️ bei Chats");
assert.equal(meldungEntscheid(meldungStand({ an: true, wahl: { chat_gruppe: { push: false, mail: true } } }), "club_nachricht_mail", "club-sammel:x").senden, true);
assert.equal(meldungZeile("club-ruhezeit:1"), "erinnerungen");

// 5. Eingaben säubern, App-Stand
assert.deepEqual(meldungWahlSaeubern({ gruss: { push: "ja", mail: true }, gibtsnicht: { push: true }, a_tipps: { an: 1 } }), { gruss: { push: false, mail: true }, a_tipps: { an: false } });
assert.equal(meldungAppStand(meldungStand({ an: false })), null);
assert.deepEqual(Object.keys(meldungAppStand(meldungStand({ an: true }))), MELDUNG_ZEILEN.filter((z) => z.art === "app").map((z) => z.id));
assert.ok(meldungKatalog().every((z) => !("kennung" in z)), "Kennungen bleiben auf dem Server");

// 6. Server: zentrale Stelle, Termine, Admin-Aktionen, Start-Daten
const idx = lies(srvDir + "index.ts");
assert.ok(/import \{[^}]*meldungEntscheid[^}]*\} from "\.\/meldungen\.js"/.test(idx), "Server lädt die Registry");
const roh = idx.slice(idx.indexOf("async function routerSendenRoh("), idx.indexOf("const ROUTER_STUECK"));
assert.ok(/meldungEntscheid\(/.test(roh) && roh.indexOf("meldungEntscheid(") < roh.indexOf("sammelAbzweigen("), "Prüfung in routerSendenRoh vor der Sammel-E-Mail");
assert.ok(/opt\.trotzStumm/.test(roh.slice(roh.indexOf("KC-CLUB-MELDUNGEN"), roh.indexOf("KC-CLUB-MELDUNGEN") + 600)), "Nachsenden durch den Admin bleibt ausdrücklich");
assert.ok(/case "meldungen_laden":[\s\S]{0,200}nurAdmin\(ich\)/.test(idx) && /case "meldungen_speichern":[\s\S]{0,200}nurAdmin\(ich\)/.test(idx), "nur Admin");
assert.ok(/meldungen: meldungAppStand\(/.test(idx), "Startdaten tragen den App-Stand");
assert.ok(/kcGruppe: !!grp/.test(idx), "Chat-Versand sagt, ob es eine Gruppe ist");
const ter = lies("supabase/functions/kc-termine/index.ts");
assert.ok(/KC-CLUB-MELDUNGEN/.test(ter) && /kc_club_konfig/.test(ter) && /"meldungen"/.test(ter), "Termine prüfen die Tabelle auch");
const terStd = /const MELDUNG_TERMINE_STANDARD = (\{[^}]*\}), MELDUNG_ADMIN_STANDARD = (\{[^}]*\})/.exec(ter);
assert.ok(terStd, "Vorschläge in kc-termine");
assert.deepEqual(JSON.parse(terStd[1].replace(/(\w+):/g, '"$1":')), vorschlag.termine, "kc-termine: Vorschlag „termine“ wie in meldungen.js");
assert.deepEqual(JSON.parse(terStd[2].replace(/(\w+):/g, '"$1":')), vorschlag.admin, "kc-termine: Vorschlag „admin“ wie in meldungen.js");

// 7. App: Tabelle für den Admin und jede Fenster-Zeile hat eine Sperre
const app = programmText();
assert.ok(/\["meldungen", "🔕", "Meldungen ankreuzen", "app"\]/.test(app), "Admin-Kachel fehlt");
assert.ok(/case "meldungen":/.test(app) && /api\("meldungen_laden"\)/.test(app) && /api\("meldungen_speichern"/.test(app), "Tabelle lädt/speichert");
assert.ok(/const meldungAn = \(id\) =>/.test(app), "meldungAn fehlt");
const sperre = { a_gruss: ["snPruefen"], a_advent: ["adventGrussPruefen", "akFensterPruefen", "jwPruefen"], a_begruessung: ["begruessungPruefen"], a_notfall: ["alarmPruefen", "expressPruefen"],
  a_sicherheit: ["neuesGeraetFragen"], a_ungelesen: ["startHinweisPruefen", "wasNeuZeigen"], a_tipps: ["tippDesTages"], a_hilfe: ["rgHinweisZeigen", "filmHinweisPruefen", "ustPruefen", "einstiegPruefen", "einrichtenEinmal", "ansichtPruefen", "einwOffen"],
  a_neu: ["nachUpdatePruefen"], a_pinnwand: ["pwErinnern"], a_rueckfragen: ["irLaden", "astNachInit", "aeBittePruefen", "eingangHinweisPruefen", "dankeHinweis"], a_push: ["pushPruefen"],
  a_einladungen: ["spEinladung", "gartenTagPruefen", "gbVorschlagPruefen", "geburtstagPruefen"], a_infoleiste: ["ilMeldungen"], a_karte: ["gkNachfragePruefen"], a_bewegung: ["bwEinladungPruefen"], a_vorschlag: ["nuVorschlagPruefen"] };
assert.deepEqual(Object.keys(sperre).sort(), MELDUNG_ZEILEN.filter((z) => z.art === "app").map((z) => z.id).sort(), "jede Fenster-Zeile hat Sperren");
for (const [id, fns] of Object.entries(sperre)) for (const f of fns) {
  const i = app.search(new RegExp(`\\n(async )?function ${f}\\(`)); assert.ok(i >= 0, f);
  const kopf = app.slice(i, i + 700);
  assert.ok(kopf.includes(`meldungAn("${id}")`), `${f}: Sperre meldungAn("${id}") fehlt am Anfang`);
}
console.log("meldungen ✓");
