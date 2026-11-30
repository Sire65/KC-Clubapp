// KC-CLUB-ML-KFZ (3.74.0, Wunsch Hansi 30.11.2026): Mitgliederliste „Alle Daten + KFZ“ – statische Prüfung plus Kurzname (offline).
// Aufruf: node tests/ml-kfz.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText();
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
assert.ok(/kfz: \{ sym: "🚙", t: "Alle Daten \+ KFZ", u: "[^"]+", spalten: \["nr", "kurzname", "handy", "festnetz", "mail", "adresse", "kfz"\], quer: true \}/.test(app), "Art „Alle Daten + KFZ“, quer");
assert.ok(/const privat = \["telefon", "adressen", "alle", "kfz"\]\.includes\(ML\.art\);/.test(app), "Fuß „Vertraulich“ auch bei KFZ-Liste");
assert.ok(/kc_club_fahrtprofil"\)\.select\("person_id,kennzeichen"\)\.in\("person_id", ids\)/.test(server), "Server holt Kennzeichen für die Liste");
assert.ok(/case "buero_mitgliederliste": \{\s*nurVorstand\(ich\);/.test(server), "Liste nur für die Clubleitung");
// Kurzname nachrechnen
const m = app.match(/function mlKurzname\(m\) \{[\s\S]*?\n\}/); assert.ok(m, "mlKurzname vorhanden");
const mlKurzname = new Function(m[0] + "; return mlKurzname;")();
assert.equal(mlKurzname({ name: "Klaus Zander", nachname: "Zander", vorname: "Klaus" }), "K. Zander");
assert.equal(mlKurzname({ name: "Hans-Joachim Koch", nachname: "Koch" }), "H.-J. Koch");
assert.equal(mlKurzname({ name: "Anne Reinkober", nachname: "Reinkober", vorname: null }), "A. Reinkober");
assert.equal(mlKurzname({ name: "Cher", nachname: "" }), "Cher");
console.log("ml-kfz: alle Prüfungen bestanden");
