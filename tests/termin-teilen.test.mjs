// KC-CLUB-TERMIN-TEILEN (4.177.0, Wunsch Hansi 26.12.2026 „Private Termine für alle oder einzelne oder Gruppen freigegeben … Schreibrecht“ – „Ja so bauen“)
// Konzept: KICC docs/club-app-termine-teilen/KONZEPT.md. Der echte Server-Code läuft hier gegen eine kleine Datenbank im Speicher; die Rechte-Regel in SQL
// (kc_club_privattermin_sicht) prüft tools/db-test/123_termin_teilen_test.sql im Probelauf der Migration.
// Aufruf: node tests/termin-teilen.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const srv = lies("supabase/functions/kc-club/index.ts"), app = programmText(), mig = lies("supabase/migrations/20261226_kc_club_termin_teilen.sql");
const teil = (a, b, ab = 0) => { const i = srv.indexOf(a, ab); assert.ok(i >= 0, "fehlt: " + a); const j = srv.indexOf(b, i + 1); assert.ok(j > i, "Ende fehlt: " + b); return srv.slice(i, j); };
const fall = (name) => { const t = teil(`case "${name}": {`, '\n      case "'); return t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1); };

// ---------- Datenbank im Speicher ----------
const DB = { kc_club_privattermine: [], kc_club_protokoll: [], kc_club_gruppen: [{ thread_id: "00000000-0000-4000-8000-0000000000aa", name: "Innovation", symbol: "💡" }, { thread_id: "00000000-0000-4000-8000-0000000000bb", name: "Fremd", symbol: "🚫" }] };
const G1 = DB.kc_club_gruppen[0].thread_id, G2 = DB.kc_club_gruppen[1].thread_id;
const LEUTE = { K: "Klaus", E: "Erika", D: "Dieter", H: "Hansi", A: "Aushilfe", P: "Passiv" }, AKTIV = new Set(Object.keys(LEUTE)), ZUGANG = { A: "aushilfe" }, INGRUPPE = { [G1]: new Set(["K", "E", "D"]), [G2]: new Set(["H"]) };
let FREI = [], lfd = 0, teilenKaputt = false, sichtKaputt = false, schalter = "alle", gesendet = [];
const zeit = (x) => new Date(x).getTime();
function abfrage(tab) {
  const f = []; let art = "select", werte = null, kopf = false;
  const q = { select: (_s, o) => { if (o?.head) kopf = true; return q; }, eq: (k, v) => (f.push((r) => k.endsWith("_am") && r[k] ? zeit(r[k]) === zeit(v) : (r[k] ?? null) === v), q), neq: (k, v) => (f.push((r) => r[k] !== v), q),
    in: (k, l) => (f.push((r) => l.includes(r[k])), q), gte: (k, v) => (f.push((r) => r[k] != null && zeit(r[k]) >= zeit(v)), q), lte: (k, v) => (f.push((r) => r[k] != null && zeit(r[k]) <= zeit(v)), q), order: () => q, limit: () => q,
    or: (s) => { const t = s.split(",").map((x) => { const [k, op, ...v] = x.split("."); assert.equal(op, "gte"); return [k, v.join(".")]; }); f.push((r) => t.some(([k, v]) => r[k] != null && zeit(r[k]) >= zeit(v))); return q; },
    update: (w) => (art = "update", werte = w, q), insert: (w) => (art = "insert", werte = w, q), delete: () => (art = "delete", q),
    los() { const l = DB[tab];
      if (art === "insert") { const z = { id: `00000000-0000-4000-9000-${String(++lfd).padStart(12, "0")}`, ausnahmen: [], geaendert_von: null, ...werte }; l.push(z); return { data: [z], error: null }; }
      const t = l.filter((r) => f.every((x) => x(r)));
      if (art === "update") t.forEach((r) => Object.assign(r, werte));
      if (art === "delete") { DB[tab] = l.filter((r) => !t.includes(r)); FREI = FREI.filter((x) => !t.some((r) => r.id === x.termin)); }
      return { data: kopf ? null : t.map((r) => ({ ...r })), count: t.length, error: null }; },
    single: async () => { const r = q.los(); return { data: r.data[0] ?? null, error: r.data[0] ? null : { message: "0" } }; }, maybeSingle: async () => ({ data: q.los().data[0] ?? null, error: null }),
    then: (ok, nein) => Promise.resolve(q.los()).then(ok, nein) };
  return q;
}
// gleiche Regel wie kc_club_privattermin_sicht (SQL)
const sicht = (termin, person) => { const m = new Map();
  for (const f of FREI) { const t = DB.kc_club_privattermine.find((x) => x.id === f.termin); if (!t || (termin && t.id !== termin) || !AKTIV.has(t.person_id)) continue;
    for (const p of AKTIV) { if (p === t.person_id || (person && p !== person)) continue;
      if (!(f.ziel === "person" ? f.id === p : f.ziel === "gruppe" ? INGRUPPE[f.id]?.has(p) : !["aushilfe", "gast"].includes(ZUGANG[p]))) continue;
      const k = t.id + p, a = m.get(k) || { termin_id: t.id, person_id: p, recht: "lesen", gezielt: false }; if (f.recht === "schreiben") a.recht = "schreiben"; if (f.ziel !== "alle") a.gezielt = true; m.set(k, a); } }
  return [...m.values()]; };
