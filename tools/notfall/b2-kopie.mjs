// KC-CORE-NOTFALL-B2 (KICC-F-099, 22.12.2026, Wunsch Hansi „Kannst du das bauen mit B2?“):
// TÄGLICHE Kopie der neuesten GEPRÜFTEN, verschlüsselten Tagessicherung bei Backblaze B2, mit Löschschutz (Object Lock).
// Ergänzt die wöchentliche Zweitkopie bei Cloudflare und benutzt deren Dateiformat (zweitkopie.mjs) – kein zweiter Sicherungsdienst.
// Spricht nur die S3-Schnittstelle (AWS-Befehlszeile, auf GitHub-Rechnern vorhanden): ein anderer S3-Anbieter braucht nur andere Zugangsdaten.
//   MODUS=ablegen          : DATEI (aus zweitkopie.mjs MODUS=packen NUR_GEPRUEFT=1) hochladen, am Monatsanfang zusätzlich als Monatssatz
//   MODUS=pruefen          : zurücklesen, Prüfsumme vergleichen, ALLE Tabellen entschlüsseln, Löschschutz und Speichermenge prüfen
//   MODUS=wiederherstellen : neuesten (oder SATZ=JJJJ-MM-TT) Satz in ein eigenes Schema notfall_b2_JJJJMMTT der Datenbank ZIEL_URL schreiben,
//                            nur mit BESTAETIGEN=JA; bestehende Tabellen werden nie verändert
// Löscht nie etwas (Aufräumen: Lifecycle-Regel des Buckets). Gibt NIE Inhalte oder Schlüssel aus (öffentliches Repository).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auspacken } from "./zweitkopie.mjs";
import { entschluesseln } from "./sicherung-lesen.mjs";

const GB = 1024 ** 3;
// 10 GB sind je B2-Konto kostenlos; der private Bucket (rund 4 GB) kann im selben Konto liegen. Erwartet werden hier rund 0,3 GB.
export const GRENZEN = { warnGb: 2, stoppGb: 4, sperreTage: 25 };
const sha = (b) => createHash("sha256").update(b).digest("hex");

export function region(endpoint) {
  let u;
  try { u = new URL(endpoint); } catch { throw new Error("KC_B2_ENDPOINT muss mit https:// beginnen"); }
  if (u.protocol !== "https:" && !["127.0.0.1", "localhost"].includes(u.hostname)) throw new Error("KC_B2_ENDPOINT muss mit https:// beginnen");
  const m = u.hostname.match(/^s3\.([a-z0-9-]+)\.backblazeb2\.com$/);
  if (m && !m[1].startsWith("eu-")) throw new Error(`Bucket liegt nicht in der EU (${m[1]}) – KC-Daten nur in der EU ablegen`);
  return m ? m[1] : "us-east-1";
}
export const pfade = (datum) => ({ tag: `taeglich/${datum}/sicherung.json.gz`, monat: `monat/${datum.slice(0, 7)}/sicherung.json.gz` });
export function mengeBewerten(bytes) {
  const gb = bytes / GB;
  return { gb, stufe: gb >= GRENZEN.stoppGb ? "stopp" : gb >= GRENZEN.warnGb ? "warnung" : "ok" };
}
// Löschschutz: ohne Sperre, mit zu kurzer Sperre oder mit einem Schlüssel, der die Sperre umgehen darf, ist die Kopie nicht geschützt.
export function sperreBewerten(kopf, rechte, jetzt = Date.now()) {
  const modus = String(kopf?.ObjectLockMode || ""), bis = Date.parse(kopf?.ObjectLockRetainUntilDate || "");
  if (!modus || !Number.isFinite(bis)) return { ok: false, grund: "kein Löschschutz (Object Lock mit Standard-Dauer im Bucket einschalten)" };
  const abgelegt = Date.parse(kopf.LastModified || "") || jetzt, tage = (bis - abgelegt) / 864e5;
  if (tage < GRENZEN.sperreTage) return { ok: false, grund: `Löschschutz zu kurz (${Math.round(tage)} Tage, nötig 30)` };
  if (modus === "GOVERNANCE" && rechte?.includes("bypassGovernance")) return { ok: false, grund: "der Schlüssel darf den Löschschutz umgehen (bypassGovernance) – Schlüssel ohne dieses Recht anlegen" };
  return { ok: true, modus, bis: new Date(bis).toISOString().slice(0, 10), tage: Math.round(tage) };
}
export async function allesEntschluesseln(j, geheim) {
  const fehler = [];
  for (const t of j.tabellen) {
    try { const n = JSON.parse(await entschluesseln(t.payload, geheim)).length; if (n !== t.row_count) fehler.push(`${t.table_name}: ${n}/${t.row_count} Zeilen`); }
    catch { fehler.push(`${t.table_name}: nicht lesbar`); }
  }
  return { tabellen: j.tabellen.length, fehler };
}

