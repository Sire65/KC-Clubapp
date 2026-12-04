// 4.5.0 KC-CLUB-ONLINE-PUSH-SICHTBAR (04.12.2026, Fund Hansi „Ansage ‚Willfried am Tablet ist jetzt online‘ – in der App aber nicht online“):
// Die Ansage „ist jetzt online“ folgt derselben Regel wie die Online-Liste: steht „weg“ (App weggelegt, seitdem nicht wieder sichtbar), sagt eine
// Hintergrund-Anfrage nichts an – angesagt wird, sobald die sichtbare App die neue Sitzung beginnt. Aufruf: node tests/online-push-sichtbar.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const teil = (a, b) => { const i = server.indexOf(a); return server.slice(i, server.indexOf(b, i)); };
const ohneTypen = (c) => c
  .replace(/, vorab\?: \{ wert: any \} \| null, ansage\?: \{ ich: Ich; req\?: Request \}/, ", vorab, ansage")
  .replace(/\(pid: string/, "(pid").replace(/wer: Ich, /, "wer, ").replace(/data!\./g, "data.").replace(/\(error as any\)/g, "error");
const istWeg = new Function("w", "return " + /const istWeg = \(w: any\) => ([^\n]+);/.exec(server)[1].replace(/;$/, ""));

// Nachgebildete Datenbank: online_seit je Person, Schreiben wird mitgeschrieben
function dbMit(wert) {
  const log = [];
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: wert ? { wert } : null }),
    upsert: async (z) => { log.push(z); wert = z.wert; return {}; } };
  return { db: { from: () => q }, log, stand: () => wert };
}

// --- 1. onlinePushMelden: „weg“ → keine Ansage (Merke bleibt frei); ausSichtbar → Ansage ---
{
  const kopf = teil("async function onlinePushMelden(", "  if ((await onlineZeigenMap(");
  assert.ok(kopf.indexOf("istWeg(os?.wert)") > 0 && kopf.indexOf("istWeg(os?.wert)") < kopf.indexOf("onlinePushMarkeHolen("), "„weg“ wird VOR der Merke geprüft – sonst wäre das 10-Minuten-Fenster verbraucht");
  const code = ohneTypen(kopf) + "  return \"weiter\";\n}";
  const lauf = async (wert, ausSichtbar) => {
    const { db } = dbMit(wert); let marke = 0;
    const f = new Function("db", "istWeg", "ONLINE_PUSH_PAUSE_MS", "onlinePushMarkeHolen", code + "; return onlinePushMelden;")(db, istWeg, 600000, async () => { marke++; return true; });
    const r = await f({ person_id: "KC-P-M0006", vorname: "W", name: "W" }, "", "", ausSichtbar);
    return { r, marke };
  };
  const weg = { seit: "2026-12-03T18:47:28Z", zuletzt: "2026-12-03T18:47:28Z", weg: "2026-12-03T18:47:31Z" }; // Fall vom 04.12.2026
  assert.deepEqual(await lauf(weg, false), { r: undefined, marke: 0 }, "Hintergrund-Anfrage bei „weg“: keine Ansage, Merke unberührt");
  assert.deepEqual(await lauf(weg, true), { r: "weiter", marke: 1 }, "sichtbare App: Ansage");
  assert.deepEqual(await lauf({ seit: "x", zuletzt: "2026-12-03T18:47:28Z" }, false), { r: "weiter", marke: 1 }, "ohne „weg“ (alte App): wie bisher");
  assert.deepEqual(await lauf(null, false), { r: "weiter", marke: 1 }, "ohne Eintrag: wie bisher");
}

// --- 2. onlineSeitMerken: sichtbare App nach „weg“ und ≥ 10 Min. → Ansage; sonst nicht ---
{
  const code = ohneTypen(teil("async function onlineSeitMerken(", "// KC-CLUB-PUSH-NUR-OFFLINE"));
  const jetzt = Date.parse("2026-12-04T05:08:12Z");
  const lauf = async (wert, ansage = { ich: { person_id: "KC-P-M0006" } }, vorab) => {
    const d = dbMit(wert), rufe = [];
    const f = new Function("db", "istWeg", "jetzt", "Date", "ONLINE_SEK", "ONLINE_WEG_TOLERANZ_MS", "ONLINE_PUSH_PAUSE_MS", "nebenbei", "onlinePushMelden", "GERAET_HINWEIS",
      code + "; return onlineSeitMerken;")(d.db, istWeg, () => new Date(jetzt).toISOString(), { now: () => jetzt, parse: Date.parse }, 150, 3000, 600000, (p) => p,
      async (...a) => { rufe.push(a); }, new WeakMap());
    await f("KC-P-M0006", vorab, ansage);
    return { rufe, stand: d.stand() };
  };
  const vorMin = (m) => new Date(jetzt - m * 60000).toISOString();
  // Willfried: gestern weggelegt, heute sichtbar → genau eine Ansage, „weg“ ist danach weg (Liste zeigt ihn)
  const w1 = await lauf({ seit: vorMin(700), zuletzt: vorMin(700), weg: vorMin(699.9) });
  assert.equal(w1.rufe.length, 1, "Ansage beim ersten sichtbaren Lebenszeichen");
  assert.equal(w1.rufe[0][3], true, "als sichtbare Ansage (ohne erneute „weg“-Sperre)");
  assert.equal(istWeg(w1.stand), false, "danach nicht mehr „weg“ → Online-Liste zeigt ihn");
  // kurz weggelegt (2 Min.) und zurück → keine Ansage (wie bisher: unter 10 Min.)
  assert.equal((await lauf({ seit: vorMin(5), zuletzt: vorMin(2), weg: vorMin(1.9) })).rufe.length, 0, "unter 10 Min. keine Ansage");
  // ohne „weg“ sagt weiter die Anmeldung an – hier nichts doppelt
  assert.equal((await lauf({ seit: vorMin(60), zuletzt: vorMin(60) })).rufe.length, 0, "ohne „weg“: Ansage kommt aus der Anmeldung");
  // ohne Ansage-Angabe (alte Aufrufe) nie
  assert.equal((await lauf({ seit: vorMin(700), zuletzt: vorMin(700), weg: vorMin(699.9) }, null)).rufe.length, 0, "ohne ansage nichts");
  // verspäteter Ping kurz nach dem Weglegen → weder Ansage noch Schreiben
  const spaet = await lauf({ seit: vorMin(30), zuletzt: vorMin(0.1), weg: new Date(jetzt - 1000).toISOString() });
  assert.equal(spaet.rufe.length, 0, "verspäteter Ping: keine Ansage");
}

// --- 3. Verdrahtung: beide sichtbaren Wege geben die Ansage mit ---
assert.ok(server.includes('onlineSeitMerken(ich.person_id, mein.get("online_seit") ?? null, { ich, req })'), "Online-Takt der App");
assert.ok(server.includes("onlineSeitMerken(ich.person_id, undefined, { ich, req })") && server.includes("onlineBeiAnfrage(ich, a, p, req);"), "jede sichtbare Anfrage (_sichtbar)");
assert.ok(fs.readFileSync(new URL("../.github/workflows/tests.yml", import.meta.url), "utf8").includes("node tests/online-push-sichtbar.test.mjs"), "läuft in der CI");
console.log("online-push-sichtbar: ok");
