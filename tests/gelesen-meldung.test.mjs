// KC-CLUB-GELESEN-MELDUNG (Wunsch Hansi 30.12.2026: „Wenn ein Mitglied meine Nachricht gelesen hat, will ich eine Meldung haben – z. B. Klaus hat
// gerade deine Nachricht von 10:36 gelesen“; nur der Admin · Push nur bei Einzel-Nachrichten · Schalter + je Nachricht). Statische Prüfung (offline).
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8");
const app = programmText(), srv = lies("supabase/functions/kc-club/index.ts"), html = lies("index.html"), css = lies("gestaltung.css"), sql = lies("supabase/migrations/20261230_kc_club_gelesen_meldung.sql");

// Server: beim Öffnen der Unterhaltung – VOR dem Weitersetzen von „gelesen bis“, nicht bei der Vorschau
assert.ok(srv.indexOf("gelesenMelden(ich, id, tn ?? [], msgs ?? []);") > 0 && srv.indexOf("gelesenMelden(ich, id, tn ?? [], msgs ?? []);") < srv.indexOf('.update({ last_read_at: jetzt() }).eq("thread_id", id).eq("person_id", ich.person_id);'), "liest den alten Stand");
assert.ok(/if \(!ich\.nurLesen && p\.vorschau !== true\) gelesenMelden\(/.test(srv), "nicht bei Vorschau oder Nur-Lesen");
const f = srv.slice(srv.indexOf("function gelesenMelden("), srv.indexOf("async function gelesenStand("));
assert.ok(/const admins = new Set\(await adminIds\(\)\), meine = neu\.filter\(\(m: any\) => admins\.has\(m\.sender_person_id\)\)/.test(f), "nur Nachrichten eines Admins");
assert.ok(/m\.sender_person_id !== ich\.person_id && String\(m\.created_at\) > ab/.test(f) && /GM = \{ tage: 7,/.test(srv), "nur bisher Ungelesenes, höchstens 7 Tage alt");
assert.ok(/upsert\(zeilen, \{ onConflict: "message_id,leser", ignoreDuplicates: true \}\)\.select\("message_id,absender"\)/.test(f) && /primary key \(message_id, leser\)/.test(sql), "je Nachricht und Leser genau einmal");
assert.ok(/return w \? !!w\.an : \(ein \?\? \[\]\)\.find\(.*?\)\?\.wert\?\.an !== false;/.test(f), "je Nachricht geht vor dem Schalter; Standard an");
assert.ok(/if \(da\.length\) await db\.rpc\("kc_club_rt_klingeln", \{ p_personen: da, p_art: "gelesenmeldung" \}\)/.test(f), "Admin in der App: Signal über die direkte Leitung");
assert.ok(/if \(fort\.length && tn\.length === 2\) \{/.test(f) && /routerSenden\("club_nachricht_push", \[a\], \{ titel: "👁️ Nachricht gelesen", kurz,/.test(f), "Push nur bei Einzel-Nachrichten und nur, wenn der Admin nicht in der App ist");
assert.ok(/hat gerade deine Nachricht von \$\{gmUhr\(letzte\.created_at\)\} Uhr gelesen/.test(f) && !/body|\.text\b/.test(f), "Wortlaut wie gewünscht – kein Inhalt der Nachricht");
assert.ok(/\.\.\.\(ich\.admin \? \{ gelesen: await gelesenFrisch\(ich\)\.catch\(\(\) => \[\]\) \} : \{\}\)/.test(srv) && /\.is\("gezeigt_am", null\)/.test(srv), "frische Meldungen kommen mit dem Online-Abgleich – nur für den Admin");
assert.ok(/case "nachricht_gelesen_melden": \{\n\s*nurAdmin\(ich\);/.test(srv) && /if \(schluessel === "gelesen_melden" && !ich\.admin\) throw new Fehler\("Nur für den Admin\.", 403\);/.test(srv), "Schalter und je Nachricht: nur der Admin");
assert.ok(/enable row level security/.test(sql) && /revoke all on public\.kc_club_gelesen_meldung from public, anon, authenticated/.test(sql), "Tabellen geschützt");

// App: Texte, Sammeln, einmal je Gerät
const q = app.slice(app.indexOf("const GM_KEY ="), app.indexOf("function gmHinweis("));
const lager = new Map(), gezeigt = [];
const g = new Function("ICH", "sessionStorage", "stillFehler", "setTimeout", "gmHinweis", q + "return { gelesenMeldungen, gmText };")({ admin: true },
  { getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => lager.set(k, v) }, () => {}, (fn) => fn(), (text, t) => gezeigt.push([text, t]));
const z1 = "2026-12-30T09:36:00Z", z2 = "2026-12-30T09:40:00Z";
g.gelesenMeldungen([{ id: "a|1", t: "T1", name: "Klaus", zeit: z1 }, { id: "b|1", t: "T2", name: "Anne", zeit: z1 }, { id: "c|1", t: "T2", name: "Anne", zeit: z2 },
  { id: "e|1", t: "T3", name: "Karla", zeit: z1 }, { id: "e|2", t: "T3", name: "Thomas", zeit: z1 }, { id: "e|3", t: "T3", name: "Leon", zeit: z1 }]);
assert.deepEqual(gezeigt, [["👁️ Klaus hat gerade deine Nachricht von 10:36 gelesen", "T1"], ["👁️ Anne hat gerade deine 2 Nachrichten gelesen", "T2"],
  ["👁️ Karla, Thomas und 1 weitere haben deine Nachricht von 10:36 gelesen", "T3"]], "ein Hinweis je Unterhaltung, mehrere Nachrichten und Leser gesammelt");
g.gelesenMeldungen([{ id: "a|1", t: "T1", name: "Klaus", zeit: z1 }]); assert.equal(gezeigt.length, 3, "dieselbe Meldung nicht zweimal");
const g2 = new Function("ICH", "sessionStorage", "stillFehler", "setTimeout", "gmHinweis", q + "return { gelesenMeldungen };")({ admin: false }, { getItem: () => null, setItem() {} }, () => {}, (fn) => fn(), () => { throw new Error("nicht für Mitglieder"); });
g2.gelesenMeldungen([{ id: "x|1", t: "T", name: "A", zeit: z1 }]);
assert.ok(/if \(s\.art === "gelesenmeldung"\) \{ if \(ICH\?\.admin\) onlinePing\(\); return; \}/.test(app) && /try \{ gelesenMeldungen\(r\.gelesen\); \}/.test(app), "Signal → sofort nachsehen; Antwort → anzeigen");
assert.ok(/h\.onclick = \(\) => \{ weg\(\); spur\("gelesen_meldung"\); if \(!\(thread === chatId && aktuelleAnsicht === "chat"\)\) chatOeffnen\(thread\); \};/.test(app), "Antippen öffnet die Unterhaltung");
assert.ok(/m\.eigen && ICH\?\.admin && typeof m\.gm === "boolean" \? `<button class="knopf" onclick="\$\{zu\}naGelesenMelden\('\$\{id\}', \$\{!m\.gm\}\)">/.test(app), "je Nachricht an/aus im Menü (nur Admin, nur eigene)");
assert.ok(/id="setGelesenZeile"/.test(html) && /onchange="gelesenSetzen\(this\.checked\)"/.test(html) && /body:not\(\.ist-admin\) #setGelesenZeile,/.test(css), "Schalter in den Einstellungen – nur für den Admin sichtbar");
console.log("gelesen-meldung: ok");