// Dünner Anschluss an die AWS-Befehlszeile. Fehler nur als Kürzel (kein Rohtext im öffentlichen Protokoll).
export function s3Anschluss({ endpoint, bucket, id, schluessel }) {
  const env = { ...process.env, AWS_ACCESS_KEY_ID: id, AWS_SECRET_ACCESS_KEY: schluessel, AWS_DEFAULT_REGION: region(endpoint), AWS_PAGER: "",
    AWS_REQUEST_CHECKSUM_CALCULATION: "when_required", AWS_RESPONSE_CHECKSUM_VALIDATION: "when_required", AWS_EC2_METADATA_DISABLED: "true" };
  delete env.AWS_SESSION_TOKEN; delete env.AWS_PROFILE;
  const aws = (befehl, ...rest) => {
    try { const o = execFileSync("aws", ["s3api", befehl, "--endpoint-url", endpoint, "--bucket", bucket, "--output", "json", ...rest], { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 300000, maxBuffer: 64 * 1024 * 1024 }); return o.trim() ? JSON.parse(o) : {}; }
    catch (e) { const k = String(e.stderr || "").match(/\(([A-Za-z0-9]+)\)/)?.[1] || e.code || "unbekannt"; const f = new Error(`Speicher meldet ${k} bei ${befehl}`); f.kuerzel = k; throw f; }
  };
  return {
    kopf: (key) => { try { return aws("head-object", "--key", key); } catch (e) { if (["404", "NoSuchKey", "NotFound"].includes(e.kuerzel)) return null; throw e; } },
    ablegen: (key, datei, meta) => { const md5 = createHash("md5").update(readFileSync(datei)).digest("base64"); return aws("put-object", "--key", key, "--body", datei, "--content-md5", md5, "--metadata", Object.entries(meta).map(([k, v]) => `${k}=${v}`).join(",")); },
    holen: (key) => { const d = mkdtempSync(join(tmpdir(), "kc-b2-")); try { aws("get-object", "--key", key, join(d, "x")); return readFileSync(join(d, "x")); } finally { rmSync(d, { recursive: true, force: true }); } },
    versionen: () => aws("list-object-versions").Versions || [], // auch alte Fassungen belegen Speicher
  };
}
// Rechte des Schlüssels nur bei Backblaze abfragbar; anderer Anbieter → null (unbekannt)
async function schluesselRechte(endpoint, id, schluessel) {
  if (!new URL(endpoint).hostname.endsWith(".backblazeb2.com")) return null;
  const r = await fetch("https://api.backblazeb2.com/b2api/v3/b2_authorize_account", { headers: { Authorization: "Basic " + Buffer.from(`${id}:${schluessel}`).toString("base64") }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`Backblaze lehnt den Schlüssel ab (HTTP ${r.status})`);
  const s = (await r.json())?.apiInfo?.storageApi, rechte = s?.capabilities ?? s?.allowed?.capabilities;
  if (!Array.isArray(rechte)) throw new Error("Rechte des Schlüssels nicht lesbar");
  return rechte;
}

export function ablegen(s3, datei, jetzt = Date.now()) {
  const buf = readFileSync(datei), j = auspacken(buf), summe = sha(buf), datum = String(j.taken_at).slice(0, 10), p = pfade(datum);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) throw new Error("Datum der Sicherung unlesbar");
  if (jetzt - Date.parse(j.taken_at) > 36 * 36e5) throw new Error(`Neueste geprüfte Sicherung ist veraltet (${datum}) – nichts abgelegt`);
  const m = mengeBewerten(s3.versionen().reduce((n, v) => n + Number(v.Size || 0), 0));
  if (m.stufe === "stopp") throw new Error(`Speicher-Grenze erreicht (${m.gb.toFixed(1)} GB) – nichts abgelegt, damit keine Kosten entstehen`);
  const meta = { sha256: summe, satz: j.backup_set, tabellen: j.tabellen.length }, getan = [];
  for (const key of [p.tag, p.monat]) {
    const da = s3.kopf(key);
    if (da && (key === p.monat || da.Metadata?.sha256 === summe)) continue; // Monatssatz: der erste des Monats bleibt
    s3.ablegen(key, datei, meta); getan.push(key);
  }
  return { datum, summe, key: p.tag, monat: p.monat, getan, tabellen: j.tabellen.length };
}
export async function pruefen(s3, { key, sollSha, geheim, rechte }) {
  const fehler = [], kopf = s3.kopf(key);
  if (!kopf) return { fehler: ["Kopie fehlt im Speicher"] };
  const buf = s3.holen(key);
  if (sha(buf) !== sollSha) return { fehler: ["Zurückgelesene Kopie weicht ab (Prüfsumme)"] };
  const e = await allesEntschluesseln(auspacken(buf), geheim); fehler.push(...e.fehler);
  const sperre = sperreBewerten(kopf, rechte); if (!sperre.ok) fehler.push(sperre.grund);
  const menge = mengeBewerten(s3.versionen().reduce((n, v) => n + Number(v.Size || 0), 0));
  return { fehler, tabellen: e.tabellen, sperre, menge };
}

