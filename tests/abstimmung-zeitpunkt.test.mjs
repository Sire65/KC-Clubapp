// KC-CLUB-ABSTIMMUNG-ZEITPUNKT (Wunsch Hansi 21.12.2026 „Bau das ein: eine Abstimmung zu einem Zeitpunkt freischalten“).
// Aufruf: node tests/abstimmung-zeitpunkt.test.mjs (offline)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), app = lies("app.js"), mig = lies("supabase/migrations/20261221_kc_club_abstimmung_zeitpunkt.sql");

// 1) Zeitpunkt prüfen – echte Funktion aus dem Server
const a = server.indexOf("const ABSTIMMUNG_PLAN_MAX_TAGE"), b = server.indexOf("// Nachricht „neue Abstimmung“");
const quelle = server.slice(a, b).replace(/\(roh: unknown, frist: Date \| null\)/, "(roh, frist)");
class Fehler extends Error {}
const freigabe = new Function("Fehler", quelle + "; return abstimmungFreigabe;")(Fehler);
const in_ = (min) => new Date(Date.now() + min * 60000).toISOString();
assert.equal(freigabe(null, null), null, "leer = sofort");
assert.equal(freigabe(in_(-5), null), null, "vorbei = sofort");
assert.equal(freigabe(in_(0.5), null), null, "jetzt = sofort");
assert.ok(freigabe(in_(120), null) instanceof Date, "später = geplant");
assert.throws(() => freigabe("quatsch", null), /gültigen Zeitpunkt/);
assert.throws(() => freigabe(in_(400 * 1440), null), /höchstens ein Jahr/);
assert.throws(() => freigabe(in_(120), new Date(Date.now() + 60 * 60000)), /Frist muss nach dem Freischalten/);
assert.ok(freigabe(in_(120), new Date(Date.now() + 180 * 60000)) instanceof Date, "Frist danach ok");

// 2) Server: Status „geplant“, keine Nachricht beim Anlegen, Freischalten im Minuten-Lauf, nur Ersteller/Leitung sehen sie
assert.ok(server.includes('...(freigabe ? { status: "geplant", sichtbar_ab: freigabe.toISOString(), freigabe_push: p.benachrichtigen !== false } : {})'), "geplant speichern");
assert.ok(server.includes("if (p.benachrichtigen !== false && !freigabe) {"), "geplant: keine Nachricht beim Anlegen");
assert.ok(server.includes('art === "abstimmung" ? { ...abstimmungNachricht(v) } : gegen ?'), "eine Nachricht für sofort und geplant");
assert.ok(server.includes('.filter((v: any) => v.status !== "geplant" || v.erstellt_von === ich.person_id || ich.vorstand)'), "Liste: geplante nur Ersteller/Leitung");
assert.ok(/\.update\(\{ status: "offen", sichtbar_ab: jetzt\(\), freigabe_push: false \}\)\s*\.eq\("id", v\.id\)\.eq\("status", "geplant"\)/.test(server), "freischalten nur einmal");
assert.ok(server.includes("const freigabe = await abstimmungFreigabeLauf()") && server.includes("return json({ ok: true, ...lauf, freigabe, warteschlange"), "Minuten-Lauf");
assert.ok(server.includes('case "vorschlag_freischalten": {') && server.includes('if (!ich.vorstand && v.erstellt_von !== ich.person_id) throw new Fehler("Freischalten darf'), "Jetzt freischalten mit Rechten");
assert.ok(server.includes('if (v.status !== "offen") throw new Fehler("Hier kann nicht mehr abgestimmt werden.", 409);'), "abstimmen nur offen (geplant nicht)");
assert.ok(server.includes('.eq("art", "abstimmung").in("status", ["offen", "abgeschlossen"]).gte("frist", zeitraum.von)'), "Kalender ohne geplante");

// 3) Datenbank: Spalten, Status-Regel, Zeitplan-Bedingung
assert.ok(/add column if not exists sichtbar_ab timestamptz/.test(mig) && /add column if not exists freigabe_push boolean not null default false/.test(mig));
assert.ok(mig.includes("check (status in ('offen', 'abgeschlossen', 'zurueckgezogen', 'geplant'))") && mig.includes("check (status <> 'geplant' or (art = 'abstimmung' and sichtbar_ab is not null))"));
assert.ok(mig.includes("or exists (select 1 from public.kc_club_vorschlaege where status = ''geplant'' and sichtbar_ab <= now())"), "Zeitplan-Bedingung");
assert.ok(!/revoke all on public\.kc_club_vorschlaege/.test(mig), "Rechte unverändert");

// 4) App: Feld, Abschnitt, Knopf
assert.ok(app.includes('<input id="vfAbDatum" type="date">') && app.includes('<input id="vfAbZeit" type="time" value="00:01">'), "Feld Freischalten ab");
assert.ok(app.includes("daten.sichtbar_ab = ab.toISOString();") && app.includes('return melde("Die Frist muss nach dem Freischalten liegen.", true);'));
assert.ok(app.includes("<h3>⏳ Geplante Abstimmungen</h3>") && app.includes("fertig = sichtbar.filter((v) => !offen.includes(v) && !geplant.includes(v));"), "eigener Abschnitt, nicht bei erledigt");
assert.ok(app.includes(`v.darfFreischalten ? \`<button class="knopf klein haupt" onclick="vorschlagFreischalten('\${esc(v.id)}')">▶️ Jetzt freischalten</button>\``), "Knopf");
assert.ok(app.includes('api("vorschlag_freischalten", { id }, { warten: true })'));
console.log("abstimmung-zeitpunkt: alles grün");
