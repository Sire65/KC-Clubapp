// 4.5.0 KC-CLUB-DIENST-TAUSCH-MELDEN / -ALLE / -PLANER / -DP3-ENTSCHEIDEN (04.12.2026, Hansi „alle drei bauen und heute einspielen“):
// · „bitte bestätigen“ an alle Planer (Admins + aktive Mitglieder mit Amt Dienstplan/Planer), nicht nur an Admins
// · nach der Bestätigung erfahren es alle anderen aktiven Mitglieder
// · bestätigt/abgelehnt in DP3 → der Club-Server meldet genau einmal dasselbe (dtDp3MeldenLauf, Minuten-Zeitplan)
// Aufruf: node tests/dienst-tausch-melden.test.mjs (offline, nachgebildete Datenbank)
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts");
const block = server.slice(server.indexOf("async function dtPlanerIds("), server.indexOf("// ---------- 2.762.0 KC-CLUB-RUNDER-TISCH (Stufe RT1"));
assert.ok(block.includes("async function dtDp3MeldenLauf("), "Block gefunden");

function welt({ rollen, aktiv, tausch = [] }) {
  const gesendet = [], protokolle = [], signale = [];
  const tabellen = { kc_club_rollen: rollen, kc_club_dienst_tausch: tausch };
  const db = { from: (t) => {
    let zeilen = [...(tabellen[t] || [])], set = null;
    const q = {
      select: () => q, order: () => q, limit: () => q,
      eq: (k, v) => { zeilen = zeilen.filter((z) => z[k] === v); return q; },
      is: (k, v) => { zeilen = zeilen.filter((z) => (z[k] ?? null) === v); return q; },
      update: (s) => { set = s; return q; },
      then: (ok, f) => { if (set) { zeilen.forEach((z) => Object.assign(z, set)); } return Promise.resolve({ data: zeilen, error: null }).then(ok, f); },
    };
    return q;
  } };
  const umwelt = {
    db, TZ: "Europe/Berlin", jetzt: () => "2026-12-04T10:00:00Z",
    aktiveMitglieder: async () => aktiv.map((person_id) => ({ person_id })),
    personen: async (ids) => new Map(ids.map((id) => [id, { display_name: { "KC-P-W": "Winny Wittwer", "KC-P-C": "Christina Brösel" }[id] || id }])),
    dtText: () => "Mi 09.12. 13:00–18:00 Uhr · Hinten",
    dtAus: (r) => r,
    dtSenden: async (ids, probe, vars, schl) => { gesendet.push({ ids: [...ids].sort(), titel: vars.titel, kurz: vars.kurz, schl }); return {}; },
    dtSignal: async (...a) => { signale.push(a); },
    protokoll: async (p, a, d) => { protokolle.push({ p, a, d }); },
    console,
  };
  const namen = Object.keys(umwelt);
  const f = new Function(...namen, stripTypeScriptTypes(block) + "; return { dtPlanerIds, dtMelden, dtDp3MeldenLauf };")(...namen.map((n) => umwelt[n]));
  return { ...f, gesendet, protokolle, signale, tausch };
}
const rollen = [
  { person_id: "KC-P-H", ist_admin: true, aemter: ["Admin IT"] },
  { person_id: "KC-P-D", ist_admin: false, aemter: ["Dienstplanung"] },     // Planer mit Amt
  { person_id: "KC-P-X", ist_admin: false, aemter: ["Dienstplan"] },        // Amt, aber nicht mehr aktiv
  { person_id: "KC-P-K", ist_admin: false, aemter: ["Kassenwart"] },
];
const aktiv = ["KC-P-H", "KC-P-D", "KC-P-K", "KC-P-W", "KC-P-C", "KC-P-M", "KC-P-TEST1"];
const r = { id: "T1", von_person: "KC-P-W", an_person: "KC-P-C", status: "uebernommen", probe: false };

// --- Planer: Admins + aktive Mitglieder mit Amt Dienstplan/Planer ---
{
  const w = welt({ rollen, aktiv });
  assert.deepEqual((await w.dtPlanerIds()).sort(), ["KC-P-D", "KC-P-H"], "Admin + aktives Planer-Amt, nicht Kassenwart, nicht inaktiv");
  await w.dtMelden(r, "uebernehmen", "KC-P-C", null, "KC-P-C");
  const planer = w.gesendet.find((g) => g.titel === "🔁 Dienst-Tausch bitte bestätigen");
  assert.deepEqual(planer.ids, ["KC-P-D", "KC-P-H"], "„bitte bestätigen“ an alle Planer");
  assert.equal(planer.kurz, "Winny → Christina · Mi 09.12. 13:00–18:00 Uhr · Hinten");
  assert.ok(w.gesendet.some((g) => g.ids.join() === "KC-P-W" && g.titel === "🔁 Christina übernimmt deinen Dienst"), "Abgeber erfährt es");
}

