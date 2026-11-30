// KC-CLUB-SONDER-LADEN-FIX (3.80.0): Der Server darf aus kc_dp_special_events nur Spalten abfragen, die es dort gibt.
// Anlass 30.11.2026: „version“ wurde direkt abgefragt (steht nur im payload) – die Abfrage brach ab, Twinkey zeigte keine Sondereinsätze.
import fs from "fs";
import assert from "assert";
const src = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
// Spalten laut Tabelle kc_dp_special_events (Stand 30.11.2026)
const SPALTEN = new Set(["id", "org_id", "project_id", "event_id", "source_id", "titel", "ort", "art", "termin_status", "datum_von", "datum_bis",
  "folgt_auf", "abstand_tage", "wiederkehrend", "bemerkung", "status", "source_version", "payload", "checksum", "published_at", "updated_at"]);
const re = /from\("kc_dp_special_events"\)\.select\("([^"]*)"\)/g;
let n = 0, m;
while ((m = re.exec(src))) {
  n++;
  for (const teil of m[1].split(",").map((x) => x.trim()).filter(Boolean)) {
    const quelle = teil.includes(":") ? teil.split(":")[1] : teil; // alias:spalte oder alias:payload->feld
    const spalte = quelle.split("->")[0];
    assert.ok(SPALTEN.has(spalte), `kc_dp_special_events hat keine Spalte „${spalte}“ (in select „${m[1]}“)`);
  }
}
assert.ok(n >= 5, "Abfragen auf kc_dp_special_events nicht gefunden");
assert.ok(src.includes("version:payload->version"), "sonderstundenLaden liest die Version aus dem payload");
console.log(`sonder-laden-spalten: ${n} Abfragen geprüft – ok`);
