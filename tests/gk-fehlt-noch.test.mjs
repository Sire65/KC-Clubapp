// KC-CLUB-GK-FEHLT-NOCH (4.60.0, Wunsch Hansi 16.12.2026 „Fehlt-noch-Liste nur für den Starter“). Aufruf: node tests/gk-fehlt-noch.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8"), server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const f = server.slice(server.indexOf('case "gk_gemeinsam_start": case "gk_gemeinsam_liste"'), server.indexOf('case "fl_informieren"'));
// nur der Starter – nicht Admin, nicht Clubleitung, nie bei „meine“ (Karten an mich)
assert.ok(f.includes("const gkMeinStart = (k: any) => !meine && !dabei && k.gestartet_von === ich.person_id;"), "nur wer gestartet hat"); // KC-CLUB-GK-ANSEHEN: auch nicht bei schon verschickten Karten („dabei“)
assert.ok(f.includes("...(gkMeinStart(k) ? { fehlen:"), "fehlen nur für den Starter");
assert.ok(!/fehlen[^\n]*ich\.admin|ich\.vorstand[^\n]*fehlen/.test(f), "kein Admin-/Leitungs-Zugriff auf die Liste");
// Mitgliederliste nur laden, wenn nötig (sparsam)
assert.ok(f.includes("(karten ?? []).some(gkMeinStart) ? await aktiveMitglieder() : []"), "aktive Mitglieder nur bei eigener Karte");
// das Geburtstagskind und wer unterschrieben hat, stehen nicht drin – Logik nachgestellt
const logik = (alle, k, u) => alle.filter((m) => m.person_id !== k.fuer_person_id && !u.some((x) => x.person_id === m.person_id)).map((m) => String(m.display_name || "")).filter(Boolean).sort((x, y) => x.localeCompare(y, "de"));
assert.ok(f.includes("gkAlle.filter((m: any) => m.person_id !== k.fuer_person_id && !u.some((x: any) => x.person_id === m.person_id))"), "gleiche Logik wie im Test");
assert.deepEqual(logik([{ person_id: "k", display_name: "Klaus K" }, { person_id: "h", display_name: "Hansi H" }, { person_id: "a", display_name: "Anne A" }, { person_id: "w", display_name: "Wilfried W" }],
  { fuer_person_id: "k" }, [{ person_id: "h" }]), ["Anne A", "Wilfried W"]);
// App: Liste nur, wenn der Server sie liefert; nichts wird gesendet
const h = app.slice(app.indexOf("function gkFehltHtml(k)"), app.indexOf("async function gkLaeuftZeigen(pid)"));
const gkFehltHtml = new Function("esc", h + "; return gkFehltHtml;")((x) => String(x));
assert.equal(gkFehltHtml({ namen: [] }), "", "ohne fehlen (Nicht-Starter) nichts");
assert.ok(gkFehltHtml({ fehlen: [] }).includes("Alle aktiven Mitglieder haben unterschrieben"));
const t = gkFehltHtml({ fehlen: ["Anne A", "Wilfried W"] });
assert.ok(t.includes("Fehlt noch: 2") && t.includes("Anne A · Wilfried W") && t.includes("nur du siehst das"));
assert.ok(!/api\(/.test(h), "Anzeige ruft nichts auf");
assert.ok(app.includes("${gkFehltHtml(k)}"), "steht unter den Unterschriften");
console.log("gk-fehlt-noch: ok");
