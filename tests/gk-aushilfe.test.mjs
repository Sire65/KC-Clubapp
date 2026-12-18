// KC-CLUB-GK-AUSHILFE (4.62.0, Fund Hansi 16.12.2026: Leon bekam beim Unterschreiben „nur Aushilfe“). Aufruf: node tests/gk-aushilfe.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8"), server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const paket = (q, start) => { const t = q.slice(q.indexOf(start)); return t.slice(t.indexOf("aushilfe: ["), t.indexOf("]", t.indexOf("aushilfe: [")) + 1); };
const a = paket(app, "const ZUGANG_AKTIONEN = {"), s = paket(server, "const ZUGANG_AKTIONEN: Record");
for (const x of ["gk_gemeinsam_liste", "gk_unterschreiben"]) { assert.ok(a.includes(`"${x}"`), "App: " + x); assert.ok(s.includes(`"${x}"`), "Server: " + x); }
for (const x of ["gk_gemeinsam_start", "gk_gemeinsam_ende", "gk_erinnern", "gk_gemeinsam_verlaengern"]) { assert.ok(!a.includes(`"${x}"`) && !s.includes(`"${x}"`), "nicht für Aushilfen: " + x); }
// wer gefragt wird, muss auch unterschreiben können
assert.ok(/async function gkOffenFuer[^]{0,120}ich\.zugang !== "mitglied" && ich\.zugang !== "aushilfe"/.test(server), "Aushilfen werden gefragt");
assert.ok(server.includes('if (ich.zugang !== "mitglied" && ich.zugang !== "aushilfe") throw new Fehler("Gemeinsame Karten gibt es nur für Mitglieder.", 403);'), "Abschnitt lässt Aushilfen zu");
console.log("gk-aushilfe: ok");
