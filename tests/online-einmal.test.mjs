// KC-CLUB-ONLINE-EINMAL (01.12.2026): Beim Öffnen schickt die App ~8 Anfragen gleichzeitig – die Online-Meldung darf trotzdem nur EINMAL an den
// Versanddienst gehen (vorher bis zu 12 gleiche Aufträge, 11 davon als Doppel abgewiesen und als Fehler 502 gezählt).
// Aufruf: node tests/online-einmal.test.mjs (offline, ohne Server)
import fs from "node:fs";
import assert from "node:assert/strict";
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const stueck = (q, von, bis) => { const a = q.indexOf(von); assert.ok(a >= 0, von); const b = q.indexOf(bis, a); assert.ok(b > a, bis); return q.slice(a, b + bis.length); };

// 1) Einbau: Merke vor allem anderen, Kennung nutzt dasselbe Fenster
const melden = stueck(server, "async function onlinePushMelden(", "\n}\n");
assert.ok(melden.indexOf("onlinePushMarkeHolen(wer.person_id, String(fenster))") > 0 && melden.indexOf("onlinePushMarkeHolen(") < melden.indexOf("onlineZeigenMap("), "Merke wird zuerst geholt");
assert.ok(melden.includes("`club-online:${wer.person_id}:${fenster}${k}`"), "Kennung nutzt dasselbe 10-Minuten-Fenster wie die Merke");
assert.ok(!melden.includes("Math.floor(Date.now() / ONLINE_PUSH_PAUSE_MS)}${k}"), "kein zweites, abweichendes Fenster");

// 2) Echte Funktion gegen eine nachgestellte Tabelle (Primärschlüssel person_id+schluessel, Änderung mit Bedingung wie in Postgres atomar)
const quelle = stueck(server, "async function onlinePushMarkeHolen(", "\n}\n")
  .replace("(pid: string, marke: string): Promise<boolean>", "(pid, marke)").replace("(error as any).code", "error.code");
function tabelle({ kaputt = false } = {}) {
  const zeilen = new Map();
  const schlaf = () => new Promise((ok) => setTimeout(ok, Math.random() * 5));
  return {
    zeilen,
    from() {
      return {
        update(neu) {
          const f = {};
          const q = {
            eq(k, v) { f[k] = v; return q; },
            neq(k, v) { f.neq = v; return q; },
            async select() {
              await schlaf();
              if (kaputt) return { data: null, error: { message: "weg" } };
              const key = `${f.person_id}|${f.schluessel}`, z = zeilen.get(key);
              if (!z || z.wert.marke === f.neq) return { data: [], error: null };
              zeilen.set(key, { ...z, ...neu }); return { data: [{ person_id: f.person_id }], error: null };
            },
          };
          return q;
        },
        async insert(z) {
          await schlaf();
          const key = `${z.person_id}|${z.schluessel}`;
          if (zeilen.has(key)) return { error: { code: "23505" } };
          zeilen.set(key, z); return { error: null };
        },
      };
    },
  };
}
const baue = (db) => new Function("db", "jetzt", `return (${quelle.replace(/^async function onlinePushMarkeHolen/, "async function")})`)(db, () => new Date().toISOString());

// a) 12 gleichzeitige Anfragen, erste Anmeldung überhaupt → genau eine sendet
let db = tabelle(), holen = baue(db);
let r = await Promise.all(Array.from({ length: 12 }, () => holen("KC-P-1", "100")));
assert.equal(r.filter(Boolean).length, 1, "erste Anmeldung: genau eine Anfrage darf senden");
// b) gleiches Fenster noch einmal → keine
r = await Promise.all(Array.from({ length: 5 }, () => holen("KC-P-1", "100")));
assert.equal(r.filter(Boolean).length, 0, "gleiches Fenster: nicht noch einmal");
// c) neues Fenster, wieder 12 gleichzeitig → genau eine
r = await Promise.all(Array.from({ length: 12 }, () => holen("KC-P-1", "101")));
assert.equal(r.filter(Boolean).length, 1, "neues Fenster: genau eine");
assert.equal(db.zeilen.get("KC-P-1|online_push_marke").wert.marke, "101");
// d) andere Person ist unabhängig
r = await Promise.all(Array.from({ length: 6 }, () => holen("KC-P-2", "101")));
assert.equal(r.filter(Boolean).length, 1, "andere Person: eigene Merke");
// e) Datenbank antwortet nicht → wie bisher senden (der Versanddienst entdoppelt dann über die Kennung)
db = tabelle({ kaputt: true }); holen = baue(db);
assert.equal(await holen("KC-P-1", "100"), true, "unklar → senden statt still verschlucken");

console.log("OK online-einmal");