const db = { from: abfrage, rpc: async (name, a) => {
  if (sichtKaputt && name !== "kc_club_privattermin_teilen") return { data: null, error: { message: "weg" } };
  if (name === "kc_club_privattermin_sicht") return { data: sicht(a.p_termin, a.p_person), error: null };
  if (name === "kc_club_privattermine_geteilt") return { error: null, data: sicht(a.p_termin, a.p_person).map((s) => { const { erinnerung_min: _a, startseite: _b, erinnert_am: _c, erinnert_bis: _d, ...t } = DB.kc_club_privattermine.find((x) => x.id === s.termin_id); return { ...t, recht: s.recht, gezielt: s.gezielt }; })
    .filter((t) => (!a.p_bis || zeit(t.beginn) <= zeit(a.p_bis)) && (!a.p_von || t.wiederholung !== "keine" || zeit(t.ende || t.beginn) >= zeit(a.p_von))) };
  if (name === "kc_club_privattermin_freigaben") { const o = {}; for (const t of DB.kc_club_privattermine.filter((x) => x.person_id === a.p_person && (!a.p_termin || x.id === a.p_termin))) { const l = FREI.filter((f) => f.termin === t.id);
    if (l.length) o[t.id] = { geaendert_von: t.geaendert_von, frei: l.map((f) => ({ ziel: f.ziel, id: f.id || null, recht: f.recht, name: f.ziel })) }; } return { data: o, error: null }; }
  if (name === "kc_club_privattermin_teilen") { if (teilenKaputt || !DB.kc_club_privattermine.some((t) => t.id === a.p_termin && t.person_id === a.p_person)) return { error: { message: "KC_NICHT_BESITZER" } };
    FREI = [...FREI.filter((f) => f.termin !== a.p_termin), ...a.p_freigaben.map((f) => ({ ...f, termin: a.p_termin }))]; return { data: a.p_freigaben.length, error: null }; }
  throw new Error("rpc " + name); } };
// ---------- echter Server-Code ----------
const konst = (n) => { const m = srv.match(new RegExp(`^const ${n}\\b.*$`, "m")); assert.ok(m, "const " + n); return m[0]; };
const quelle = stripTypeScriptTypes([konst("BERLIN_TAG_FMT"), konst("berlinTag"), konst("fTag"), konst("fTagLang"), konst("fZeit"), konst("wann"), konst("txt"), konst("jetzt"), teil("class Fehler extends Error", "\n"), teil("async function massenGrenze(", "// Bescheid an viele"),
  konst("WDH"), teil("const WDH_TEXT", "\nfunction wiederholungen("), teil("function wiederholungen(", "\n}\n") + "\n}", teil("async function privatListe(", "// KC-CLUB-NUTZUNG (0.99.0)"),
  ...["privattermin_speichern", "privattermin_loeschen", "privattermin_holen", "privattermine_liste"].map((n) => `async function akt_${n}(ich: any, p: any) ${fall(n)}`)].join("\n"), { mode: "transform" });
