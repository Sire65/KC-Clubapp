// KC-CLUB-ML-KFZ (3.74.0, Wunsch Hansi 30.11.2026): Mitgliederliste „Alle Daten + KFZ“ – statische Prüfung plus Kurzname (offline).
// Aufruf: node tests/ml-kfz.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText();
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
assert.ok(/kfz: \{ sym: "🚙", t: "Alle Daten \+ KFZ", u: "[^"]+", spalten: \["nr", "kurzname", "handy", "festnetz", "mail", "adresse", "kfz"\], quer: true, eng: true \}/.test(app), "Art „Alle Daten + KFZ“, quer und eng");
// 3.75.0 KC-CLUB-ML-EINE-SEITE: eng = kleinere Schrift, flachere Zeilen, keine Umbrüche (passt auf eine A4-Seite)
// 4.15.0 KC-CLUB-ML-GROSS: Grundschrift bleibt (eng 3,1 mm, sonst 3,5 mm), Abstände in em – mlEinpassen vergrößert, bis die A4-Seite gefüllt ist
assert.ok(/const g0 = a\.eng \? 3\.1 : 3\.5, pad = a\.eng \? "\.32em \.52em"/.test(app) && /font-size:var\(--mlg\)/.test(app), "eng: kleinere Grundschrift und flachere Zeilen");
assert.ok(/einpassen: mlEinpassenImRahmen \}/.test(app) && /if \(s\.einpassen\) await s\.einpassen\(\);/.test(app), "Mitgliederliste wird beim Drucken eingepasst");
assert.ok(/const ML_GROSS_MAX = 5, ML_RAND_MM = 12, ML_RESERVE_MM = 4;/.test(app), "Grenzen fürs Einpassen (max. 5 mm Schrift, 12 mm Rand + 4 mm Reserve)");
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
