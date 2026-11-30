// KC-CLUB-ZUGANG-GERAET (3.78.0): Admin schaltet ein weiteres Gerät eines Mitglieds frei, ohne die anderen Geräte abzumelden.
// Statische Prüfung (offline, ohne Server): Vertrag App ↔ Server, additive Anmeldung, Rückzug und Datenschutz (nur Fingerabdruck).
// Aufruf: node tests/geraet-freischalten.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";

const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText();
const server = lies("supabase/functions/kc-club/index.ts");
const mig = lies("supabase/migrations/20261130_kc_club_zugang_geraete.sql");

// 1. Die App ruft die beiden neuen Admin-Aktionen auf, und der Server kennt sie.
for (const akt of ["admin_geraet_code", "admin_geraet_link"]) {
  assert.ok(app.includes(`api("${akt}"`), `App ruft ${akt} nicht auf`);
  assert.ok(new RegExp(`case "${akt}":`).test(server), `Server kennt Aktion ${akt} nicht`);
}

// 2. Die Admin-Knöpfe hängen in der Mitgliederliste und die Funktion gibt es.
assert.ok(/function geraetFreischalten\(/.test(app), "geraetFreischalten fehlt in der App");
assert.ok(app.includes('onclick="geraetFreischalten('), "📲-Knopf in der Mitgliederliste fehlt");

// 3. Beide Admin-Wege sind nur für Admins (nurAdmin) und legen einen eigenen Geräte-Token an.
for (const akt of ["admin_geraet_code", "admin_geraet_link"]) {
  const block = server.slice(server.indexOf(`case "${akt}":`), server.indexOf(`case "${akt}":`) + 1600);
  assert.ok(/nurAdmin\(ich\)/.test(block), `${akt}: nurAdmin fehlt`);
  assert.ok(/kc_club_zugang_geraete"\)\.insert\(/.test(block), `${akt}: legt keinen Geräte-Token an`);
  // Datenschutz: nur der Fingerabdruck (sha256) landet in der Tabelle, nie der Token selbst.
  assert.ok(/token_hash: await sha256\(token\)/.test(block), `${akt}: speichert nicht nur den Fingerabdruck`);
  assert.ok(!/token_hash: token\b/.test(block), `${akt}: Klartext-Token in der Datenbank`);
}

// 4. Anmeldung ist additiv: der Geräte-Token wird nur geprüft, wenn der Haupt-Zugang nicht greift (heißer Pfad unverändert).
assert.ok(/if \(!a\) a = await zugangGeraetAnmelden\(hash, version\);/.test(server), "additive Geräte-Anmeldung fehlt in anmeldenDb");
assert.ok(/async function zugangGeraetAnmelden\(/.test(server), "zugangGeraetAnmelden fehlt");
// Der RPC-Aufruf des heißen Pfads bleibt bestehen.
assert.ok(server.includes('db.rpc("kc_club_anmeldung"'), "kc_club_anmeldung (heißer Pfad) fehlt");

// 5. Ein Admin-Code wird auch über einen Geräte-Token eingelöst (kurzcode_einloesen akzeptiert beide Tabellen).
const einloesen = server.slice(server.indexOf('a === "kurzcode_einloesen"'), server.indexOf('a === "kurzcode_einloesen"') + 3200);
assert.ok(/kc_club_zugang_geraete"\)\.select\("person_id"\)/.test(einloesen), "kurzcode_einloesen akzeptiert keine Geräte-Token");

// 6. Rückzug/Sicherheit: neuer Link, Zugang abschalten und „nur dieses Gerät behalten“ löschen die Geräte-Token der Person mit.
for (const [akt, pid] of [["link_erzeugen", "pid"], ["zugang_abschalten", "pid"], ["andere_geraete_abmelden", "ich.person_id"]]) {
  const block = server.slice(server.indexOf(`case "${akt}":`), server.indexOf(`case "${akt}":`) + 2500);
  assert.ok(new RegExp(`kc_club_zugang_geraete"\\)\\.delete\\(\\)\\.eq\\("person_id", ${pid.replace(".", "\\.")}\\)`).test(block),
    `${akt}: löscht die Geräte-Token nicht mit`);
}

// 7. Die neue Tabelle hat RLS und ist nur dem Club-Server (service_role) freigegeben (KC-SUPABASE-GRANTS), nie anon/authenticated.
assert.ok(/create table if not exists public\.kc_club_zugang_geraete/.test(mig), "Tabelle kc_club_zugang_geraete fehlt");
assert.ok(/enable row level security/.test(mig), "RLS fehlt");
assert.ok(/grant select, insert, update, delete on public\.kc_club_zugang_geraete to service_role/.test(mig), "grant an service_role fehlt");
assert.ok(/revoke all on public\.kc_club_zugang_geraete from public, anon, authenticated/.test(mig), "revoke für anon/authenticated fehlt");

// 8. Versionsvertrag: App/sw/version.json gleich und mindestens 3.78.0 (nicht fest 3.78.0 – sonst bricht jede spätere Version den Test).
const vApp = (app.match(/APP_VERSION\s*=\s*"([\d.]+)"/) || [])[1], vJson = JSON.parse(lies("version.json")).version, vSw = (lies("sw.js").match(/const VERSION = "([\d.]+)"/) || [])[1];
const abVersion = (v) => { const [a, b] = String(v).split(".").map(Number); return a > 3 || (a === 3 && b >= 78); };
assert.ok(abVersion(vApp), "APP_VERSION " + vApp + " älter als 3.78.0");
assert.equal(vJson, vApp, "version.json " + vJson + " ≠ APP_VERSION " + vApp);
assert.equal(vSw, vApp, "sw.js " + vSw + " ≠ APP_VERSION " + vApp);

console.log("OK – Weiteres Gerät freischalten: Vertrag, additive Anmeldung, Rückzug und Datenschutz geprüft");