const umgebung = { TZ: "Europe/Berlin", db, APP_URL: "https://app/", json: (x) => x, console: { error() {} }, adminVorname: async () => "Hansi", freigaben: async () => ({ termin_teilen: schalter }), vorname: (p) => p?.given_name || "",
  personen: async (ids) => new Map(ids.filter(Boolean).map((i) => [i, { given_name: LEUTE[i], display_name: LEUTE[i] }])), aktiveMitglieder: async () => [...AKTIV].map((person_id) => ({ person_id })), nurGezielt: async () => new Set(["A", "P"]),
  binTeilnehmer: async (g, p) => { if (!INGRUPPE[g]?.has(p)) throw new (F())("Kein Zugriff auf diese Unterhaltung.", 403); }, schreibOk: (r) => r,
  protokoll: async (person_id, aktion, details) => { DB.kc_club_protokoll.push({ person_id, aktion, details, zeit: new Date().toISOString() }); }, senden: async (ereignis, ids, t) => { gesendet.push({ ereignis, ids: [...ids].sort().join(""), ...t }); } };
const S = new Function(...Object.keys(umgebung), quelle + "\nreturn { Fehler, akt_privattermin_speichern, akt_privattermin_loeschen, akt_privattermin_holen, akt_privattermine_liste, privatListe };")(...Object.values(umgebung));
function F() { return S.Fehler; }
const ich = (p) => ({ person_id: p, vorname: LEUTE[p], name: LEUTE[p], admin: p === "H", zugang: ZUGANG[p] || "mitglied" });
const tu = (p, a, d = {}) => S["akt_" + a](ich(p), d), nein = (v, status, text) => assert.rejects(v, (e) => { assert.equal(e.status, status, e.message); if (text) assert.match(e.message, text); return true; });
const morgen = new Date(Date.now() + 86400000 * 3).toISOString(), spaeter = new Date(Date.now() + 86400000 * 4).toISOString();
const t0 = { titel: "Grillen", beginn: morgen, ort: "Geheimer Garten", notiz: "Geheime Notiz" }, liste = async (p, g = true) => (await tu(p, "privattermine_liste", g ? { geteilt: true } : {})).privat;
const zeile = (id) => DB.kc_club_privattermine.find((x) => x.id === id);

