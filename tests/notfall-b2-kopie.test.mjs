// KC-CORE-NOTFALL-B2 (KICC-F-099): tägliche B2-Kopie – offline, mit nachgebildetem Speicher und erfundenen Daten.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash, webcrypto as wc } from "node:crypto";
import { gzipSync } from "node:zlib";
import { packen } from "../tools/notfall/zweitkopie.mjs";
import { ablegen, pruefen, region, sperreBewerten, mengeBewerten } from "../tools/notfall/b2-kopie.mjs";

const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const GEHEIM = "test-geheimnis", TAG = 864e5, jetzt = Date.parse("2026-12-22T07:23:00Z");
async function verschluesselt(zeilen) {
  const k = await wc.subtle.importKey("raw", createHash("sha256").update(GEHEIM).digest(), { name: "AES-GCM" }, false, ["encrypt"]), iv = wc.getRandomValues(new Uint8Array(12));
  const ct = await wc.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode("kc-backup|gzip") }, k, gzipSync(JSON.stringify(zeilen)));
  return { kc_encrypted: true, compression: "gzip", iv: Buffer.from(iv).toString("base64"), ciphertext: Buffer.from(ct).toString("base64") };
}
const tab = async (n, zeilen, soll = zeilen.length) => ({ table_name: n, row_count: soll, content_hash: "x", privacy_redacted: false, payload: await verschluesselt(zeilen) });
const ordner = fs.mkdtempSync(path.join(os.tmpdir(), "b2t-"));
const datei = (name, am, tabellen) => { const p = path.join(ordner, name); fs.writeFileSync(p, packen({ backup_set: "s-" + name, am }, tabellen)); return p; };
function speicher({ sperre = 30, modus = "GOVERNANCE", belegt = 0 } = {}) {
  const o = new Map();
  return { o, kopf: (k) => o.get(k)?.kopf ?? null, holen: (k) => o.get(k).buf, versionen: () => [{ Size: belegt }, ...[...o].map(([Key, v]) => ({ Key, Size: v.buf.length }))],
    ablegen: (k, d, meta) => o.set(k, { buf: fs.readFileSync(d), kopf: { Metadata: Object.fromEntries(Object.entries(meta).map(([a, b]) => [a, String(b)])), LastModified: new Date(jetzt).toISOString(), ...(sperre ? { ObjectLockMode: modus, ObjectLockRetainUntilDate: new Date(jetzt + sperre * TAG).toISOString() } : {}) } }) };
}
const gut = [await tab("a", [{ i: 1 }, { i: 2 }]), await tab("b", [])];
const d1 = datei("eins", "2026-12-22T01:50:00Z", gut), d2 = datei("zwei", "2026-12-23T01:50:00Z", gut);

// Ablegen: Tag + erster Satz des Monats; Wiederholung lädt nichts doppelt hoch; am Folgetag bleibt der Monatssatz
let s = speicher(), r = ablegen(s, d1, jetzt);
assert.deepEqual(r.getan, ["taeglich/2026-12-22/sicherung.json.gz", "monat/2026-12/sicherung.json.gz"]);
assert.deepEqual(ablegen(s, d1, jetzt).getan, [], "gleicher Satz nicht doppelt");
assert.deepEqual(ablegen(s, d2, jetzt + TAG).getan, ["taeglich/2026-12-23/sicherung.json.gz"], "Monatssatz bleibt");
const frage = (sp, x, rechte = ["readFiles", "writeFiles"], geheim = GEHEIM) => pruefen(sp, { key: x.key, sollSha: x.summe, geheim, rechte });
let p = await frage(s, r);
assert.deepEqual(p.fehler, []); assert.equal(p.tabellen, 2);

// Nie „grün“, wenn etwas nicht stimmt
assert.ok((await frage(s, r, [], "falsch")).fehler.length === 2, "falscher Schlüssel → Fehler");
s.o.get(r.key).buf = Buffer.concat([s.o.get(r.key).buf, Buffer.from("x")]);
assert.match((await frage(s, r)).fehler[0], /Prüfsumme/);
assert.match((await frage(speicher(), r)).fehler[0], /fehlt/);
const dz = datei("zeilen", "2026-12-22T01:50:00Z", [await tab("a", [{ i: 1 }], 2)]); s = speicher(); r = ablegen(s, dz, jetzt);
assert.match((await frage(s, r)).fehler[0], /1\/2 Zeilen/);
for (const [o, rechte, was] of [[{ sperre: 0 }, [], /kein Löschschutz/], [{ sperre: 3 }, [], /zu kurz/], [{}, ["bypassGovernance"], /umgehen/]]) {
  s = speicher(o); r = ablegen(s, d1, jetzt); assert.match((await frage(s, r, rechte)).fehler[0], was);
}
assert.ok(sperreBewerten({ ObjectLockMode: "COMPLIANCE", ObjectLockRetainUntilDate: new Date(jetzt + 30 * TAG).toISOString(), LastModified: new Date(jetzt).toISOString() }, ["bypassGovernance"]).ok, "Compliance lässt sich nicht umgehen");

// Veraltet oder zu voll → nichts ablegen
s = speicher(); assert.throws(() => ablegen(s, d1, jetzt + 3 * TAG), /veraltet/); assert.equal(s.o.size, 0);
s = speicher({ belegt: 4 * 1024 ** 3 }); assert.throws(() => ablegen(s, d1, jetzt), /Speicher-Grenze/); assert.equal(s.o.size, 0);
assert.equal(mengeBewerten(2.5 * 1024 ** 3).stufe, "warnung"); assert.equal(mengeBewerten(1e8).stufe, "ok");

// Nur EU, nur https
assert.equal(region("https://s3.eu-central-003.backblazeb2.com"), "eu-central-003");
assert.throws(() => region("https://s3.us-west-004.backblazeb2.com"), /nicht in der EU/); assert.throws(() => region("http://s3.eu-central-003.backblazeb2.com"), /https/); assert.throws(() => region("s3.eu-central-003.backblazeb2.com"), /https/);

// Ablauf: abgeschaltet ohne Bucket, nur geprüfte Sätze, kein Löschbefehl, Zugang maskiert, Tresor kennt ihn
const w = lies(".github/workflows/notfall-b2-kopie.yml"), t = lies("tools/notfall/b2-kopie.mjs"), z = lies("tools/notfall/zweitkopie.mjs");
assert.ok(/if: vars\.KC_B2_BUCKET != ''/.test(w) && /NUR_GEPRUEFT=1/.test(w) && /where status = 'ok'/.test(z));
assert.ok(/echo "::add-mask::\$KC_BACKUP_KEY"; echo "::add-mask::\$KC_NEON_URL"/.test(w) && !/upload-artifact/.test(w) && !/run:.*\$\{\{/.test(w));
assert.ok(!/delete-object|bypass-governance-retention/.test(t + w), "löscht nie in B2");
assert.ok(lies("notfall-tresor/wrangler.toml").includes("notfall-b2-kopie.yml@refs/heads/main"));
fs.rmSync(ordner, { recursive: true });
console.log("OK – B2-Kopie: ablegen, prüfen, Löschschutz, Grenzen, Ablauf");
