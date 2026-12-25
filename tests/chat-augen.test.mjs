// 3.62.0 KC-CLUB-AUGEN (Wunsch Hansi 28.11.2026): Augen im Chat-Kopf, solange eine andere Person im selben Chat ist; geht sie raus → nach 3 s weg.
// Aufruf: node tests/chat-augen.test.mjs – ohne Server, ohne Browser: der Programmteil wird mit Attrappen ausgeführt (nur Beispieldaten, keine Chats).
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";

const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), seite = seiteText(), server = lies("supabase/functions/kc-club/index.ts");

// ---- Server: Kanal + Deck-Kennungen nur mit „unterhaltung“, nicht im Notfall-Paket; Schalter Standard an ----
assert.ok(/im_chat_zeigen: \(w\) => \(\{ an: w\?\.an !== false \}\)/.test(server), "Schalter im_chat_zeigen, Standard an");
assert.ok(/async function chatDa\(thread: string, personen: string\[\]\)/.test(server) && /"chat-da-" \+ \(await sha256\("kc-club-chat-da:" \+ SERVICE/.test(server), "Kanal aus dem Server-Geheimnis");
assert.ok(/const da = ich\.nurLesen \? null : await chatDa\(id,/.test(server) && /daKanal: da\?\.kanal \?\? null, daIch: da\?\.kennung\.get\(ich\.person_id\)/.test(server), "nur für Teilnehmer, nicht im Notfall-Paket");
assert.ok(/\.\.\.\(da \? \{ da: da\.kennung\.get\(x\.person_id\) \} : \{\}\)/.test(server), "Deck-Kennung je Teilnehmer");

// ---- Seite: Augen neben dem Namen, Schalter unter Privatsphäre, ruhig bei „weniger Bewegung“ ----
assert.ok(/<h2 id="chatTitel"[^>]*>…<\/h2><button type="button" class="chat-augen" id="chatAugen" aria-hidden="true" tabindex="-1" onclick="augenInfo\(\)">/.test(seite), "Augen direkt nach dem Namen");
assert.ok(/id="setImChat" checked onchange="imChatZeigenSetzen\(this\.checked\)"/.test(seite), "Schalter an");
assert.ok(/@keyframes augenBlick \{ 0%, 6% \{ transform: translateX\(2\.6px\); \} 44%, 56% \{ transform: translateX\(-2\.6px\); \}/.test(seite), "Pupillen rechts → links → rechts");
assert.ok(/@keyframes augenSchweben/.test(seite) && /@media \(prefers-reduced-motion: reduce\) \{ \.chat-augen\.an, \.chat-augen\.an::after, \.chat-augen \.auge, \.chat-augen \.auge i \{ animation: none; \}/.test(seite), "schwebend, bei weniger Bewegung still");

// ---- Verhalten: Programmteil mit Attrappen ausführen ----
const von = app.indexOf("const imChatZeigen = "), bis = app.indexOf("setInterval(() => { if (DA.topic && !document.hidden) augenZeigen(); }, 15000);");
assert.ok(von > 0 && bis > von, "Programmteil KC-CLUB-AUGEN gefunden");
const teil = app.slice(von, bis);
const dekl = app.match(/const DA_WEG_MS = 3000;[^\n]*\nconst DA = \{[^\n]*\};/)?.[0];
assert.ok(dekl, "DA-Zustand neben dem Leitungs-Zustand");

function welt() {
  const gesendet = [], uhren = new Map(); let uhrNr = 0, jetzt = 1_000_000;
  const augen = { classList: new Set(), attrs: {}, tabIndex: -1, title: "", zahl: { textContent: "" } };
  augen.classList.toggle = function (k, an) { an ? this.add(k) : this.delete(k); };
  augen.setAttribute = (k, v) => { augen.attrs[k] = v; }; augen.removeAttribute = (k) => { delete augen.attrs[k]; };
  augen.querySelector = () => augen.zahl;
  const ctx = {
    RT: { ok: true, ref: 0, letzte: jetzt, ws: { readyState: 1, send: (s) => gesendet.push(JSON.parse(s)) } }, RT_STILL_MS: 70000,
    INIT: { einstellungen: {} }, ICH: { person_id: "p-ich" }, chatId: "t1", aktuelleAnsicht: "chat", meldungen: [],
    CHAT: { id: "t1", daKanal: "chat-da-abc", daIch: "k-ich", gruppe: null, teilnehmer: [{ person_id: "p-ich", name: "Hansi Koch", da: "k-ich" }, { person_id: "p-anne", name: "Anne Muster", da: "k-anne" }] },
    document: { hidden: false, body: { classList: { contains: () => false } }, addEventListener() {} }, window: { addEventListener() {} },
    $: (id) => (id === "chatAugen" ? augen : null), melde: (t) => ctx.meldungen.push(t), meldeFehler() {}, api: async () => ({}),
    werText: (n) => n.length === 1 ? n[0] : n.length === 2 ? `${n[0]} und ${n[1]}` : `${n.length} Personen`,
    setTimeout: (f, ms) => { const id = ++uhrNr; uhren.set(id, { f, ms }); return id; }, clearTimeout: (id) => uhren.delete(id),
    Date: { now: () => jetzt }, Math, String, Set, Map, Object, JSON,
  };
  vm.createContext(ctx);
  vm.runInContext(dekl.replace(/^const /gm, "var ") + "\n" + teil.replace(/^const imChatZeigen/m, "var imChatZeigen") + "\nthis.DA = DA;", ctx);
  const ablaufen = () => { for (const [id, u] of [...uhren]) { uhren.delete(id); u.f(); } };
  return { ctx, gesendet, augen, ablaufen, setJetzt: (t) => { jetzt = t; } };
}
const an = (w) => w.augen.classList.has("an");
const beitreten = (w) => { w.ctx.daPruefen(); const j = w.gesendet.at(-1); assert.equal(j.event, "phx_join"); assert.equal(j.topic, "realtime:chat-da-abc"); w.ctx.daNachricht({ topic: j.topic, event: "phx_reply", ref: j.ref, payload: { status: "ok" } }); return j; };
const p = (k) => ({ metas: [{ k, phx_ref: "x" }] });

{ // Anne kommt in den Chat → Augen an; sie geht raus → erst nach 3 s aus
  const w = welt(); beitreten(w);
  const track = w.gesendet.at(-1);
  assert.equal(track.event, "presence"); assert.deepEqual(track.payload, { type: "presence", event: "track", payload: { k: "k-ich" } }, "meldet nur die Deck-Kennung");
  assert.ok(!JSON.stringify(w.gesendet).includes("Hansi") && !JSON.stringify(w.gesendet).includes("p-ich"), "kein Name, keine Mitgliedsnummer auf der Leitung");
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_state", payload: { [w.ctx.DA.key]: p("k-ich") } });
  assert.ok(!an(w), "nur ich im Chat → keine Augen");
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: { g1: p("k-anne") }, leaves: {} } });
  assert.ok(an(w), "Anne im Chat → Augen an"); assert.equal(w.augen.title, "Anne ist gerade im Chat"); assert.equal(w.augen.zahl.textContent, "", "Einzelchat ohne Zahl");
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: {}, leaves: { g1: p("k-anne") } } });
  assert.ok(an(w), "gerade raus → noch 3 s sichtbar (kein Flackern)");
  w.ablaufen(); assert.ok(!an(w), "nach 3 s aus");
  // schnell zurück innerhalb der 3 s → bleibt an
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: { g2: p("k-anne") }, leaves: {} } });
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: {}, leaves: { g2: p("k-anne") } } });
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: { g3: p("k-anne") }, leaves: {} } });
  w.ablaufen(); assert.ok(an(w), "kurz weg und wieder da → bleibt an");
  // Regel 11: Leitung veraltet → aus
  w.setJetzt(1_000_000 + 80_000); w.ctx.augenZeigen(); assert.ok(!an(w), "Leitung veraltet → Augen aus");
}
{ // ich verlasse den Chat → sofort abmelden, Augen weg
  const w = welt(); beitreten(w);
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: { g1: p("k-anne") }, leaves: {} } });
  assert.ok(an(w));
  w.ctx.aktuelleAnsicht = "nachrichten"; w.ctx.daPruefen();
  assert.equal(w.gesendet.at(-1).event, "phx_leave"); assert.ok(!an(w), "Chat verlassen → sofort aus"); assert.equal(w.ctx.DA.topic, null);
}
{ // App im Hintergrund → abmelden
  const w = welt(); beitreten(w); w.ctx.document.hidden = true; w.ctx.daPruefen();
  assert.equal(w.gesendet.at(-1).event, "phx_leave", "Hintergrund → abmelden");
}
{ // gegenseitig: mein Schalter aus → nicht anmelden, keine Augen
  const w = welt(); w.ctx.INIT.einstellungen.im_chat_zeigen = { an: false }; w.ctx.daPruefen();
  assert.equal(w.gesendet.length, 0, "Schalter aus → keine Anmeldung"); assert.ok(!an(w));
}
{ // ohne Leitung: nichts senden, nichts zeigen
  const w = welt(); w.ctx.RT.ok = false; w.ctx.daPruefen(); assert.equal(w.gesendet.length, 0); assert.ok(!an(w));
}
{ // mein zweites Gerät im selben Chat zählt nicht
  const w = welt(); beitreten(w);
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: { handy: p("k-ich") }, leaves: {} } });
  assert.ok(!an(w), "eigenes anderes Gerät → keine Augen");
}
{ // Gruppe: Zahl + Vornamen
  const w = welt(); w.ctx.CHAT.gruppe = { name: "Kochrunde" };
  w.ctx.CHAT.teilnehmer.push({ person_id: "p-klaus", name: "Klaus Beispiel", da: "k-klaus" }, { person_id: "p-x", name: "Marion Test", da: "k-marion" });
  beitreten(w);
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: { a: p("k-anne"), b: p("k-klaus") }, leaves: {} } });
  assert.equal(w.augen.zahl.textContent, "2"); assert.equal(w.augen.title, "Anne und Klaus sind gerade im Chat");
  w.ctx.augenInfo(); assert.match(w.ctx.meldungen.at(-1), /Anne und Klaus sind gerade im Chat/);
  // fremde, unbekannte Kennung (kein Teilnehmer) zählt nicht
  w.ctx.daNachricht({ topic: "realtime:chat-da-abc", event: "presence_diff", payload: { joins: { c: p("k-fremd") }, leaves: {} } });
  assert.equal(w.augen.zahl.textContent, "2", "unbekannte Kennung zählt nicht");
}
// Einbindung: Leitung reicht den Chat-Kanal weiter, Ansichtswechsel/Laden/Rückkehr prüfen, Leitung zu → Augen aus
assert.ok(app.includes("if (DA.topic && d.topic === DA.topic) return daNachricht(d); // 3.62.0 KC-CLUB-AUGEN"), "Leitung → Chat-Kanal");
assert.ok(app.includes("const war = RT.ok; daWeg(); augenZeigen();") && app.includes("function rtTrennen() { daWeg();"), "Leitung zu → Augen aus");
assert.ok(app.includes("try { daPruefen(); } catch (e) { stillFehler(e); } // 3.62.0 KC-CLUB-AUGEN: Chat verlassen") && app.includes("slAnzeigen(); setTimeout(daPruefen, 0); /* 3.62.0 KC-CLUB-AUGEN */"), "Ansicht/Chat geladen");
assert.ok(app.includes('document.addEventListener("visibilitychange", () => { try { daPruefen(); } catch (e) { stillFehler(e); } });') && app.includes('window.addEventListener("pagehide", () => { try { daVerlassen(); } catch (e) { stillFehler(e); } });'), "Hintergrund/Schließen");
console.log("chat-augen: ok");