// 1. ohne Auswahl bleibt alles privat
const { id } = await tu("K", "privattermin_speichern", { ...t0, erinnerung_min: 60, startseite: true });
assert.deepEqual((await liste("K"))[0].frei, []); for (const p of ["E", "D", "H", "A"]) assert.equal((await liste(p)).length, 0, p + " sieht nichts");
// 4. nicht ausgewählt (auch Admin): Aufruf mit bekannter Kennung → „nicht gefunden“
for (const p of ["E", "H"]) { await nein(tu(p, "privattermin_holen", { id }), 404); await nein(tu(p, "privattermin_speichern", { ...t0, id }), 404); await nein(tu(p, "privattermin_loeschen", { id }), 404); }
// 2. nachträglich freigeben, ansehen: sieht ihn, ändert, löscht und teilt nicht
const an = (ziel, zid, recht = "lesen") => ({ ziel, id: zid, recht });
let r = await tu("K", "privattermin_speichern", { ...t0, id, erinnerung_min: 60, startseite: true, freigaben: [an("person", "E")], bescheid: true });
assert.equal(r.informiert, 1); assert.equal(gesendet.at(-1).ids, "E"); assert.match(gesendet.at(-1).titel, /Klaus hat einen Termin mit dir geteilt/); assert.equal(gesendet.at(-1).ereignis, "club_treffen");
let e = (await liste("E"))[0]; assert.equal(e.fremd, true); assert.equal(e.von, "Klaus"); assert.equal(e.recht, "lesen"); assert.ok(!("erinnerung_min" in e) && !("startseite" in e), "Erinnerung und Startseite des Besitzers bleiben bei ihm");
await nein(tu("E", "privattermin_speichern", { ...t0, id, titel: "x" }), 403); await nein(tu("E", "privattermin_loeschen", { id }), 403, /Löschen kann nur, wer den Termin angelegt hat/);
// 14. alte App: bekommt keine geteilten Termine und zerstört keine Freigaben
assert.equal((await liste("E", false)).length, 0); await tu("K", "privattermin_speichern", { ...t0, id, erinnerung_min: 60, startseite: true }); assert.equal(FREI.length, 1, "Freigabe bleibt");
// 3. ändern: Inhalt ja, Erinnerung/Startseite/Freigaben/Löschen nein – 13. Notiz: keine Mitteilung, Zeit: eine
await tu("K", "privattermin_speichern", { ...t0, id, erinnerung_min: 60, startseite: true, freigaben: [an("person", "E", "schreiben"), an("person", "D")] });
gesendet = []; zeile(id).erinnert_am = "2026-01-01T00:00:00Z";
await tu("E", "privattermin_speichern", { ...t0, id, notiz: "neu", erinnerung_min: 0, startseite: false, freigaben: [], bescheid: true });
assert.equal(gesendet.length, 0, "nur Notiz geändert: keine Mitteilung"); assert.equal(zeile(id).erinnerung_min, 60); assert.equal(zeile(id).startseite, true); assert.equal(zeile(id).erinnert_am, "2026-01-01T00:00:00Z"); assert.equal(FREI.length, 2, "wer ändert, ändert keine Freigaben");
r = await tu("E", "privattermin_speichern", { ...t0, id, beginn: spaeter, bescheid: true });
assert.equal(gesendet.length, 1); assert.equal(gesendet[0].ids, "DK", "Besitzer und die anderen, nicht wer geändert hat"); assert.match(gesendet[0].kurz, /jetzt .*statt/); assert.equal(zeile(id).erinnert_am, null, "neue Zeit: Erinnerung läuft neu"); assert.equal(zeile(id).geaendert_von, "E");
assert.equal((await liste("K"))[0].geaendertVon, "Erika"); await nein(tu("E", "privattermin_loeschen", { id }), 403);
// 9. zwei gleichzeitig: 409, nichts überschrieben
const stand = (await liste("K"))[0].geaendert_am; await new Promise((ok) => setTimeout(ok, 5)); await tu("E", "privattermin_speichern", { ...t0, id, titel: "Erikas Titel", stand });
await nein(tu("K", "privattermin_speichern", { ...t0, id, titel: "Klaus", stand, freigaben: [] }), 409); assert.equal(zeile(id).titel, "Erikas Titel"); assert.equal(FREI.length, 2);
assert.equal((await tu("K", "privattermin_holen", { id })).termin.titel, "Erikas Titel"); assert.ok(!("person_id" in (await tu("E", "privattermin_holen", { id })).termin));
// 5.–8. Gruppe, fremde Gruppe, alle, höchstes Recht
await nein(tu("K", "privattermin_speichern", { ...t0, id, freigaben: [an("gruppe", G2)] }), 403); assert.equal(FREI.length, 2, "abgelehnt: nichts geändert");
await tu("K", "privattermin_speichern", { ...t0, id, freigaben: [an("gruppe", G1), an("person", "E", "schreiben")] });
assert.equal((await liste("E")).length, 1); assert.equal((await liste("E"))[0].recht, "schreiben"); assert.equal((await liste("D"))[0].recht, "lesen");
INGRUPPE[G1].delete("D"); assert.equal((await liste("D")).length, 0, "Gruppe verlassen"); INGRUPPE[G1].add("D");
gesendet = []; await tu("K", "privattermin_speichern", { ...t0, id, freigaben: [an("alle")], bescheid: true });
assert.equal((await liste("H")).length, 1); assert.equal((await liste("P")).length, 1); assert.equal((await liste("A")).length, 0, "Aushilfe nicht bei „alle“"); assert.equal(gesendet[0].ids, "H", "neu dazu; ohne Passive, Aushilfen und Gäste");
gesendet = []; await tu("K", "privattermin_speichern", { ...t0, id, beginn: morgen, freigaben: [an("alle")] }); assert.equal(gesendet.length, 0, "ohne Häkchen kein Bescheid (F3)");
// Teilen beendet: weg, ohne Nachricht
await tu("K", "privattermin_speichern", { ...t0, id, freigaben: [], bescheid: true }); assert.equal((await liste("H")).length, 0); assert.equal(gesendet.length, 0);
// Wer darf teilen: Mitglieder, solange „nur Admin“ nur der Admin; zurücknehmen geht immer
schalter = "admin"; await nein(tu("K", "privattermin_speichern", { ...t0, id, freigaben: [an("person", "E")] }), 403); const h = (await tu("H", "privattermin_speichern", { ...t0, freigaben: [an("person", "E", "schreiben")] })).id;
assert.equal((await liste("E")).length, 1, "Empfänger sieht ihn auch, solange nur der Admin teilen darf"); schalter = "alle"; await tu("K", "privattermin_speichern", { ...t0, id, freigaben: [an("person", "E")] }); schalter = "admin"; await tu("K", "privattermin_speichern", { ...t0, id, freigaben: [] }); schalter = "alle";
await nein(tu("A", "privattermin_speichern", { ...t0, freigaben: [an("person", "E")] }), 403); assert.ok((await tu("A", "privattermin_speichern", { ...t0, freigaben: [] })).id, "Aushilfe: privater Termin wie bisher");
for (const f of [[an("person", "K")], [an("person", "X")], [{ ziel: "welt" }], [an("person", "")]]) await nein(tu("K", "privattermin_speichern", { ...t0, id, freigaben: f }), 400);
// Freigabe scheitert: neuer Termin ist nicht halb da; Besitzer ausgeschieden: niemand sieht ihn
teilenKaputt = true; let vorher = DB.kc_club_privattermine.length; await nein(tu("K", "privattermin_speichern", { ...t0, freigaben: [an("person", "E")] }), 500); assert.equal(DB.kc_club_privattermine.length, vorher); teilenKaputt = false;
AKTIV.delete("H"); assert.equal((await liste("E")).length, 0); AKTIV.add("H");
// Regel 11: nicht ladbar ≠ „nichts geteilt“
sichtKaputt = true; const kaputt = await tu("K", "privattermine_liste", { geteilt: true }); assert.equal(kaputt.geteiltFehler, true); assert.equal(kaputt.privat[0].frei, null); sichtKaputt = false;
// Löschen: gezielt Gewählte bekommen Bescheid, bei „alle“ niemand
gesendet = []; await tu("H", "privattermin_loeschen", { id: h }); assert.equal(gesendet[0].ids, "E"); assert.match(gesendet[0].titel, /fällt aus/); assert.equal((await liste("E")).length, 0);
gesendet = []; const w = (await tu("K", "privattermin_speichern", { ...t0, freigaben: [an("alle")] })).id; await tu("K", "privattermin_loeschen", { id: w }); assert.equal(gesendet.length, 0);
// 12. mehrtägig über den Monatswechsel (Fehler bisher), Reihe mit Ausnahme-Tag
const u = (await tu("K", "privattermin_speichern", { titel: "Urlaub", beginn: "2031-01-28T10:00:00Z", ende: "2031-02-05T10:00:00Z", freigaben: [an("person", "E")] })).id;
for (const p of ["K", "E"]) { const l = async (a, b) => (await S.privatListe(ich(p), a, b, true)).some((x) => x.id === u); assert.ok(await l("2031-01-30T00:00:00Z", "2031-03-02T00:00:00Z"), p); assert.ok(!(await l("2031-02-06T00:00:00Z", "2031-03-02T00:00:00Z")), p); }
const rh = (await tu("K", "privattermin_speichern", { titel: "Chor", beginn: "2031-03-03T18:00:00Z", wiederholung: "woechentlich", freigaben: [an("person", "E")] })).id; await tu("K", "privattermin_loeschen", { id: rh, nur_tag: "2031-03-10" });
for (const p of ["K", "E"]) assert.deepEqual((await S.privatListe(ich(p), "2031-03-01T00:00:00Z", "2031-03-20T00:00:00Z", true)).filter((x) => x.id === rh).map((x) => x.beginn.slice(0, 10)), ["2031-03-03", "2031-03-17"], p);
// 15. Protokoll ohne Inhalt; höchstens 30 Mitteilungs-Aktionen am Tag
assert.ok(DB.kc_club_protokoll.length > 5); assert.ok(!/Grillen|Garten|Notiz|Urlaub|Chor/.test(JSON.stringify(DB.kc_club_protokoll)), "nie Titel, Ort oder Notiz");
for (let i = 0; i < 30; i++) DB.kc_club_protokoll.push({ person_id: "K", aktion: "privattermin_bescheid", zeit: new Date().toISOString() });
await nein(tu("K", "privattermin_speichern", { ...t0, freigaben: [an("person", "E")], bescheid: true }), 429);

