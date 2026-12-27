// ---------- 4.182.0 KC-CLUB-RADAR (Wunsch Hansi 27.12.2026 „Kannst du auch ein Radar einbauen, was die Orte anzeigt … oder Radar am Markt-Stand, wer da ist“ –
// „Ja bauen“). Ein Radarbild mit bis zu drei Ansichten: 🍽️ Clubabend (wer ist da, wer hat zugesagt), 🎪 Markt-Stand (wer ist im Dienst, wer kommt noch),
// 📍 Orte (die Orte der Tabelle mit Richtung und Entfernung von mir). „Wer ist da“ braucht KEINEN Standort – es zeigt nur, was schon gebucht ist
// (Kommen/Gehen, „Ich bin da“); die Punkte sind gleichmäßig verteilt, ihre Lage sagt nichts über einen Ort. Kein Live-Standort von Mitgliedern.
// Daten: CA.stand (Clubabend Live), Aktion „dienst_tafel“ (eingeordnet mit dtfEinordnen aus teile/diensttafel.js – eine Regel, keine zweite), ORTL.lage.
// 4.184.0 (Fund Hansi 27.12.2026 „Das Radar macht keine Kreisbewegungen wie ein echtes“): der Strahl dreht sich immer, auch im Sparmodus und bei
// „Bewegung reduzieren“ am Gerät (wie Eiszapfen 2.322.0) – er ist das Radar und läuft nur im geöffneten Fenster. Aus nur über ⚙️ „Bewegungen“.
// Unter dem Bild steht alles noch einmal als Liste; ein alter Stand wird als veraltet markiert. Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const RD = { ansicht: null, tafel: null, pos: null, geladen: 0, fehler: "", laedt: false, uhr: null };
const RD_C = { ladenMs: 60000, veraltetMs: 5 * 60000, golden: 137.508, umlaufS: 4 };
const rdVorname = (n) => String(n || "?").trim().split(/\s+/)[0].slice(0, 12);
const rdUhr = (ms) => new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
function rdAnsichten() {
  const l = [];
  if ($("caBlatt") && CA.stand?.aktiv) l.push(["abend", "🍽️ Clubabend"]);
  if (ICH?.admin || INIT?.dienstTafelDarf) l.push(["stand", "🎪 Markt-Stand"]);
  if (zugang() !== "gast") l.push(["orte", "📍 Orte"]);
  return l;
}
// ----- rein rechnen (tests/radar.test.mjs)
// Punkte „da“: gleichmäßig in der Mitte (Sonnenblumen-Muster, immer gleiche Stelle je Reihenfolge) · „erwartet“: außen auf dem Rand
function rdVerteilen(da, erwartet) {
  const p = (r, grad) => ({ x: Math.round(r * Math.sin((grad * Math.PI) / 180) * 10) / 10, y: Math.round(-r * Math.cos((grad * Math.PI) / 180) * 10) / 10 });
  return [...da.map((e, i) => ({ ...e, da: true, ...p(da.length === 1 ? 0 : 14 + 44 * Math.sqrt(i / Math.max(1, da.length - 1)), i * RD_C.golden) })),
    ...erwartet.map((e, i) => ({ ...e, da: false, ...p(88, (i + 0.5) * (360 / erwartet.length)) }))];
}
// Sekunden nach Umlaufbeginn, zu denen der Strahl den Punkt (x, y) trifft – die Mitte gilt als Norden
function rdEchoZeit(x, y) { const grad = x || y ? ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360 : 0; return (((grad - 30 + 360) % 360) / 360) * RD_C.umlaufS; }
function rdAbend(r) { // Clubabend: da = am Abend eingetragen · erwartet = zugesagt/vielleicht, aber noch nicht da (sieht nur die Clubleitung)
  const da = (r?.anwesend || []).map((a) => ({ id: a.person_id, name: a.name, text: "ist da" })), drin = new Set(da.map((x) => x.id));
  const erw = (r?.mitglieder || []).filter((m) => !drin.has(m.person_id) && (m.zusage === "ja" || m.zusage === "vielleicht")).map((m) => ({ id: m.person_id, name: m.name, text: m.zusage === "ja" ? "zugesagt" : "vielleicht", farbe: m.zusage === "ja" ? "gruen" : "gelb" }));
  return { da, erwartet: erw, rest: [] };
}
function rdStand(zeilen, t, einordnen) { // Markt-Stand: Einordnung kommt von der Tafel „Wer ist am Stand?“ (dtfEinordnen)
  const da = [], erwartet = [], rest = [];
  for (const z of zeilen || []) {
    const o = einordnen(z, t), e = { id: z.id, name: z.name };
    if (["anwesend", "ueberzeit", "frueh", "spontan"].includes(o.art)) da.push({ ...e, farbe: o.art === "ueberzeit" ? "rot" : "gruen", text: o.art === "ueberzeit" ? `über die Zeit (${o.ueberMin} Min.)` : o.art === "spontan" ? "hilft spontan" : o.d ? `bis ${rdUhr(o.d.e)}` : "im Dienst" });
    else if (o.art === "kasse_offen") da.push({ ...e, farbe: "gelb", text: "an der Kasse angemeldet" });
    else if (o.art === "nur_plan") erwartet.push({ ...e, farbe: o.warn ? "rot" : "gelb", text: `geplant seit ${rdUhr(o.d.s)} – nicht gestempelt` });
    else if (o.art === "kommt") erwartet.push({ ...e, farbe: "grau", text: `kommt um ${rdUhr(o.d.s)}` });
    else rest.push({ ...e, text: o.art === "gehen_fehlt" ? "Gehen fehlt" : "gegangen" });
  }
  return { da, erwartet, rest };
}
const RD_RICHTUNG = ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"];
function rdPeilung(a, b) { // Grad von a nach b, 0 = Norden, im Uhrzeigersinn
  const r = (x) => (x * Math.PI) / 180, y = Math.sin(r(b.lon - a.lon)) * Math.cos(r(b.lat)), x = Math.cos(r(a.lat)) * Math.sin(r(b.lat)) - Math.sin(r(a.lat)) * Math.cos(r(b.lat)) * Math.cos(r(b.lon - a.lon));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
const rdWeit = (m) => (m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 9950 ? 1 : 0).replace(".", ",")} km`);
function rdOrte(pos, orte, meter) { // nah = innen, weit = außen (gestaucht, damit 200 m und 30 km in ein Bild passen); Norden ist oben
  const l = (orte || []).map((o) => ({ ...o, m: meter(pos, o), grad: rdPeilung(pos, o) })).sort((a, b) => a.m - b.m), max = Math.max(1000, ...l.map((o) => o.m));
  return l.map((o) => { const rad = 10 + 78 * (Math.log10(1 + o.m / 100) / Math.log10(1 + max / 100)), g = (o.grad * Math.PI) / 180;
    return { ...o, x: Math.round(rad * Math.sin(g) * 10) / 10, y: Math.round(-rad * Math.cos(g) * 10) / 10, hier: o.m <= (o.radius || 150), richtung: RD_RICHTUNG[Math.round(o.grad / 45) % 8], weit: rdWeit(o.m) }; });
}
// ----- Fenster
async function rdStart(ansicht) {
  if (!frei("ort_hinweis")) return melde("Diese Funktion ist noch nicht freigegeben.");
  rdStil();
  const moeglich = rdAnsichten().map((a) => a[0]); if (!moeglich.length) return melde("Das Radar ist für dich gerade nicht verfügbar.");
  RD.ansicht = moeglich.includes(ansicht) ? ansicht : moeglich[0]; RD.fehler = "";
  blattAuf("rdBlatt", `<div id="rdInhalt"><h3 style="margin:0">📡 Radar</h3><p class="hinweis">Wird geladen …</p></div>`);
  clearInterval(RD.uhr); RD.uhr = setInterval(() => { if (!$("rdBlatt")) return clearInterval(RD.uhr); if (!ruht() && Date.now() - RD.geladen >= RD_C.ladenMs) rdLaden(); else rdZeichnen(); }, 20000);
  await rdLaden();
}
function rdWahl(a) { RD.ansicht = a; RD.fehler = ""; RD.geladen = 0; rdZeichnen(); rdLaden(); }
async function rdLaden() {
  if (RD.laedt) return; RD.laedt = true; const a = RD.ansicht;
  try {
    if (a === "stand") { await teilLaden("diensttafel"); RD.tafel = await api("dienst_tafel", {}, { still: true }); }
    else if (a === "abend") { if (CA.holen) await CA.holen(); }
    else if (a === "orte") { if (!ortAktiv()) throw new Error("aus"); if (!ORTL.lage) { ORTL.lage = await api("ort_lage", {}, { still: true }); ORTL.lageZeit = Date.now(); } RD.pos = await ortHolen(true); }
    RD.fehler = ""; RD.geladen = Date.now();
  } catch (e) { RD.fehler = e?.message === "aus" ? "aus" : fehlerText(e, "Gerade nicht geladen."); }
  finally { RD.laedt = false; }
  if (RD.ansicht === a) rdZeichnen();
}
function rdBild(punkte, orte) {
  const farbe = { gruen: "#2ecc71", gelb: "#f2c200", rot: "#ff5a4f", grau: "#9fb3a8" };
  const marke = (p) => { const f = farbe[p.farbe] || farbe.gruen, links = p.x > 45, name = esc(orte ? String(p.name).slice(0, 18) : rdVorname(p.name));
    const kern = orte ? `<rect x="${p.x - 3.2}" y="${p.y - 3.2}" width="6.4" height="6.4" rx="1.4" fill="${p.hier ? farbe.gruen : "#7fd6ff"}"/>` : p.da ? `<circle cx="${p.x}" cy="${p.y}" r="3.6" fill="${f}"/>` : `<circle cx="${p.x}" cy="${p.y}" r="3" fill="none" stroke="${f}" stroke-width="1.6" stroke-dasharray="2 1.4"/>`;
    const text = `<text x="${p.x + (links ? -5.5 : 5.5)}" y="${p.y + 2.3}" text-anchor="${links ? "end" : "start"}">${name}${orte ? ` · ${p.hier ? "hier" : esc(p.weit)}` : ""}</text>`;
    // 4.184.0: Echo – der Punkt leuchtet auf, wenn der Strahl über ihn streicht (Vorderkante des Strahls steht bei 30°)
    const echo = `<g class="rd-echo" style="--rd-d:${(rdEchoZeit(p.x, p.y) - RD_C.umlaufS).toFixed(2)}s">${kern}</g>`;
    return orte ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener noreferrer" aria-label="Route zu ${name}">${echo}${text}</a>` : echo + text; };
  return `<svg class="rd-bild${einst("animiert", true) ? "" : " rd-still"}" viewBox="-125 -104 250 208" role="img" aria-label="Radarbild – die Liste darunter nennt alles noch einmal">
    <defs><radialGradient id="rdGrund"><stop offset="0" stop-color="#0f3d2a"/><stop offset="1" stop-color="#06180f"/></radialGradient>
      <linearGradient id="rdStrahl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2ecc71" stop-opacity="0"/><stop offset="1" stop-color="#2ecc71" stop-opacity=".55"/></linearGradient></defs>
    <circle r="96" fill="url(#rdGrund)" stroke="#2ecc71" stroke-width="1.2"/>
    ${[32, 64].map((r) => `<circle r="${r}" fill="none" stroke="#2ecc71" stroke-opacity=".35" stroke-width=".6"/>`).join("")}
    <path d="M-96 0H96M0-96V96" stroke="#2ecc71" stroke-opacity=".25" stroke-width=".6"/>
    <g class="rd-dreh"><path d="M0 0L0-96A96 96 0 0 1 48-83.1Z" fill="url(#rdStrahl)"/></g>
    ${orte ? `<text class="rd-n" x="0" y="-86" text-anchor="middle">N</text><circle r="3" fill="#fff"/><text x="5.5" y="2.3">ich</text>` : ""}
    <g class="rd-punkte">${punkte.map(marke).join("")}</g></svg>`;
}
function rdZeichnen() {
  const el = $("rdInhalt"); if (!el) return;
  const tabs = rdAnsichten(), a = RD.ansicht, t = Date.now(), zeile = (e, sym) => `<div class="rd-z">${sym} <b>${esc(e.name)}</b> <small class="hinweis">${esc(e.text || "")}</small></div>`;
  let bild = "", liste = "", kopf = "", leer = "";
  if (a === "orte") {
    if (RD.fehler === "aus") leer = "Dafür müssen die Hinweise am Ort an sein: ⚙️ → 🔒 Privatsphäre → „📍 Hinweise am Ort“. Dein Standort bleibt auf diesem Gerät.";
    else if (RD.pos && ORTL.lage) {
      const roh = [...(ORTL.lage.dienst || []), ...(ORTL.lage.orte || []), ...(ORTL.lage.treffen || []).map((x) => ({ ...x.punkt, name: x.titel || "Clubtreffen", art: "treffen" })), ...(ortZuhause() ? [ortZuhause()] : [])]; // Zuhause liegt nur auf diesem Gerät
      const p = rdOrte(RD.pos, roh.filter((o, i) => roh.findIndex((x) => x.lat === o.lat && x.lon === o.lon) === i), ortMeterC); // Kochen steht in beiden Listen
      kopf = `${p.length} ${p.length === 1 ? "Ort" : "Orte"} · Norden ist oben · dein Standort ±${RD.pos.genau} m`;
      if (p.length) { bild = rdBild(p, true); liste = p.map((o) => `<div class="rd-z">${o.hier ? "✅" : "📍"} <b>${esc(o.name)}</b> <small class="hinweis">${o.hier ? "du bist hier" : `${esc(o.weit)} im ${o.richtung}`}</small>
        <a class="knopf klein" href="https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lon}" target="_blank" rel="noopener noreferrer">🗺️ Route</a></div>`).join(""); }
      else leer = "Für dich sind noch keine Orte hinterlegt.";
    }
  } else {
    const g = a === "abend" ? (CA.stand?.aktiv ? rdAbend(CA.stand) : null) : RD.tafel && typeof dtfEinordnen === "function" ? rdStand(RD.tafel.zeilen, t, dtfEinordnen) : null;
    if (g) {
      kopf = `<b>${g.da.length}</b> da${g.erwartet.length ? ` · <b>${g.erwartet.length}</b> ${a === "abend" ? "zugesagt, noch nicht da" : "erwartet"}` : ""}`;
      bild = rdBild(rdVerteilen(g.da, g.erwartet), false);
      liste = (g.da.length ? `<h4>✅ Da</h4>${g.da.map((e) => zeile(e, e.farbe === "rot" ? "🔴" : e.farbe === "gelb" ? "🟡" : "🟢")).join("")}` : `<p class="hinweis">Noch niemand da.</p>`)
        + (g.erwartet.length ? `<h4>⏳ ${a === "abend" ? "Zugesagt, noch nicht da" : "Erwartet"}</h4>${g.erwartet.map((e) => zeile(e, "◌")).join("")}` : "")
        + (g.rest.length ? `<h4>Heute schon gegangen</h4>${g.rest.map((e) => zeile(e, "▫️")).join("")}` : "")
        + `<p class="hinweis">${a === "abend" ? (CA.stand.leitung ? "Gezeigt wird, wer am Abend eingetragen ist und wer zugesagt hat." : "Gezeigt wird, wer am Abend eingetragen ist.") : "Gezeigt wird, wer Kommen gebucht hat und wer laut Plan Dienst hat."} Das Radar kennt keinen Standort – die Lage der Punkte bedeutet nichts.</p>`;
    }
  }
  const alt = RD.geladen && t - RD.geladen > RD_C.veraltetMs;
  el.innerHTML = `<h3 style="margin:0">📡 Radar${nurTest("ort_hinweis") ? ' <small class="ds-test">🔒 Test – nur für dich</small>' : ""}</h3>
    ${tabs.length > 1 ? `<div class="umschalter rd-tabs" style="grid-template-columns:repeat(${tabs.length},1fr)">${tabs.map(([k, n]) => `<button type="button" class="${k === a ? "an" : ""}" aria-pressed="${k === a}" onclick="rdWahl('${k}')">${n}</button>`).join("")}</div>` : `<p class="hinweis" style="margin:2px 0">${tabs[0]?.[1] || ""}</p>`}
    ${RD.fehler && RD.fehler !== "aus" ? `<p class="rd-warn">⚠️ ${esc(RD.fehler)}${RD.geladen ? " – zu sehen ist der letzte Stand." : ""}</p>` : ""}
    ${leer ? `<p>${leer}</p>` : bild ? `<p class="rd-kopf">${kopf}</p><div class="${alt ? "rd-alt" : ""}">${bild}</div>
      <p class="hinweis rd-stand${alt ? " rd-warn" : ""}">${alt ? "⚠️ veraltet – " : ""}Stand ${rdUhr(RD.geladen)} Uhr <button type="button" class="knopf klein" onclick="rdLaden()">🔄 Neu laden</button></p><div class="rd-liste">${liste}</div>` : RD.fehler ? "" : `<p class="hinweis">Wird geladen …</p>`}
    <button type="button" class="knopf" onclick="fensterZu($('rdBlatt'))">Schließen</button>`;
}
function rdStil() {
  if (document.getElementById("rdStil")) return;
  const s = document.createElement("style"); s.id = "rdStil";
  s.textContent = `.rd-bild{display:block;width:100%;max-width:440px;margin:6px auto;height:auto}.rd-bild text{font:600 7px system-ui,sans-serif;fill:#eafff3;paint-order:stroke;stroke:#06180f;stroke-width:2.2px}
.rd-bild .rd-n{fill:#2ecc71;stroke:none}.rd-bild a{cursor:pointer}.rd-dreh{transform-origin:0 0;animation:rdDreh 4s linear infinite}@keyframes rdDreh{to{transform:rotate(360deg)}}
.rd-echo{animation:rdEcho 4s linear infinite;animation-delay:var(--rd-d,0s)}@keyframes rdEcho{0%{opacity:1;filter:brightness(1.7)}25%{opacity:.8;filter:none}100%{opacity:.5}}
html.spar .rd-dreh,html.spar .rd-echo{animation-duration:4s!important;animation-iteration-count:infinite!important}html.spar .rd-echo{animation-delay:var(--rd-d,0s)!important}
.rd-still .rd-dreh,.rd-still .rd-echo{animation:none!important}
.rd-alt{opacity:.55}.rd-warn{color:#b45309;font-weight:600}.rd-kopf{margin:8px 0 0;text-align:center}.rd-stand{text-align:center;margin:2px 0 8px}
.rd-liste h4{margin:12px 0 4px}.rd-z{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid var(--linie)}.rd-z small{flex:1}.rd-tabs{margin:8px 0}`;
  document.head.appendChild(s);
}