async function wiederherstellen(s3, geheim) {
  if ((process.env.BESTAETIGEN || "").trim() !== "JA") throw new Error("Wiederherstellen nur mit BESTAETIGEN=JA");
  const ziel = process.env.ZIEL_URL || "", wunsch = (process.env.SATZ || "").trim();
  if (!ziel) throw new Error("ZIEL_URL (Ziel-Datenbank) fehlt");
  const keys = [...new Set(s3.versionen().map((v) => v.Key))].filter((k) => /^taeglich\/\d{4}-\d{2}-\d{2}\/sicherung\.json\.gz$/.test(k)).sort();
  const key = wunsch ? keys.find((k) => k === pfade(wunsch).tag) : keys.at(-1);
  if (!key) throw new Error("Keine passende Kopie gefunden");
  const buf = s3.holen(key), soll = s3.kopf(key)?.Metadata?.sha256;
  if (sha(buf) !== soll) throw new Error("Kopie beschädigt (Prüfsumme)");
  const j = auspacken(buf), schema = "notfall_b2_" + key.slice(9, 19).replace(/-/g, "");
  const { default: postgres } = await import("postgres");
  const sql = postgres(ziel, { max: 1, prepare: false, ssl: /sslmode=disable/.test(ziel) ? false : "require", connect_timeout: 30, onnotice: () => {} });
  let gut = 0; const schlecht = [];
  try {
    const [da] = await sql`select 1 from pg_namespace where nspname = ${schema}`;
    if (da) throw new Error(`Schema ${schema} gibt es schon – erst umbenennen oder löschen`);
    await sql.unsafe(`create schema ${schema}`);
    await sql.unsafe(`revoke all on schema ${schema} from public`);
    for (const t of j.tabellen) {
      if (!/^[a-z0-9_]+$/.test(t.table_name)) { schlecht.push("ungültiger Tabellenname"); continue; }
      try {
        await sql.unsafe(`create table ${schema}."${t.table_name}" (zeile jsonb not null)`);
        await sql.unsafe(`alter table ${schema}."${t.table_name}" enable row level security`); // AGENTS.md Regel 20
        await sql.unsafe(`insert into ${schema}."${t.table_name}"(zeile) select x from jsonb_array_elements(($1::text)::jsonb) x`, [await entschluesseln(t.payload, geheim)]);
        const [{ n }] = await sql.unsafe(`select count(*)::int n from ${schema}."${t.table_name}"`);
        if (n !== t.row_count) throw new Error("Zeilenzahl"); gut++;
      } catch { schlecht.push(t.table_name); }
    }
  } finally { await sql.end({ timeout: 5 }); }
  console.log(`${schlecht.length ? "❌" : "✅"} ${gut}/${j.tabellen.length} Tabellen in ${schema} wiederhergestellt${schlecht.length ? " · fehlerhaft: " + schlecht.join(", ") : ""}`);
  return schlecht.length ? 1 : 0;
}