// --- Bestätigen: Beteiligte + alle anderen aktiven Mitglieder (ohne Planer selbst, ohne Testkonten) ---
{
  const w = welt({ rollen, aktiv });
  await w.dtMelden({ ...r, status: "bestaetigt" }, "bestaetigen", "KC-P-C", null, "KC-P-H");
  const ok = w.gesendet.find((g) => g.schl === "T1:ok"), alle = w.gesendet.find((g) => g.schl === "T1:alle");
  assert.deepEqual(ok.ids, ["KC-P-C", "KC-P-W"]); assert.equal(ok.titel, "✅ Dienst-Tausch bestätigt");
  assert.deepEqual(alle.ids, ["KC-P-D", "KC-P-K", "KC-P-M"], "alle anderen – nicht Winny/Christina, nicht wer bestätigt hat, keine Testkonten");
  assert.equal(alle.titel, "🔁 Christina übernimmt einen Dienst");
  assert.equal(alle.kurz, "Mi 09.12. 13:00–18:00 Uhr · Hinten: Christina statt Winny");
}

// --- Ablehnen: Grund im Text ---
{
  const w = welt({ rollen, aktiv });
  await w.dtMelden(r, "ablehnen", "KC-P-C", "Bereich voll", "KC-P-H");
  assert.match(w.gesendet[0].kurz, /Bereich voll · der Dienst bleibt bei Winny$/);
  assert.equal(w.gesendet.length, 1, "Ablehnen geht nicht an alle");
}

// --- DP3 hat entschieden: genau einmal melden, protokollieren, Börsen neu laden ---
{
  const tausch = [
    { id: "T1", von_person: "KC-P-W", an_person: "KC-P-C", status: "bestaetigt", probe: false, entschieden_quelle: "dp3", gemeldet_am: null, entschieden_von: "KC-P-H" },
    { id: "T2", von_person: "KC-P-M", an_person: null, status: "abgelehnt", probe: false, entschieden_quelle: "dp3", gemeldet_am: null, entschieden_von: "KC-P-H", grund: "zu spät" },
    { id: "T3", von_person: "KC-P-M", an_person: "KC-P-C", status: "bestaetigt", probe: false, entschieden_quelle: null, gemeldet_am: null }, // Club-App: schon gemeldet
  ];
  const w = welt({ rollen, aktiv, tausch });
  assert.deepEqual(await w.dtDp3MeldenLauf(), { n: 2 });
  assert.deepEqual(w.gesendet.map((g) => g.schl).sort(), ["T1:alle", "T1:ok", "T2:nein"], "dieselben Mitteilungen wie in der Club-App");
  assert.ok(tausch[0].gemeldet_am && tausch[1].gemeldet_am && !tausch[2].gemeldet_am, "gemeldet_am gesetzt – nur DP3-Zeilen");
  assert.deepEqual(w.protokolle.map((x) => [x.p, x.d.id, x.d.aktion, x.d.quelle]), [["KC-P-H", "T1", "bestaetigen", "dp3"], ["KC-P-H", "T2", "ablehnen", "dp3"]]);
  assert.equal(w.signale.length, 1);
  const vorher = w.gesendet.length;
  assert.deepEqual(await w.dtDp3MeldenLauf(), { n: 0 }, "zweiter Lauf: nichts mehr");
  assert.equal(w.gesendet.length, vorher, "nie doppelt");
}

// --- Verdrahtung ---
const aktion = server.slice(server.indexOf('case "dienst_tausch_aktion": {'), server.indexOf('case "dienst_heute": {'));
assert.ok(/await dtMelden\((r|rJetzt), aktion, an, \(set\.grund as string \| null\) \?\? null, ich\.person_id, t\);/.test(aktion), "Club-App nutzt dieselbe Stelle (4.7.0: rJetzt = Teil-Zeiten)");
assert.ok(!aktion.includes("planerIds = await adminIds()"), "nicht mehr nur Admins");
assert.ok(server.includes("const tausch = await dtDp3MeldenLauf().catch(") && server.includes("zusage, tausch, wg });"), "Minuten-Lauf");
const mig = lies("supabase/migrations/20261204_kc_dp_dienst_tausch_entscheiden.sql");
assert.ok(mig.includes("entschieden_quelle = 'dp3', gemeldet_am = null") && mig.includes("where entschieden_quelle = ''dp3'' and gemeldet_am is null"), "Migration markiert und weckt den Zeitplan");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/dienst-tausch-melden.test.mjs"), "läuft in der CI");
console.log("dienst-tausch-melden: ok");