// ---------- übrige Stellen am Server ----------
assert.match(srv, /\(priv as any\[\]\)\.filter\(\(t: any\) => berlinTag\(new Date\(t\.beginn\)\) >= heute && t\.startseite/, "Countdown: laufender Urlaub zählt nicht rückwärts");
assert.match(srv, /if \(bereiche\.includes\("termine"\) && p\.geteilt === true\)/, "Suche: geteilte nur für neue Apps"); assert.match(srv, /icsText\(x\.fremd \? `👥 \$\{x\.titel\} \(von \$\{x\.von\}\)`/, "Kalender-Abo nennt den Besitzer");
assert.match(srv, /termin_teilen: \{ t: "👥 Private Termine teilen"[^\n]+standard: "admin" \}/, "Start: nur Admin");
for (const z of [srv, app]) assert.match(z, /"privattermin_loeschen", "privattermin_holen", "privattermine_liste"/);
// ---------- Migration ----------
assert.match(mig, /enable row level security/); assert.match(mig, /revoke all on public\.kc_club_privattermin_freigabe from public, anon, authenticated;/); assert.ok(!/create policy|security definer/i.test(mig));
for (const f of ["kc_club_privattermin_sicht(uuid, text)", "kc_club_privattermine_geteilt(text, timestamptz, timestamptz, uuid)", "kc_club_privattermin_freigaben(text, uuid)", "kc_club_privattermin_teilen(uuid, text, jsonb)"])
  assert.ok(mig.includes(`revoke all on function public.${f} from public, anon, authenticated;`) && mig.includes(`grant execute on function public.${f} to service_role;`), f);
assert.ok(lies("tools/db-test/123_erwartet.txt").includes("alle_ohne_aushilfe=t"));
// ---------- App: Klartext-Satz und Vorauswahl ----------
const ab = (a, b) => { const i = app.indexOf(a); return app.slice(i, app.indexOf(b, i)); };
const A = new Function("zeName", ab("const ptZielName", "// Wer sieht ihn? Kurz") + ab("function ptSatz(", "function neuTermin()") + "return ptSatz;")((x) => x);
const g = { ziel: "gruppe", id: "g", name: "Innovation", symbol: "💡" }, er = { ziel: "person", id: "E", name: "Erika" };
assert.equal(A([]), "🔒 Nur du siehst diesen Termin."); assert.equal(A([{ ...g, recht: "lesen" }, { ...er, recht: "schreiben" }]), "👥 💡 Innovation und Erika sehen den Termin. Erika darf ihn auch ändern.");
assert.equal(A([{ ...er, recht: "lesen" }]), "👥 Erika sieht den Termin. Ändern kannst nur du."); assert.equal(A([{ ziel: "alle", recht: "schreiben" }]), "👥 Alle Mitglieder sehen den Termin und dürfen ihn ändern.");
assert.match(app, /Das sehen die anderen auch:/); assert.match(app, /Wirklich alle dürfen ändern\?/); assert.match(app, /PT\.bescheid \?\? !alle/, "Bescheid: aus bei „Alle“, sonst an");
assert.ok(!/pt-privat/.test(app), "altes Häkchen „Privat“ ersetzt");
console.log("✅ Termine teilen: Rechte, Gruppen, Mitteilungen, alte Apps, Konflikt, Monatswechsel und Klartext in Ordnung");