async function main() {
  const e = process.env, modus = (e.MODUS || "").trim(), z = { endpoint: e.KC_B2_ENDPOINT || "", bucket: e.KC_B2_BUCKET || "", id: e.KC_B2_KEY_ID || "", schluessel: e.KC_B2_APP_KEY || "" };
  const fehlt = Object.entries({ KC_B2_ENDPOINT: z.endpoint, KC_B2_BUCKET: z.bucket, KC_B2_KEY_ID: z.id, KC_B2_APP_KEY: z.schluessel }).filter(([, v]) => !v).map(([k]) => k);
  if (fehlt.length) throw new Error("Nicht vollständig eingerichtet, es fehlt: " + fehlt.join(", "));
  const s3 = s3Anschluss(z);
  if (modus === "ablegen") {
    const r = ablegen(s3, e.DATEI || "/tmp/zweitkopie.json.gz");
    console.log(`Abgelegt: Sicherung ${r.datum} · ${r.tabellen} Tabellen · ${r.getan.length ? r.getan.join(" + ") : "war schon da"}`);
    if (e.GITHUB_OUTPUT) writeFileSync(e.GITHUB_OUTPUT, `key=${r.key}\nmonat=${r.getan.includes(r.monat) ? r.monat : ""}\nsha=${r.summe}\n`, { flag: "a" });
    return 0;
  }
  if (modus === "pruefen") {
    const rechte = await schluesselRechte(z.endpoint, z.id, z.schluessel);
    if (rechte === null) console.log("::warning::Rechte des Schlüssels bei diesem Anbieter nicht prüfbar");
    else if (rechte.includes("deleteFiles")) console.log("::warning::Der Schlüssel hat ein Löschrecht. Gesperrte Kopien schützt der Löschschutz; besser ist ein Schlüssel ohne deleteFiles.");
    let schlecht = 0;
    for (const key of [e.KEY, e.KEY_MONAT].filter(Boolean)) {
      const r = await pruefen(s3, { key, sollSha: e.SOLL_SHA || "", geheim: e.KC_BACKUP_KEY || "", rechte });
      if (r.fehler.length) { schlecht++; console.log(`❌ ${key}: ${r.fehler.slice(0, 10).join(" · ")}`); continue; }
      console.log(`✅ ${key}: alle ${r.tabellen} Tabellen entschlüsselt · Löschschutz ${r.sperre.modus} bis ${r.sperre.bis} · Bucket ${r.menge.gb.toFixed(2)} GB`);
      if (r.menge.stufe !== "ok") console.log(`::warning::KC-Bucket bei ${r.menge.gb.toFixed(1)} GB – ab ${GRENZEN.stoppGb} GB wird nichts mehr abgelegt`);
    }
    if (!e.KEY) throw new Error("KEY fehlt");
    return schlecht ? 1 : 0;
  }
  if (modus === "wiederherstellen") return wiederherstellen(s3, e.KC_BACKUP_KEY || "");
  throw new Error("MODUS ablegen | pruefen | wiederherstellen");
}
if (import.meta.url === `file://${process.argv[1]}`) {
  main().then((c) => process.exit(c)).catch((e) => { console.error("❌ " + String(e?.message || e).slice(0, 200)); process.exit(1); });
}
