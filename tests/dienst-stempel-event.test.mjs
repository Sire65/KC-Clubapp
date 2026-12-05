// KC-DP-STEMPEL-EVENT (05.12.2026): Nachtrag aus der App am nächsten Morgen hatte keine event_id → Gehen fehlte im DP2-Istplan.
// Aufruf: node tests/dienst-stempel-event.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const m = fs.readFileSync(new URL("../supabase/migrations/20261205_kc_dp_stempel_event_ergaenzen.sql", import.meta.url), "utf8");
assert.ok(/create trigger kc_dp_stempel_event_ergaenzen before insert on public\.kc_dp_stempel/.test(m), "Trigger vor dem Einfügen");
assert.ok(/if new\.event_id is not null or new\.person_id is null then return new; end if;/.test(m), "vorhandene event_id bleibt unverändert");
assert.ok(/new\.korrektur_von is not null/.test(m) && /s\.art = 'in' and s\.storniert_am is null/.test(m) && /p\.person_id = new\.person_id and p\.work_date = v_tag/.test(m), "Korrektur → offenes Kommen → eigener Dienst");
assert.ok(/count\(distinct p\.event_id\) = 1/.test(m), "nur eindeutige Veranstaltung, sonst leer");
assert.ok(!/security definer/i.test(m) && /revoke all on function public\.kc_dp_stempel_event_ergaenzen\(\) from public, anon, authenticated;/.test(m), "kein Security Definer, keine Aufrufrechte");
console.log("dienst-stempel-event: ok");
