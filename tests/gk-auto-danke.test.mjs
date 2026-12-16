// KC-CLUB-GK-AUTO + KC-CLUB-GK-DANKE (4.63.0, Wunsch Hansi 16.12.2026). Aufruf: node tests/gk-auto-danke.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8"), server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
// ---- Automatisch um 0 Uhr ----
const lauf = server.slice(server.indexOf("async function gkAutoLauf()"), server.indexOf("const gkAutoText"));
assert.ok(server.includes("if (stuendlich) await gkAutoLauf().catch("), "läuft in der stündlichen Wartung");
assert.ok(lauf.includes("if (!GG_STUNDEN.includes(stunde)) return { aus: true };") && lauf.includes("notausLesen()"), "nur in den Geburtstags-Stunden (0 Uhr senden, später nachholen), Notaus beachtet");
assert.ok(lauf.includes('.eq("status", "offen").eq("anlass", "geburtstag")'), "nur offene Geburtstagskarten");
assert.ok(lauf.includes("gebTrifft(String(kind.birth_date), heute)"), "nur am Geburtstag");
assert.ok(lauf.includes('.update({ status: "gesendet", erledigt_am: jetzt() }).eq("id", k.id).eq("status", "offen").select("id")') && lauf.includes("if (!zu?.length) continue;"), "erst markieren, nie doppelt");
assert.ok(lauf.includes("geplantIch(k.gestartet_von)") && lauf.includes('aktionAusfuehren("nachricht_senden", { empfaenger: { personen: [k.fuer_person_id] }'), "im Namen des Starters ans Geburtstagskind");
assert.ok(lauf.includes('.update({ status: "offen", erledigt_am: null }).eq("id", k.id).eq("status", "gesendet")'), "Fehler → wieder offen");
assert.ok(lauf.includes('protokoll(k.gestartet_von, "gk_gemeinsam_gesendet", { karte: k.id, auto: true })'), "Protokoll ohne Text");
const gkAutoText = new Function("APP_URL", server.slice(server.indexOf("const gkAutoText"), server.indexOf("// ---------- 4.63.0 KC-CLUB-GK-DANKE")).replace(/: string|: number/g, "") + "; return gkAutoText;")("https://sire65.github.io/KC-Clubapp/");
const t = gkAutoText("Klaus", 13);
assert.ok(t.includes("Alles Gute zum Geburtstag, Klaus!") && t.includes("13 haben unterschrieben") && t.includes("https://sire65.github.io/KC-Clubapp/#zu=gebkarte"));
assert.ok(/gebkarte: \{ sym: "💌", t: "Deine Geburtstagskarte öffnen", fn: \(\) => gkMeineOeffnen\(\) \}/.test(app), "Link wird in der App zum Knopf");
assert.ok(/SPRUNG_RE = \/https:\\\/\\\/sire65\\\.github\\\.io\\\/KC-Clubapp\\\/#zu=\(\[a-z\]\{2,20\}\)\/g/.test(app), "Sprung-Muster passt zum Link");
// ---- Danke ----
const d = server.slice(server.indexOf('if (a === "gk_danke") {'), server.indexOf('if (a === "gk_unterschreiben") {'));
assert.ok(server.includes('case "gk_danke": {'), "Aktion angemeldet");
assert.ok(d.includes("k.fuer_person_id !== ich.person_id") && d.includes('k.status !== "gesendet"'), "nur das Geburtstagskind, nur verschickte Karten");
assert.ok(d.includes('.eq("aktion", "gk_danke").eq("details->>karte", k.id)') && d.includes("Dein Dank ist schon verschickt"), "einmal je Karte");
assert.ok(d.includes('.filter((id) => id !== ich.person_id)') && d.includes('from("kc_club_gk_unterschrift").select("person_id").eq("karte_id", k.id)'), "an alle, die unterschrieben haben");
assert.ok(d.includes('aktionAusfuehren("nachricht_senden", { empfaenger: { personen: [pid] }, text'), "jeweils Zweiergespräch");
assert.ok(d.includes("details: { karte: k.id, empfaenger: ziel.length }") && !/details: \{[^}]*text/.test(d), "Protokoll ohne Text");
assert.ok(d.includes("txt(p.text, GK_DANKE_MAX)") && server.includes("const GK_DANKE_MAX = 300;"), "Text begrenzt");
// App: Vorschläge, Knopf, gedankt
const m = app.slice(app.indexOf("async function gkMeineOeffnen("), app.indexOf("function gbvVorschau()"));
assert.ok(m.includes('data-w="danke">🙏 Danke an alle sagen</button>') && m.includes("k.gedankt ?"), "Knopf, nach dem Senden Hinweis");
const liste = new Function(m.slice(m.indexOf("const GK_DANKE = ["), m.indexOf("function gkDankeFragen")) + "; return GK_DANKE;")();
assert.ok(liste.length >= 8 && liste.every((x) => x.length <= 300 && /Dank|Danke/.test(x)), "Sprüche");
assert.ok(liste[0].includes("Danke für die schöne Geburtstagskarte! Ich habe mich sehr darüber gefreut."), "Hansis Spruch dabei");
assert.ok(m.includes('data-w="anders">🔀 Anderer Vorschlag') && m.includes('await api("gk_danke", { id: k.id, text }'), "Vorschlag wechseln, senden");
assert.ok(server.includes('"gk_gemeinsam_liste", "gk_unterschreiben", "gk_danke",') && app.includes('"gk_gemeinsam_liste", "gk_unterschreiben", "gk_danke",'), "auch Aushilfen");
console.log("gk-auto-danke: ok");
