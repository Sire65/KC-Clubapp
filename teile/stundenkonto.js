// KICC-F-113 / KC-CLUB-STUNDENKONTO (Wunsch Hansi 24.11.2026: „ein Stundenkonto pro Person. Unter Meins eine Kachel Mein Stundenkonto mit Filter nach Tag,
// Monat, Jahr, Anlass … mit ausdrucken als PDF. ID, Datum, Zeit, = x Stunden, Anlass oder Tätigkeit, km, oben Logo und Kopfbogen und CD, unten Addition
// der Stunden und km. Und evtl. Balken, Säulen, Linien und Kreis-Diagramme.“). Konzept: KICC docs/KONZEPT-CLUB-STUNDENKONTO.md (Phase 1).
// Entscheidungen: vorläufige Zeiten zählen nicht in die Summe (eigene Summe ⏳) · km ab „eingereicht“ (gekennzeichnet) · Soll als gestrichelte Linie ·
// Clubleitung und Planer dürfen andere Konten ansehen und drucken (Server prüft und protokolliert).
// Daten vom Server (Aktion „stundenkonto“), gefiltert wird hier. Diagramme als SVG selbst gezeichnet – kein fremder Dienst, hell und dunkel lesbar;
// jede Zahl steht auch in der Liste. Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const SKS = { zr: "jahr", tag: null, monat: null, jahr: null, anlass: "", art: "", status: "beide", dia: "saeulen", pid: null, d: null };
const SK_ART = { stand: "Dienst am Stand", sonder: "Sondereinsatz", erstattung: "Erstattung" };
const SK_ARTEN = ["stand", "sonder", "erstattung"];
const SK_FARBE_DRUCK = { stand: "#741521", sonder: "#c9a227", erstattung: "#2f6f8f", vorl: "#b9a8a3" }; // CD: Weinrot, Gold + ein Blau für den Unterschied
const SK_MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const skStd = (min) => (Math.round(min / 60 * 100) / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 });
const skKm = (km) => (Math.round(km * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const skDatum = (iso) => { try { return new Date(iso + "T12:00:00").toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }); } catch { return iso; } };
const skTaet = (t) => (t ? (typeof ERS_TAET !== "undefined" && ERS_TAET[t]) || t : "");

// ---------- Laden ----------
async function skStart(pid) {
  SKS.pid = pid && pid !== ICH?.person_id ? pid : null;
  if (!$("skBlatt")) {
    blattAuf("skBlatt", `<h3 style="margin:0">⏱️ <span id="skTitel">Mein Stundenkonto</span></h3><div id="skInhalt"><p class="hinweis">Wird geladen …</p></div>`);
    $("skBlatt").addEventListener("click", (e) => { const z = e.target.closest("[data-z]"); if (z) melde(z.dataset.z); });
  }
  try { SKS.d = await api("stundenkonto", SKS.pid ? { person: SKS.pid } : {}, { warten: true }); }
  catch (e) { if ($("skInhalt")) $("skInhalt").innerHTML = `<div class="karte">⚠️ ${esc(fehlerText(e, "Nicht geladen"))}</div>`; return; }
  const h = heuteIso();
  if (!SKS.jahr) SKS.jahr = h.slice(0, 4);
  if (!SKS.monat) SKS.monat = h.slice(0, 7);
  if (!SKS.tag) SKS.tag = h;
  skZeichnen();
}

// ---------- Filter ----------
function skZeitraum() {
  if (SKS.zr === "tag") return [SKS.tag, SKS.tag];
  if (SKS.zr === "monat") { const [j, m] = SKS.monat.split("-").map(Number), ende = new Date(Date.UTC(j, m, 0)).getUTCDate(); return [`${SKS.monat}-01`, `${SKS.monat}-${String(ende).padStart(2, "0")}`]; }
  if (SKS.zr === "jahr") return [`${SKS.jahr}-01-01`, `${SKS.jahr}-12-31`];
  return ["0000-01-01", "9999-12-31"];
}
function skZeitraumText() {
  if (SKS.zr === "tag") return skDatum(SKS.tag);
  if (SKS.zr === "monat") { const [j, m] = SKS.monat.split("-"); return `${SK_MONATE[Number(m) - 1]} ${j}`; }
  if (SKS.zr === "jahr") return `Jahr ${SKS.jahr}`;
  return "alle Einträge";
}
function skPasst(z, mitStatus = true) {
  const [von, bis] = skZeitraum();
  if (z.datum < von || z.datum > bis) return false;
  if (SKS.anlass) { const [w, t] = [SKS.anlass.slice(0, 2), SKS.anlass.slice(2)]; if (w === "v:" ? z.veranstaltung !== t : z.anlass !== t) return false; }
  if (SKS.art && z.art !== SKS.art) return false;
  if (mitStatus && SKS.status !== "beide" && z.status !== (SKS.status === "bestaetigt" ? "bestaetigt" : "vorlaeufig")) return false;
  return true;
}
function skSummen(zeilen) {
  const s = { min: 0, minVorl: 0, km: 0, kmErst: 0, artMin: { stand: 0, sonder: 0, erstattung: 0 }, anzahl: zeilen.length };
  for (const z of zeilen) {
    if (z.status === "bestaetigt") { s.min += z.min; s.artMin[z.art] = (s.artMin[z.art] || 0) + z.min; } else s.minVorl += z.min; // Entscheidung 1: vorläufig nicht in der Summe
    s.km += z.km || 0; if (z.kmErstattet) s.kmErst += z.km || 0; // Entscheidung 2: km ab „eingereicht“
  }
  return s;
}
function skSoll() { // Entscheidung 3: Soll nur zum Vergleich (Dienste am Stand der Veranstaltung)
  if (SKS.art && SKS.art !== "stand") return [];
  if (SKS.anlass && !(SKS.anlass.startsWith("v:") || SKS.anlass === "a:Dienst am Stand")) return [];
  const [von, bis] = skZeitraum();
  return (SKS.d?.soll || []).filter((x) => x.datum >= von && x.datum <= bis && (!SKS.anlass.startsWith("v:") || x.veranstaltung === SKS.anlass.slice(2)));
}
function skFilterHtml() {
  const d = SKS.d, alle = d.zeilen || [], jahre = [...new Set([heuteIso().slice(0, 4), ...alle.map((z) => z.datum.slice(0, 4))])].sort().reverse();
  const monate = [...new Set([heuteIso().slice(0, 7), ...alle.map((z) => z.datum.slice(0, 7))])].sort().reverse();
  const veranst = [...new Set(alle.map((z) => z.veranstaltung))].sort(), anlaesse = [...new Set(alle.map((z) => z.anlass))].sort();
  const knopf = (feld, w, t) => `<button type="button" class="knopf klein${SKS[feld] === w ? " haupt" : ""}" onclick="skSetze('${feld}','${w}')">${t}</button>`;
  return `${d.darfAndere ? `<label class="feld" style="margin:6px 0 2px">Mitglied<select id="skPerson" onchange="skStart(this.value)">${(d.mitglieder || []).map((m) => `<option value="${esc(m.id)}" ${m.id === d.person.id ? "selected" : ""}>${esc(m.name)}${m.id === ICH?.person_id ? " (ich)" : ""}</option>`).join("")}</select></label>` : ""}
    <div class="np-filter" role="group" aria-label="Zeitraum">${knopf("zr", "tag", "Tag")}${knopf("zr", "monat", "Monat")}${knopf("zr", "jahr", "Jahr")}${knopf("zr", "alles", "Alles")}</div>
    ${SKS.zr === "tag" ? `<label class="feld" style="margin:2px 0">Tag<input type="date" id="skTag" value="${esc(SKS.tag)}" onchange="skSetze('tag',this.value)"></label>` : ""}
    ${SKS.zr === "monat" ? `<label class="feld" style="margin:2px 0">Monat<select onchange="skSetze('monat',this.value)">${monate.map((m) => `<option value="${m}" ${m === SKS.monat ? "selected" : ""}>${SK_MONATE[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}</option>`).join("")}</select></label>` : ""}
    ${SKS.zr === "jahr" ? `<label class="feld" style="margin:2px 0">Jahr<select onchange="skSetze('jahr',this.value)">${jahre.map((j) => `<option ${j === SKS.jahr ? "selected" : ""}>${j}</option>`).join("")}</select></label>` : ""}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <label class="feld" style="margin:2px 0">Anlass<select onchange="skSetze('anlass',this.value)"><option value="">Alle</option>
        ${veranst.length ? `<optgroup label="Veranstaltung">${veranst.map((v) => `<option value="v:${esc(v)}" ${SKS.anlass === "v:" + v ? "selected" : ""}>${esc(v)}</option>`).join("")}</optgroup>` : ""}
        ${anlaesse.length ? `<optgroup label="Einsatz / Anlass">${anlaesse.map((a) => `<option value="a:${esc(a)}" ${SKS.anlass === "a:" + a ? "selected" : ""}>${esc(a)}</option>`).join("")}</optgroup>` : ""}</select></label>
      <label class="feld" style="margin:2px 0">Art<select onchange="skSetze('art',this.value)"><option value="">Alle</option>${SK_ARTEN.map((a) => `<option value="${a}" ${SKS.art === a ? "selected" : ""}>${SK_ART[a]}</option>`).join("")}</select></label></div>
    <div class="np-filter" role="group" aria-label="Stand">${knopf("status", "beide", "Alle")}${knopf("status", "bestaetigt", "✅ bestätigt")}${knopf("status", "vorlaeufig", "⏳ vorläufig")}</div>`;
}
function skSetze(feld, wert) { SKS[feld] = wert; skZeichnen(); }

// ---------- Diagramme (SVG) ----------
const skFarbe = (art, druck) => (druck ? SK_FARBE_DRUCK[art] : `var(--sk-${art === "vorl" ? "vorl" : art})`);
function skSaeulen(zeilen, druck) {
  const nachTag = SKS.zr === "monat" || SKS.zr === "tag", schluessel = (z) => (nachTag ? z.datum : z.datum.slice(0, 7));
  const gruppen = new Map();
  for (const z of zeilen) { const k = schluessel(z), g = gruppen.get(k) || { stand: 0, sonder: 0, erstattung: 0, vorl: 0 }; if (z.status === "bestaetigt") g[z.art] += z.min; else g.vorl += z.min; gruppen.set(k, g); }
  const keys = [...gruppen.keys()].sort(); if (!keys.length) return "";
  const max = Math.max(...keys.map((k) => Object.values(gruppen.get(k)).reduce((a, b) => a + b, 0)), 60), W = 320, H = 170, unten = 22, bw = Math.min(28, (W - 30) / keys.length - 4);
  let x = 30, out = "";
  for (const k of keys) {
    let y = H - unten; const g = gruppen.get(k);
    for (const a of [...SK_ARTEN, "vorl"]) {
      if (!g[a]) continue; const h = g[a] / max * (H - unten - 10); y -= h;
      out += `<rect x="${x}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${skFarbe(a, druck)}" ${a === "vorl" ? 'fill-opacity=".45"' : ""} data-z="${esc(`${nachTag ? skDatum(k) : SK_MONATE[Number(k.slice(5)) - 1] + " " + k.slice(0, 4)}: ${skStd(g[a])} Std. ${a === "vorl" ? "vorläufig" : SK_ART[a]}`)}"><title>${skStd(g[a])} Std.</title></rect>`;
    }
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" font-size="9" text-anchor="middle" fill="currentColor">${nachTag ? k.slice(8, 10) : SK_MONATE[Number(k.slice(5)) - 1].slice(0, 3)}</text>`;
    x += (W - 30) / keys.length;
  }
  return skAchse(out, max, H, unten, W);
}
function skAchse(innen, max, H, unten, W) {
  const stufe = max / 60 > 40 ? 20 : max / 60 > 16 ? 8 : max / 60 > 6 ? 2 : 1;
  let achse = ""; for (let v = 0; v * 60 <= max; v += stufe) { const y = H - unten - v * 60 / max * (H - unten - 10); achse += `<line x1="28" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity=".15"/><text x="24" y="${(y + 3).toFixed(1)}" font-size="9" text-anchor="end" fill="currentColor">${v}</text>`; }
  return `<svg viewBox="0 0 ${W} ${H}" class="sk-dia" role="img" aria-label="Diagramm Stunden">${achse}${innen}</svg>`;
}
function skBalken(zeilen, druck) {
  const m = new Map(); for (const z of zeilen) if (z.status === "bestaetigt" && z.min) m.set(z.anlass, (m.get(z.anlass) || 0) + z.min);
  const liste = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8); if (!liste.length) return "";
  const max = liste[0][1], W = 320, zh = 22;
  return `<svg viewBox="0 0 ${W} ${liste.length * zh + 4}" class="sk-dia" role="img" aria-label="Stunden je Anlass">${liste.map(([a, min], i) => {
    const w = min / max * 150, y = i * zh + 2;
    return `<text x="0" y="${y + 14}" font-size="10" fill="currentColor">${esc(a.length > 24 ? a.slice(0, 23) + "…" : a)}</text><rect x="130" y="${y + 3}" width="${w.toFixed(1)}" height="15" rx="3" fill="${skFarbe("stand", druck)}" data-z="${esc(`${a}: ${skStd(min)} Std.`)}"><title>${skStd(min)} Std.</title></rect><text x="${(134 + w).toFixed(1)}" y="${y + 14}" font-size="10" fill="currentColor">${skStd(min)}</text>`;
  }).join("")}</svg>`;
}
function skLinie(zeilen, druck) {
  const best = zeilen.filter((z) => z.status === "bestaetigt" && z.min).sort((a, b) => a.datum.localeCompare(b.datum)), soll = skSoll();
  const tage = [...new Set([...best.map((z) => z.datum), ...soll.map((x) => x.datum)])].sort(); if (tage.length < 2) return "";
  let a = 0, s = 0; const ist = [], so = [];
  for (const t of tage) { a += best.filter((z) => z.datum === t).reduce((n, z) => n + z.min, 0); s += soll.filter((x) => x.datum === t).reduce((n, x) => n + x.min, 0); ist.push(a); so.push(s); }
  const max = Math.max(a, s, 60), W = 320, H = 170, unten = 22, px = (i) => 30 + i / (tage.length - 1) * (W - 36), py = (v) => H - unten - v / max * (H - unten - 10);
  const pfad = (werte) => werte.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const innen = `<path d="${pfad(ist)}" fill="none" stroke="${skFarbe("stand", druck)}" stroke-width="2.5"/>${s ? `<path d="${pfad(so)}" fill="none" stroke="${skFarbe("vorl", druck)}" stroke-width="2" stroke-dasharray="5 4"/>` : ""}
    <circle cx="${px(tage.length - 1).toFixed(1)}" cy="${py(a).toFixed(1)}" r="4" fill="${skFarbe("stand", druck)}" data-z="${esc(`Bis ${skDatum(tage[tage.length - 1])}: ${skStd(a)} Std. bestätigt${s ? ` · Soll ${skStd(s)} Std.` : ""}`)}"/>
    <text x="30" y="${H - 8}" font-size="9" fill="currentColor">${esc(skDatum(tage[0]))}</text><text x="${W - 4}" y="${H - 8}" font-size="9" text-anchor="end" fill="currentColor">${esc(skDatum(tage[tage.length - 1]))}</text>`;
  return skAchse(innen, max, H, unten, W);
}
function skKreis(s, druck) {
  const teile = SK_ARTEN.map((a) => [a, s.artMin[a] || 0]).filter(([, v]) => v); if (s.minVorl) teile.push(["vorl", s.minVorl]);
  const summe = teile.reduce((n, [, v]) => n + v, 0); if (!summe || teile.length > 5) return "";
  let w = -Math.PI / 2, out = "";
  const r = 60, ri = 34, cx = 80, cy = 75, pt = (rad, w) => `${(cx + rad * Math.cos(w)).toFixed(2)},${(cy + rad * Math.sin(w)).toFixed(2)}`;
  for (const [a, v] of teile) {
    const dw = v / summe * Math.PI * 2 - (teile.length > 1 ? 0.0001 : 0.001), gross = dw > Math.PI ? 1 : 0, w2 = w + dw;
    out += `<path d="M${pt(r, w)} A${r},${r} 0 ${gross} 1 ${pt(r, w2)} L${pt(ri, w2)} A${ri},${ri} 0 ${gross} 0 ${pt(ri, w)} Z" fill="${skFarbe(a, druck)}" ${a === "vorl" ? 'fill-opacity=".45"' : ""} data-z="${esc(`${a === "vorl" ? "⏳ vorläufig" : SK_ART[a]}: ${skStd(v)} Std. (${Math.round(v / summe * 100)} %)`)}"><title>${Math.round(v / summe * 100)} %</title></path>`;
    w = w2;
  }
  return `<svg viewBox="0 0 320 150" class="sk-dia" role="img" aria-label="Anteile">${out}<text x="${cx}" y="${cy + 4}" font-size="12" font-weight="700" text-anchor="middle" fill="currentColor">${skStd(summe)} Std.</text>
    ${teile.map(([a, v], i) => `<rect x="170" y="${30 + i * 22}" width="12" height="12" rx="2" fill="${skFarbe(a, druck)}" ${a === "vorl" ? 'fill-opacity=".45"' : ""}/><text x="188" y="${40 + i * 22}" font-size="10" fill="currentColor">${a === "vorl" ? "⏳ vorläufig" : SK_ART[a]} · ${Math.round(v / summe * 100)} %</text>`).join("")}</svg>`;
}
function skDiagramm(art, zeilen, s, druck) {
  const svg = art === "balken" ? skBalken(zeilen, druck) : art === "linie" ? skLinie(zeilen, druck) : art === "kreis" ? skKreis(s, druck) : skSaeulen(zeilen, druck);
  return svg || `<p class="hinweis" style="margin:6px 0">Für dieses Diagramm gibt es im gewählten Zeitraum zu wenig Einträge.</p>`;
}
// Legende mit festen Abständen im Element selbst – das Druckblatt übernimmt nur die #druck-Regeln
const skPunkt = (farbe, op = 1) => `<i style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px;background:${farbe};opacity:${op}"></i>`;
const skLegende = (druck) => `<div class="sk-legende" style="display:flex;flex-wrap:wrap;gap:4px 12px;font-size:${druck ? "8pt" : ".8rem"}">${SK_ARTEN.map((a) => `<span>${skPunkt(skFarbe(a, druck))}${SK_ART[a]}</span>`).join("")}<span>${skPunkt(skFarbe("vorl", druck), 0.45)}⏳ vorläufig</span></div>`;
const skAnlassText = (z) => { const t = skTaet(z.taetigkeit) || z.ort || ""; return t && t.toLowerCase() !== String(z.anlass).toLowerCase() ? `${z.anlass} · ${t}` : z.anlass; };

// KICC-F-113 Phase 2: „Stand DP2“ = letzte Veröffentlichung des Kontoauszugs aus DP2; älter als 7 Tage → orange (AGENTS 11: veraltet sichtbar)
function skStandText(d) {
  if (!d.standDp2) return `${d.stand ? `Stand der Daten: ${esc(wann(d.stand))} · ` : ""}Dienste am Stand sind ⏳ vorläufig, bis der Planer sie in DP2 prüft.`;
  const alt = Date.now() - Date.parse(d.standDp2) > 7 * 86400000;
  return `<span${alt ? ' style="color:var(--textOrange)"' : ""}>📅 Stand DP2: ${esc(wann(d.standDp2))}${alt ? " – vielleicht nicht mehr aktuell" : ""}</span> · Tage, die DP2 noch nicht hat, stehen als ⏳ vorläufig da.`;
}

// ---------- Ansicht ----------
function skZeichnen() {
  const d = SKS.d; if (!d || !$("skInhalt")) return;
  $("skTitel").textContent = d.person.id === ICH?.person_id ? "Mein Stundenkonto" : `Stundenkonto ${d.person.name}`;
  const zeilen = (d.zeilen || []).filter((z) => skPasst(z)), s = skSummen(zeilen), soll = skSoll().reduce((n, x) => n + x.min, 0);
  const dia = [["saeulen", "📊 Säulen"], ["balken", "📶 Balken"], ["linie", "📈 Linie"], ["kreis", "🍩 Kreis"]];
  $("skInhalt").innerHTML = `${skFilterHtml()}
    <p class="hinweis" style="margin:4px 0">${esc(skZeitraumText())} · ${skStandText(d)}</p>
    ${hmKarteHtml(d)}
    <div class="sk-summen">
      <div class="karte" data-z="Bestätigte Stunden – nur diese zählen"><b>${skStd(s.min)}</b><small>Std. bestätigt</small></div>
      <div class="karte" data-z="Vorläufig: noch nicht vom Planer geprüft – zählt nicht in die Summe"><b>${skStd(s.minVorl)}</b><small>⏳ vorläufig</small></div>
      <div class="karte" data-z="${esc(`km eingereicht, davon ${skKm(s.kmErst)} km schon erstattet`)}"><b>${skKm(s.km)}</b><small>km${s.km > s.kmErst ? ` · ${skKm(s.km - s.kmErst)} offen` : ""}</small></div>
      ${soll ? `<div class="karte" data-z="Geplante Dienste (Soll) – nur zum Vergleich"><b>${skStd(soll)}</b><small>Std. Soll</small></div>` : ""}</div>
    <div class="karte" style="padding:8px 10px">
      <div class="np-filter" role="group" aria-label="Diagramm">${dia.map(([w, t]) => `<button type="button" class="knopf klein${SKS.dia === w ? " haupt" : ""}" onclick="skSetze('dia','${w}')">${t}</button>`).join("")}</div>
      ${skDiagramm(SKS.dia, zeilen, s, false)}${SKS.dia !== "balken" ? skLegende(false) : ""}${SKS.dia === "linie" && soll ? '<p class="hinweis" style="margin:2px 0">Gestrichelt: Soll (geplante Dienste), aufsummiert.</p>' : ""}</div>
    <div class="knopfreihe" style="margin:8px 0"><button type="button" class="knopf haupt" onclick="kaStart(this, 'einfach')">🧾 Kontoauszug einfach</button><button type="button" class="knopf" onclick="kaStart(this, 'erweitert')">🔍 Kontoauszug erweitert</button><button type="button" class="knopf" onclick="skDrucken()">📄 Liste als PDF / Drucken</button></div>
    <div class="karte" style="padding:4px 10px">${zeilen.length ? zeilen.map(skZeileHtml).join("") : '<p class="hinweis">Keine Einträge für diese Auswahl.</p>'}
      ${zeilen.length ? `<div class="sk-zeile sk-summe"><span><b>Summe</b> (${zeilen.length} Einträge)</span><span><b>${skStd(s.min)} Std.</b>${s.minVorl ? ` <small>+ ${skStd(s.minVorl)} ⏳</small>` : ""} · <b>${skKm(s.km)} km</b></span></div>` : ""}</div>`;
}
function skZeileHtml(z) {
  const zeit = z.von ? `${z.von}–${z.bis}` : "–";
  return `<div class="sk-zeile${z.status === "bestaetigt" ? "" : " sk-vorl"}"><span><b>${esc(skDatum(z.datum))}</b> · ${esc(zeit)}<br><small>${esc(skAnlassText(z))}${z.km ? ` · 🚗 ${skKm(z.km)} km${z.kmErstattet === false ? " (noch nicht erstattet)" : ""}` : ""}${z.hinweis ? ` · ⏳ ${esc(z.hinweis)}` : ""} · <span class="sk-id">${esc(z.id)}</span></small></span>
    <span class="sk-std">${z.min ? skStd(z.min) + " Std." : "–"}${z.status === "bestaetigt" ? "" : " ⏳"}${z.rid ? `<br><button type="button" class="knopf klein" onclick="hmOeffnen(${jsArg(z.einsatz)}, ${jsArg(z.rid)})">✏️ ändern</button>` : ""}</span></div>`;
}

// ---------- Drucken (Club-Kopfbogen über das Druck-System, KC-CLUB-CD) ----------
function skDrucken() {
  if (!SKS.d) return;
  DRUCKARTEN.stundenkonto = { titel: "🖨️ Stundenkonto drucken", optionen: () => `<label class="schalter"><span>Diagramm mit drucken</span><input type="checkbox" id="skDrDia" checked></label>
    <label class="schalter"><span>Nur bestätigte Einträge</span><input type="checkbox" id="skDrBest"></label>`, bauen: () => skDruckSeite() };
  druckStarten("stundenkonto");
}
function skDruckSeite() {
  const d = SKS.d, nurBest = !!$("skDrBest")?.checked, mitDia = $("skDrDia") ? $("skDrDia").checked : true;
  const zeilen = (d.zeilen || []).filter((z) => skPasst(z) && (!nurBest || z.status === "bestaetigt")).sort((a, b) => a.datum.localeCompare(b.datum) || String(a.von || "").localeCompare(String(b.von || "")));
  const s = skSummen(zeilen), soll = skSoll().reduce((n, x) => n + x.min, 0);
  const filter = [SKS.anlass ? `Anlass: ${SKS.anlass.slice(2)}` : "alle Anlässe", SKS.art ? `Art: ${SK_ART[SKS.art]}` : "", nurBest ? "nur bestätigte" : SKS.status === "beide" ? "" : SKS.status === "bestaetigt" ? "nur bestätigte" : "nur vorläufige"].filter(Boolean).join(" · ");
  const html = `<table class="dinfo"><tbody><tr><th style="width:38mm">Mitglied</th><td>${esc(d.person.name)} <small>(${esc(d.person.id)})</small></td></tr>
      <tr><th>Zeitraum</th><td>${esc(skZeitraumText())}</td></tr><tr><th>Auswahl</th><td>${esc(filter)}</td></tr>
      <tr><th>Stand der Daten</th><td>${d.standDp2 ? `DP2-Kontoauszug vom ${esc(wann(d.standDp2))}` : d.stand ? esc(wann(d.stand)) : "–"}</td></tr></tbody></table>
    ${mitDia && zeilen.length ? `<div style="display:flex;gap:6mm;align-items:flex-start;margin:3mm 0 1mm;color:#1d1a17;max-height:55mm"><div style="flex:3">${skSaeulen(zeilen, true)}</div><div style="flex:2">${skKreis(s, true)}</div></div>${skLegende(true)}` : ""}
    <table style="margin-top:3mm"><thead><tr><th style="width:21mm">ID</th><th style="width:25mm">Datum</th><th style="width:21mm">Zeit</th><th style="width:11mm;text-align:right">Std.</th><th>Anlass / Tätigkeit</th><th style="width:10mm;text-align:right">km</th><th style="width:10mm;text-align:center">Stand</th></tr></thead><tbody>
      ${zeilen.map((z) => `<tr${z.status === "bestaetigt" ? "" : ' style="color:#7a6f69;font-style:italic"'}><td style="white-space:nowrap;font-size:8pt">${esc(z.id)}</td><td style="white-space:nowrap">${esc(z.datum.split("-").reverse().join("."))}</td><td>${z.von ? esc(`${z.von}–${z.bis}`) : "–"}</td><td style="text-align:right">${z.min ? skStd(z.min) : "–"}</td>
        <td>${esc(skAnlassText(z))}</td><td style="text-align:right">${z.km ? skKm(z.km) + (z.kmErstattet === false ? "*" : "") : ""}</td><td style="text-align:center">${z.status === "bestaetigt" ? "✓" : "⏳"}</td></tr>`).join("") || '<tr><td colspan="7">Keine Einträge.</td></tr>'}
      <tr><td colspan="3" style="text-align:right"><b>Summe bestätigt</b></td><td style="text-align:right"><b>${skStd(s.min)}</b></td><td></td><td style="text-align:right"><b>${skKm(s.km)}</b></td><td></td></tr>
      ${s.minVorl ? `<tr><td colspan="3" style="text-align:right">⏳ vorläufig (nicht in der Summe)</td><td style="text-align:right">${skStd(s.minVorl)}</td><td colspan="3"></td></tr>` : ""}
      ${soll ? `<tr><td colspan="3" style="text-align:right">Soll zum Vergleich</td><td style="text-align:right">${skStd(soll)}</td><td colspan="3"></td></tr>` : ""}</tbody></table>
    <p class="dklein">✓ bestätigt (wie im DP2-Kontoauszug) · ⏳ vorläufig = vom Planer in DP2 noch nicht geprüft, zählt nicht in die Summe.${s.km > s.kmErst ? " * km eingereicht, noch nicht erstattet." : ""} Stunden in Dezimal (1,5 = 1 Std. 30 Min.).</p>`;
  return { titel: "Stundenkonto", unter: d.person.name, rechts: esc(skZeitraumText()), html, fuss: `${skStd(s.min)} Std. · ${skKm(s.km)} km` };
}

// ---------- 4.12.0 KICC-F-115 KC-CLUB-KONTOAUSZUG (Wunsch Hansi 05.12.2026: „bei Mein Stundenkonto muss ein Button Kontoauszug hin und dann als PDF
// anzeigen und drucken und weiterleiten und in Ordner ablegen … schau in dp3, wie der Auszug aufgebaut ist“). Konzept: KICC docs/KONZEPT-CLUB-KONTOAUSZUG.md.
// Aufbau wie der DP2-Kontoauszug (Personenkonto): je Tag Wunsch · Soll · Ist geprüft · Ist aus Buchungen · Δ · Tageszeit, Marker, Summenblock, Grafikseite.
// Die Zahlen kommen fertig aus DP2 (Tageszeilen, Vertrag KC_DP_KONTO_V2) – hier wird nur addiert und gezeichnet. Ausgabe über das zentrale Druck-System:
// Vorschau → 🖨️ Drucken · 📄 PDF speichern/teilen · 💬 In der Club-App senden · 🗄️ ablegen (eigener Ordner; für andere: Eingangskorb des Mitglieds).
// 4.71.0 KC-CLUB-KONTOAUSZUG-EINFACH (Wunsch Hansi 16.12.2026: „der ganze Aufbau ist zu kompliziert für die Mitglieder mit zu vielen Zahlen und Vergleichen …
// in Mein Stundenkonto anbieten: einfache Version und erweiterte Version, dann können die User wählen“): ansicht „einfach“ = eine Seite mit Stunden, Tagen, km,
// einem Säulendiagramm und der Liste der Einsätze – keine Wunsch-/Soll-/Buchungs-Vergleiche; „erweitert“ = der bisherige DP2-Aufbau (unverändert).
const SKA = { d: null, von: null, bis: null, veranstaltung: "", spalten: "kompakt", tage: "aktiv", grafik: true, ansicht: "erweitert" };
const KA_MARKER = { korrigiert: "korrigiert", buchung_fehlt: "Buchung fehlt", meldung_ausstehend: "Meldung ausstehend", meldung_offen: "Meldung offen", nicht_da: "nicht da", rueckmeldung_offen: "Rückmeldung offen", keine_antwort: "keine Antwort" };
const KA_FARBE = { wunsch: "#a8dcb8", soll: "#1f5f99", ist: "#1e8449", fehlt: "#c0392b", plus: "#7fb069" }; // wie im DP2-Kontoauszug
const kaStdZahl = (t) => { if (!t) return NaN; const [h, m] = String(t).split(":").map(Number); return h + (m || 0) / 60; };
const kaKurz = (iso) => iso.split("-").reverse().join(".");
function kaHinweisText(h) {
  const zeit = h.von ? `${h.von}–${h.bis}` : "";
  switch (h.code) {
    case "gemeldet": return `${zeit} gemeldet, noch nicht bestätigt${h.titel ? " · " + h.titel : ""}`;
    case "wartet": return `⏳ gemeldet ${h.ist || "–"}, wartet auf Bestätigung (zählt noch nicht)`;
    case "wartet_nicht_da": return "⏳ wartet auf Bestätigung · „nicht da“";
    case "nicht_da": return "🚫 nicht da";
    case "abgelehnt": return `❌ abgelehnt${h.ist ? " · gemeldet " + h.ist : ""}`;
    case "keine_antwort": return `⏳ keine Antwort auf die Rückfrage`;
    case "ueberlagert": return `ℹ️ Rückmeldung ${h.ist || "„passt“"} – die Buchung zählt`;
    case "korrektur_offen": return `⏳ Korrektur auf ${h.ist || "–"} bestätigt – wird gebucht`;
    case "nicht_gebucht": return "⏳ noch nicht gebucht";
    case "ungeprueft": return `⏳ ${zeit} vom Planer noch nicht geprüft${h.titel ? " · " + h.titel : ""}`;
    default: return "";
  }
}
async function kaStart(knopf, ansicht = "erweitert") {
  SKA.ansicht = ansicht === "einfach" ? "einfach" : "erweitert";
  if (!SKS.d) return;
  const pid = SKS.d.person.id;
  if (knopf) { knopf.disabled = true; knopf.textContent = "⏳ Kontoauszug wird geholt …"; }
  try { SKA.d = await api("kontoauszug", pid !== ICH?.person_id ? { person: pid } : {}, { warten: true }); }
  catch (e) { return meldeFehler(e); }
  finally { if (knopf) { knopf.disabled = false; knopf.textContent = SKA.ansicht === "einfach" ? "🧾 Kontoauszug einfach" : "🔍 Kontoauszug erweitert"; } }
  const [von, bis] = skZeitraum(), daten = [...SKA.d.tage, ...SKA.d.ungeprueft, ...(SKA.d.fahrten || []).filter((f) => f.status !== "abgelehnt")].map((t) => t.datum).sort();
  SKA.von = von === "0000-01-01" ? daten[0] || heuteIso() : von;
  SKA.bis = bis === "9999-12-31" ? daten[daten.length - 1] || heuteIso() : bis;
  SKA.veranstaltung = SKS.anlass.startsWith("v:") ? SKS.anlass.slice(2) : "";
  DRUCKARTEN.kontoauszug = { titel: "🧾 Kontoauszug", optionen: () => kaOptionen(), bauen: () => kaBauen(),
    ablegen: { register: ["Stundenkonto", "Sonstiges"], stichworte: "Kontoauszug, Stundenkonto", fuerAktion: "kontoauszug_ablegen",
      fuer: () => (SKA.d?.person && SKA.d.person.id !== ICH?.person_id ? SKA.d.person : null), zeitraum: () => kaZeitraumText() } };
  druckStarten("kontoauszug");
}
function kaOptionen() {
  const veranst = [...new Set([...SKA.d.tage, ...SKA.d.ungeprueft].map((t) => t.veranstaltung).filter(Boolean))].sort();
  const wahl = (id, liste, wert) => `<select id="${id}">${liste.map(([w, t]) => `<option value="${esc(w)}" ${w === wert ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  return `<label class="feld" style="margin:2px 0 6px">Ansicht${wahl("kaAnsicht", [["einfach", "Einfach – nur deine Stunden"], ["erweitert", "Erweitert – mit Wunsch und Einteilung"]], SKA.ansicht)}</label>
    <p class="hinweis" style="margin:0 0 6px">Einfach: eine Seite mit deinen Stunden, Tagen und km. Erweitert: je Tag, was du dir gewünscht hast, wie du eingeteilt warst und was du gearbeitet hast.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <label class="feld" style="margin:2px 0">Von<input type="date" id="kaVon" value="${esc(SKA.von)}"></label>
      <label class="feld" style="margin:2px 0">Bis<input type="date" id="kaBis" value="${esc(SKA.bis)}"></label></div>
    ${veranst.length > 1 ? `<label class="feld" style="margin:2px 0">Veranstaltung${wahl("kaVeranst", [["", "Alle"], ...veranst.map((v) => [v, v])], SKA.veranstaltung)}</label>` : ""}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <label class="feld" style="margin:2px 0">Spalten (erweitert)${wahl("kaSpalten", [["kompakt", "Übersichtlich"], ["voll", "Auch Vergleich mit dem Wunsch"]], SKA.spalten)}</label>
      <label class="feld" style="margin:2px 0">Tage (erweitert)${wahl("kaTage", [["aktiv", "Nur Tage mit Eintrag"], ["alle", "Alle Kalendertage"]], SKA.tage)}</label></div>
    <label class="schalter"><span>Grafikseite mitdrucken</span><input type="checkbox" id="kaGrafik" ${SKA.grafik ? "checked" : ""}></label>`;
}
function kaZeitraumText() {
  const [j1, m1] = SKA.von.split("-"), [j2, m2, t2] = SKA.bis.split("-"), letzter = new Date(Date.UTC(+j2, +m2, 0)).getUTCDate();
  let t = SKA.von === SKA.bis ? skDatum(SKA.von)
    : SKA.von === `${j1}-01-01` && SKA.bis === `${j1}-12-31` ? `Jahr ${j1}`
    : j1 === j2 && m1 === m2 && SKA.von.endsWith("-01") && +t2 === letzter ? `${SK_MONATE[+m1 - 1]} ${j1}`
    : `${kaKurz(SKA.von)} – ${kaKurz(SKA.bis)}`;
  return SKA.veranstaltung ? `${t} · ${SKA.veranstaltung}` : t;
}
const kaTagPlus = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// Zeilen im Zeitraum: DP2-Tage + „noch nicht von DP2 geprüft“ (eigene Zeilen, nicht in der Summe)
function kaZeilen() {
  const im = (x) => x.datum >= SKA.von && x.datum <= SKA.bis && (!SKA.veranstaltung || x.veranstaltung === SKA.veranstaltung);
  const tage = new Map(SKA.d.tage.filter(im).map((t) => [t.datum, { ...t, u: 0 }]));
  for (const z of SKA.d.ungeprueft.filter(im)) {
    const t = tage.get(z.datum) || { datum: z.datum, veranstaltung: z.veranstaltung, quelle: "club", wunsch: [], soll: [], ist: [], buchungen: [], hinweise: [], marker: [], w: 0, s: 0, i: 0, b: 0, sp: 0, p: 0, rp: 0, self: 0, u: 0 };
    t.hinweise = [...t.hinweise, { code: "ungeprueft", von: z.von, bis: z.bis, titel: z.anlass }]; t.u += z.min; tage.set(z.datum, t);
  }
  if (SKA.tage === "alle") for (let d = SKA.von, n = 0; d <= SKA.bis && n < 400; d = kaTagPlus(d, 1), n++)
    if (!tage.has(d)) tage.set(d, { datum: d, leer: true, wunsch: [], soll: [], ist: [], buchungen: [], hinweise: [], marker: [], w: 0, s: 0, i: 0, b: 0, sp: 0, p: 0, rp: 0, self: 0, u: 0 });
  const nachZeit = (l) => [...l].sort((a, b) => String(a.von || "").localeCompare(String(b.von || ""))); // 4.196.0: mehrere Zeiten am Tag der Reihe nach
  return [...tage.values()].map((t) => ({ ...t, soll: nachZeit(t.soll), ist: nachZeit(t.ist), buchungen: nachZeit(t.buchungen) })).sort((a, b) => a.datum.localeCompare(b.datum));
}
const kaSum = (z, k) => z.reduce((n, r) => n + Number(r[k] || 0), 0);
function kaSummen(z) { // wie DP2 summary(): nur addieren
  const istTage = z.filter((r) => r.ist.length).length, i = kaSum(z, "i"), hat = (r, c) => r.hinweise.some((h) => h.code === c);
  return { wunsch: kaSum(z, "w"), soll: kaSum(z, "s"), ist: i, buchung: kaSum(z, "b"), sollTage: z.filter((r) => r.soll.length).length, istTage, schnitt: istTage ? i / istTage : 0,
    fehlt: z.filter((r) => r.marker.includes("buchung_fehlt")).length, korrigiert: z.filter((r) => r.marker.includes("korrigiert")).length, sonder: kaSum(z, "sp"),
    gemeldet: kaSum(z, "p"), selbst: kaSum(z, "self"), wartet: kaSum(z, "rp"), wartetTage: z.filter((r) => hat(r, "wartet")).length,
    nichtDa: z.filter((r) => hat(r, "nicht_da")).length, keineAntwort: z.filter((r) => hat(r, "keine_antwort")).length, ungeprueft: kaSum(z, "u") };
}
// 4.196.0 KC-CLUB-KONTOAUSZUG-KLAR (Wunsch Hansi 28.12.2026 am Beispiel eines Auszugs: „die erweiterten müssen besser und verständlicher sein, Wörter sollen
// sich nicht überschneiden“): Alltagswörter statt Δ/Ist/Soll, oben „Auf einen Blick“, Zusatzeinsätze getrennt vom Dienst (sonst verdecken sie, dass weniger
// Dienst gemacht wurde als eingeteilt), gleiche Wünsche nur einmal, Zeiten der Reihe nach, lange Titel brechen um, Zahlen stehen IN den Säulen.
const KA_TD = "border:0.25mm solid #999;padding:1.3mm 1.4mm;vertical-align:top;overflow-wrap:anywhere;hyphens:auto", KA_TH = KA_TD + ";background:#eee;text-align:left;font-size:8pt;hyphens:auto";
const KA_STRICH = '<span style="color:#999">–</span>';
const kaStdT = (min) => `${kaZahl(Number(min || 0))} Std.`;
const kaTitel = (t) => String(t || "Sondereinsatz").replace(/^➕\s*Ohne Einsatz:\s*/, "");
const kaVonBis = (x) => `${x.von || "–"}–${x.bis || "–"}`;
// Zusätzlich = Sondereinsätze und Tage ohne Einteilung; Dienst = der Rest. Dienst + zusätzlich = gearbeitet (Ist geprüft).
const kaPlus = (r) => (r.soll.length ? Math.min(r.sp || 0, r.i) : r.i);
const kaDienst = (r) => r.i - kaPlus(r);
// Vergleich mit der Einteilung nur, wenn der Tag geklärt ist (gearbeitet oder „nicht da“) – fehlende Buchungen sind offen, nicht „weniger“
const kaGeklaert = (r) => r.soll.length > 0 && !r.marker.includes("buchung_fehlt") && (r.ist.length > 0 || r.marker.includes("nicht_da"));
function kaMehrWeniger(min, gleich = "wie geplant") {
  if (!min) return `<span style="color:#555">${gleich}</span>`;
  return `<b style="white-space:nowrap;color:${min > 0 ? "#1b6939" : "#9a1d2c"}">${kaStdT(Math.abs(min))} ${min > 0 ? "mehr" : "weniger"}</b>`;
}
function kaSlots(liste, text) { // je Zeitraum eine Zeile, der Text dahinter bricht um; derselbe Text steht nur einmal
  if (!liste.length) return KA_STRICH;
  const texte = liste.map(text), einmal = liste.length > 1 && texte[0] && texte.every((t) => t === texte[0]), klein = (t) => `<small style="color:#555;font-size:8pt">${esc(t)}</small>`;
  return liste.map((x, i) => `<div style="line-height:1.3"><span style="white-space:nowrap">${esc(kaVonBis(x))}</span>${texte[i] && !einmal ? " " + klein(texte[i]) : ""}</div>`).join("") + (einmal ? klein(texte[0]) : "");
}
// KC-CLUB-KONTOAUSZUG-PLATZ (Fund Hansi 29.12.2026: „Platz besser nutzen, hätte noch auf Seite 1 gepasst“): Höhe einer Zeile in mm aus genau den Texten,
// die gedruckt werden (vorher zählten auch ausgeblendete Hinweise und doppelte Buchungen mit) – danach werden die Tage auf die Blätter verteilt
function kaZeilenHoehe(r, voll) {
  const breit = voll ? 20 : 30, zl = (s) => Math.max(1, Math.ceil(String(s || "").length / breit)), summe = (l) => l.reduce((n, x) => n + x, 0);
  const slots = (l, text) => { const x = l.map(text), einmal = l.length > 1 && x[0] && x.every((y) => y === x[0]); return einmal ? l.length + zl(x[0]) : summe(l.map((s, i) => zl(kaVonBis(s) + " " + x[i]))); };
  const wunsch = new Set(r.wunsch.map(kaVonBis)).size * (voll && r.wunsch.some((x) => /bevorzugt/i.test(x.art || "")) ? 2 : 1);
  const zeilen = Math.max(1, wunsch, slots(r.soll, (x) => x.bereich || ""), slots(r.ist, (x) => (x.kennz === "sonder" ? kaTitel(x.titel) : "")) + summe(kaHinweise(r).map(zl)),
    summe(kaErfasstTexte(r).map(zl)), kaMarkerText(r) || (r.soll.length && kaPlus(r)) ? 2 : 1);
  return 3 + 4.15 * zeilen; // am echten Druckbild gemessen: 1 Zeile 7,1 mm, 2 Zeilen 10,6 mm, 3 Zeilen 15,4 mm
}
// Tage auf Blätter verteilen (A4 quer): erstes Blatt mit Kopf und Summen, letztes mit Erklärzeile (und Fußzeile, wenn keine Bilder folgen)
function kaBlaetter(z, voll, platz1, unten) {
  const blaetter = [[]], platz = (n) => (n ? KA_PLATZ : platz1); let voraus = 0;
  for (const r of z) { const h = kaZeilenHoehe(r, voll), b = blaetter[blaetter.length - 1];
    if (b.length && voraus + h > platz(blaetter.length - 1)) { blaetter.push([r]); voraus = h; } else { b.push(r); voraus += h; } }
  // Passt die Erklärung nicht mehr unter die letzte Zeile, wandern die letzten Tage mit – sie steht nie allein
  const letztes = blaetter[blaetter.length - 1];
  // (steht alles auf einem Blatt, entfällt die Zeile „Blatt 1 von x“ = 5 mm mehr Platz)
  if (letztes.length > 1 && voraus + unten > platz(blaetter.length - 1) + (blaetter.length === 1 ? 5 : 0)) blaetter.push(letztes.splice(-Math.min(3, letztes.length - 1)));
  return blaetter;
}
const KA_PLATZ = 167; // mm für Tageszeilen auf einem Folgeblatt
function kaWunschHtml(r) { // „verfügbar“ und „am liebsten“ zur selben Zeit nur einmal
  const rest = [], je = new Map();
  for (const x of r.wunsch) { const a = /bevorzugt/i.test(x.art || "") ? "am liebsten" : /verfügbar/i.test(x.art || "") && !/nicht/i.test(x.art) ? "" : x.art || ""; je.set(kaVonBis(x), [...(je.get(kaVonBis(x)) || []), a]); }
  for (const [zeit, arten] of je) { const [von, bis] = zeit.split("–"); rest.push({ von, bis, t: arten.includes("") ? "" : [...new Set(arten)].join(", ") }); }
  if (rest.length === 1 && rest[0].t === "am liebsten") rest[0].t = "";
  return kaSlots(rest, (x) => x.t);
}
const KA_QUELLE = { TimeClock: "gestempelt", Kasse: "gestempelt", Meldung: "selbst gemeldet", "✅ selbst bestätigt": "selbst bestätigt", "✏️ selbst geändert": "selbst gemeldet", plan: "aus dem Dienstplan", Korrektur: "vom Planer eingetragen", manuell: "vom Planer eingetragen", Datei: "eingelesen" };
// Vergessenes „Kommen“ kommt aus DP2 als 00:00 (z. B. 00:00–23:00) – das ist keine Arbeitszeit. Echte Nachtdienste (Einteilung/Ist vor 4 Uhr) bleiben.
const kaKommenFehlt = (r, x) => x.von === "00:00" && /^(TimeClock|Kasse)$/.test(x.quelle || "") && ![...r.soll, ...r.ist].some((s) => s.von && s.von < "04:00");
function kaErfasstTexte(r) {
  if (!r.buchungen.length) return [];
  const zeiten = (l) => l.map(kaVonBis).join("|"), gleich = zeiten(r.buchungen) === zeiten(r.ist);
  const texte = r.buchungen.map((x) => { const q = KA_QUELLE[x.quelle] || x.quelle || "gebucht";
    return kaKommenFehlt(r, x) ? `${q}: nur Gehen um ${x.bis}, Kommen fehlte` : gleich ? q : `${kaVonBis(x)} ${q}`; });
  if (r.marker.includes("korrigiert") || r.ist.some((x) => /^korrigiert/.test(x.kennz || ""))) texte.push("→ vom Planer berichtigt");
  return [...new Set(texte)];
}
const kaErfasstHtml = (r) => kaErfasstTexte(r).map((t) => `<div style="font-size:8pt;line-height:1.3">${esc(t)}</div>`).join("") || KA_STRICH;
const kaMarkerText = (r) => r.marker.filter((m) => m !== "korrigiert" && !(m === "nicht_da" && r.hinweise.some((h) => h.code === "nicht_da"))).map((m) => KA_MARKER[m]).filter(Boolean)[0] || (r.quelle === "club" && !r.ist.length ? "nicht geprüft" : "");
// Rückmeldung mit genau der gezählten Zeit braucht keinen Hinweis
const kaHinweise = (r) => r.hinweise.filter((h) => !(h.code === "ueberlagert" && r.ist.some((x) => kaVonBis(x) === h.ist))).map((h) => kaHinweisText(h)).filter(Boolean);
function kaZeileHtml(r, voll, v1) {
  const mk = kaMarkerText(r), hw = kaHinweise(r)
    .map((t) => `<span style="display:block;color:#8a5a00;font-size:7.5pt;line-height:1.25">${esc(t)}</span>`).join("");
  const bg = r.marker.includes("korrigiert") ? "background:#fff8df;" : "", rand = r.marker.includes("buchung_fehlt") ? ";border-left:2mm solid #b62b39" : "";
  const nichtV1 = (inhalt) => (v1 ? '<span style="color:#999">– <small>folgt mit DP2-Update</small></span>' : inhalt);
  const plus = kaPlus(r), dazu = plus ? '<span style="color:#1f5f99">zusätzlich</span>' : "";
  const vergleich = !r.soll.length ? dazu || KA_STRICH : kaGeklaert(r) ? kaMehrWeniger(kaDienst(r) - r.s) + (plus ? `<small style="display:block;font-size:7.5pt">+ ${kaStdT(plus)} ${dazu}</small>` : "") : '<span style="color:#8a5a00">offen</span>';
  const td = (inhalt, extra = "") => `<td style="${KA_TD}${extra}">${inhalt}</td>`;
  return `<tr style="${bg}break-inside:avoid">${td(`<b style="white-space:nowrap">${esc(skDatum(r.datum))}</b>${mk ? `<small style="display:block;color:#8a5a00;font-size:7.5pt">${esc(mk)}</small>` : ""}`, rand)}
    ${td(nichtV1(kaWunschHtml(r)))}${td(!r.soll.length && r.ist.some((x) => x.kennz === "sonder") ? '<span style="color:#1f5f99">Sondereinsatz</span>' : kaSlots(r.soll, (x) => x.bereich || ""))}
    ${td((r.ist.length || !hw ? kaSlots(r.ist, (x) => (x.kennz === "sonder" ? kaTitel(x.titel) : "")) : "") + hw)}
    ${td(nichtV1(kaErfasstHtml(r)))}
    ${td(r.ist.length ? kaStdT(r.i) : r.u ? `<span style="color:#8a5a00;font-weight:400">⏳ ${kaStdT(r.u)}</span>` : "–", ";text-align:right;font-weight:800;white-space:nowrap")}
    ${td(vergleich, ";text-align:right")}
    ${voll ? td(!v1 && r.wunsch.length && r.soll.length ? kaMehrWeniger(r.s - r.w, "wie gewünscht") : KA_STRICH, ";text-align:right") + td(!v1 && r.wunsch.length && r.ist.length ? kaMehrWeniger(r.i - r.w, "wie gewünscht") : KA_STRICH, ";text-align:right") : ""}</tr>`;
}
function kaBilanz(z) { // Dienst/zusätzlich/Vergleich – nur addiert, dieselben Zahlen wie in den Zeilen
  const mitSoll = z.filter((r) => r.soll.length), klar = mitSoll.filter(kaGeklaert);
  return { dienst: kaSum(z.map((r) => ({ v: kaDienst(r) })), "v"), plus: kaSum(z.map((r) => ({ v: kaPlus(r) })), "v"), plusTage: z.filter((r) => kaPlus(r) > 0).length,
    eingeteilt: mitSoll.length, geleistet: mitSoll.filter((r) => kaDienst(r) > 0).length, offen: mitSoll.length - klar.length,
    diff: klar.reduce((n, r) => n + kaDienst(r) - r.s, 0) };
}
function kaSummenHtml(s, voll, v1, z) {
  const b = kaBilanz(z), farbe = b.diff < 0 ? "#9a1d2c" : "#1b6939";
  const feld = (t, w, u, haupt) => `<div style="flex:1;padding:2mm 3mm;border-radius:2mm;background:${haupt ? "#741521;color:#fff" : "#f4ece9"}"><span style="display:block;font-size:8.5pt">${t}</span><b style="display:block;font-size:16pt;line-height:1.25">${w}</b><span style="display:block;font-size:8pt;line-height:1.3">${u}</span></div>`;
  const zeichen = (t) => `<div style="align-self:center;font-size:16pt;font-weight:800;color:#741521">${t}</div>`;
  const offen = [
    s.fehlt && `${s.fehlt} ${s.fehlt === 1 ? "Tag" : "Tage"} ohne Buchung (Buchung fehlt)`, s.gemeldet > 0 && `${kaStdT(s.gemeldet)} gemeldet, noch nicht bestätigt`,
    s.wartetTage && `${kaStdT(s.wartet)} Rückmeldung wartet auf Bestätigung`, s.keineAntwort && `${s.keineAntwort} × keine Antwort auf die Rückfrage`, s.ungeprueft > 0 && `${kaStdT(s.ungeprueft)} noch nicht geprüft`].filter(Boolean);
  return `<div style="break-inside:avoid;margin:0 0 3mm"><div style="display:flex;gap:2.5mm">
    ${feld("Gearbeitet insgesamt", kaStdT(s.ist), `an ${s.istTage} ${s.istTage === 1 ? "Tag" : "Tagen"}`, true)}${zeichen("=")}
    ${feld("Dienste laut Dienstplan", kaStdT(b.dienst), `eingeteilt: ${kaStdT(s.soll)}${b.eingeteilt > b.offen ? ` · <b style="color:${b.diff ? farbe : "#555"}">${b.diff ? `${kaStdT(Math.abs(b.diff))} ${b.diff > 0 ? "mehr" : "weniger"}` : "wie geplant"}</b>` : ""}${b.offen ? ` · ${b.offen} ${b.offen === 1 ? "Tag" : "Tage"} offen` : ""}`)}${zeichen("+")}
    ${feld("Zusätzliche Einsätze", kaStdT(b.plus), b.plusTage ? `an ${b.plusTage} ${b.plusTage === 1 ? "Tag" : "Tagen"}, nicht im Dienstplan` : "keine")}
    ${feld("Eingeteilte Tage", `${b.geleistet} von ${b.eingeteilt}`, s.nichtDa ? `gearbeitet · ${s.nichtDa} × nicht da` : "gearbeitet")}</div>
    ${offen.length ? `<p style="margin:2mm 0 0;padding:1.5mm 3mm;background:#fff1d6;border-radius:2mm;font-size:8.5pt"><b>⏳ Noch offen – zählt noch nicht mit:</b> ${offen.join(" · ")}</p>` : ""}
    ${voll && !v1 && s.wunsch ? `<p style="margin:1.5mm 0 0;font-size:8.5pt">Gewünscht waren zusammen: <b>${kaStdT(s.wunsch)}</b></p>` : ""}</div>`;
}
// ---- Grafikseite (wie DP2: Säulen je Tag, Gesamt, Tagesverlauf) ----
const kaMuster = (id) => `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="${KA_FARBE.fehlt}"/></pattern></defs>`;
const kaTagKurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const KA_JE_GRAFIK = 16;
function kaGrafikTage(z, id) {
  // Zahl steht unten in der Säule: dort kann sie weder die Nachbarzahl noch den blauen Strich treffen
  const max = Math.max(60, ...z.flatMap((r) => [r.w, r.s, r.i])), step = Math.min(80, 640 / Math.max(1, z.length)), x0 = (640 - step * z.length) / 2, y = (v) => 160 - (v / max) * 145;
  let svg = kaMuster(id) + '<line x1="0" y1="160" x2="640" y2="160" stroke="#999"/>';
  z.forEach((r, n) => {
    const x = x0 + n * step + step / 2, bw = Math.min(26, step * 0.42), fehlt = r.marker.includes("buchung_fehlt");
    const saeule = (v, xx, f, tf, t) => { const innen = 160 - y(v) >= 16;
      return `<rect x="${xx}" y="${y(v)}" width="${bw}" height="${160 - y(v)}" fill="${f}"/>${t ? `<text x="${xx + bw / 2}" y="${innen ? 155 : y(v) - 4}" text-anchor="middle" font-size="10" font-weight="bold" fill="${innen ? tf : "#222"}">${t}</text>` : ""}`; };
    if (r.wunsch.length) svg += saeule(r.w, x - bw - 0.5, KA_FARBE.wunsch, "#1d1a17", kaZahl(r.w));
    if (fehlt) svg += saeule(r.s, x + 0.5, `url(#${id})`, "", ""); else if (r.ist.length) svg += saeule(r.i, x + 0.5, KA_FARBE.ist, "#fff", kaZahl(r.i));
    if (r.soll.length) svg += `<line x1="${x - bw - 2}" x2="${x + bw + 2}" y1="${y(r.s)}" y2="${y(r.s)}" stroke="${KA_FARBE.soll}" stroke-width="2.5"/>`;
    svg += `<text x="${x}" y="174" text-anchor="middle" font-size="10">${kaTagKurz(r.datum)}</text>`;
  });
  return `<svg viewBox="0 0 640 178" role="img" aria-label="Gewünschte und gearbeitete Stunden je Tag, eingeteilt als Strich" style="display:block;width:100%;height:auto;max-height:43mm">${svg}</svg>`;
}
function kaGrafikGesamt(z, s, v1) {
  const b = kaBilanz(z), max = Math.max(1, s.wunsch, s.soll, s.ist), hatW = !v1 && z.some((r) => r.wunsch.length);
  const zeile = (t, teile, wert) => { let x = 0; return `<svg viewBox="0 0 300 34" role="img" aria-label="${t}: ${wert}" style="display:block;width:100%;height:auto"><text x="0" y="11" font-size="11">${t}</text><text x="300" y="11" text-anchor="end" font-size="11" font-weight="bold">${wert}</text><rect x="0" y="16" width="300" height="12" fill="#eee"/>${teile.map(([v, f]) => { const w = (v / max) * 300, r = `<rect x="${x}" y="16" width="${w}" height="12" fill="${f}"/>`; x += w; return r; }).join("")}</svg>`; };
  return `${hatW ? zeile("Gewünscht", [[s.wunsch, KA_FARBE.wunsch]], kaStdT(s.wunsch)) : ""}${zeile("Eingeteilt", [[s.soll, KA_FARBE.soll]], kaStdT(s.soll))}${zeile("Gearbeitet", [[b.dienst, KA_FARBE.ist], [b.plus, KA_FARBE.plus]], kaStdT(s.ist))}
    <p style="font-size:8.5pt;line-height:1.5;margin:1mm 0 0"><i style="display:inline-block;width:9px;height:9px;background:${KA_FARBE.ist}"></i> Dienst ${kaStdT(b.dienst)}${b.plus ? ` &nbsp; <i style="display:inline-block;width:9px;height:9px;background:${KA_FARBE.plus}"></i> zusätzlich ${kaStdT(b.plus)}` : ""}${b.offen ? `<br><b>${b.offen} ${b.offen === 1 ? "Tag" : "Tage"} noch offen</b>` : ""}</p>`;
}
function kaGrafikVerlauf(z, id) {
  const slots = (r) => [...r.wunsch, ...r.soll, ...r.ist], zahlen = (k) => z.flatMap((r) => slots(r).map((x) => kaStdZahl(x[k]))).filter(Number.isFinite);
  const anf = Math.min(8, ...zahlen("von").map(Math.floor)), ende = Math.max(24, ...zahlen("bis").map(Math.ceil)), span = ende - anf, x = (h) => 60 + ((h - anf) / span) * 760, HZ = 14, H = z.length * HZ + 18;
  let svg = kaMuster(id);
  z.forEach((r, n) => { if (n % 2) svg += `<rect x="0" y="${n * HZ}" width="905" height="${HZ}" fill="#f6f3f1"/>`; });
  for (let h = anf; h <= ende; h += 2) svg += `<line x1="${x(h)}" x2="${x(h)}" y1="0" y2="${z.length * HZ}" stroke="#ddd"/><text x="${x(h)}" y="${H - 5}" text-anchor="middle" font-size="10">${h} Uhr</text>`;
  z.forEach((r, n) => {
    const yy = n * HZ, fehlt = r.marker.includes("buchung_fehlt");
    svg += `<text x="4" y="${yy + 10.5}" font-size="10">${kaTagKurz(r.datum)}</text>`;
    [[r.wunsch, KA_FARBE.wunsch], [r.soll, KA_FARBE.soll], [fehlt ? r.soll : r.ist, fehlt ? `url(#${id})` : KA_FARBE.ist]].forEach(([liste, f], j) => {
      for (const sl of liste) { const a = kaStdZahl(sl.von), b = kaStdZahl(sl.bis); if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
        svg += `<rect x="${x(a)}" y="${yy + j * 4.1 + 1}" width="${Math.max(0, ((b - a) / span) * 760)}" height="3.7" fill="${f}"/>`; }
    });
    svg += `<text x="901" y="${yy + 10.5}" text-anchor="end" font-size="10" font-weight="bold"${fehlt ? ' fill="#a32620"' : ""}>${fehlt ? "fehlt" : r.ist.length ? kaStdT(r.i) : "–"}</text>`;
  });
  return `<svg viewBox="0 0 905 ${H}" role="img" aria-label="Gewünschte, eingeteilte und gearbeitete Zeiten von ${anf} bis ${ende} Uhr" style="display:block;width:100%;height:auto">${svg}</svg>`;
}
function kaGrafikHtml(z, s, v1, teil, teile, alle) {
  const box = (t, inhalt) => `<div style="border:0.25mm solid #999;padding:2mm 2.5mm;break-inside:avoid"><h2 style="font-size:10pt;margin:0 0 1.5mm">${t}</h2>${inhalt}</div>`;
  const key = (f, t, extra = "") => `<span style="white-space:nowrap"><i style="display:inline-block;width:16px;height:8px;margin-right:4px;background:${f};${extra}"></i>${t}</span>`;
  const fehlt = z.some((r) => r.marker.includes("buchung_fehlt"));
  return `<div style="display:flex;flex-wrap:wrap;gap:1mm 6mm;font-size:8.5pt;margin:0 0 2mm">${teile > 1 ? `<b>Bilder ${teil} von ${teile}</b>` : ""}${v1 ? "" : key(KA_FARBE.wunsch, "gewünscht")}${key(KA_FARBE.soll, "eingeteilt")}${key(KA_FARBE.ist, "gearbeitet")}${fehlt ? key(`repeating-linear-gradient(45deg,${KA_FARBE.fehlt} 0 2px,#fff 2px 4px)`, "Buchung fehlt") : ""}</div>
    <div style="display:grid;grid-template-columns:${teil === 1 ? "2.4fr 1fr" : "1fr"};gap:3mm;margin-bottom:2.5mm">${box("Stunden je Tag", kaGrafikTage(z, "kaM1" + teil))}${teil === 1 ? box("Zusammen", kaGrafikGesamt(alle, s, v1)) : ""}</div>
    ${box("Von wann bis wann", kaGrafikVerlauf(z, "kaM2" + teil))}`;
}
// ---- KC-CLUB-KONTOAUSZUG-KM (Wunsch Hansi 29.12.2026: „bei allen unter dem Kontoauszug: keine km-Erstattung eingereicht – oder die km-Abrechnung dazu,
// z. B. 6 × gefahren = 6 × hin/zurück = 12 Fahrten à x km × 0,30 = Betrag“). Im Antrag stehen die km hin und zurück; eine Fahrt = die Hälfte.
// Beträge kommen aus dem Antrag und werden nur addiert. Abgelehnte Anträge zählen nicht.
const kaEuro = (n) => `${Number(n || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const kaKm2 = (n) => (Math.round(n * 100) / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 });
function kaFahrten() { // null = nicht lesbar (Fehler oder alter Server)
  if (!Array.isArray(SKA.d.fahrten)) return null;
  const tage = new Set(SKA.veranstaltung ? [...SKA.d.tage, ...SKA.d.ungeprueft].filter((t) => t.veranstaltung === SKA.veranstaltung).map((t) => t.datum) : []);
  const im = SKA.d.fahrten.filter((f) => f.datum >= SKA.von && f.datum <= SKA.bis && (!SKA.veranstaltung || (f.veranstaltung ? f.veranstaltung === SKA.veranstaltung : tage.has(f.datum))));
  const liste = im.filter((f) => f.status !== "abgelehnt"), je = new Map();
  for (const f of liste) { const strecke = kaStrecke(f.strecke), k = [f.km, f.satz, f.wofuer, strecke, f.status].join("|"), g = je.get(k) || { ...f, strecke, n: 0, summe: 0, tage: [] }; g.n++; g.summe += f.betrag; g.tage.push(f.datum); je.set(k, g); }
  return { gruppen: [...je.values()], n: liste.length, km: kaSum(liste, "km"), betrag: kaSum(liste, "betrag"), abgelehnt: im.length - liste.length };
}
// „Hamm Rhynern,Werne, hin und Rück“ → „Hamm Rhynern – Werne“ (hin und zurück steht schon in der Rechnung)
const kaStrecke = (s) => String(s || "").replace(/,?\s*hin\s*(und|\+|&|\/)\s*(zu)?r(ü|ue)ck/gi, "").split(/\s*,\s*/).filter(Boolean).join(" – ");
const kaFahrtTage = (g) => [...new Set(g.tage)].map(kaTagKurz).join(" ");
function kaFahrtenHtml(f, quer = false) { // quer: alles in einer Zeile je Ziel
  const huelle = (x) => `<div style="break-inside:avoid;margin:2mm 0 0">${x}</div>`, titel = '<b style="color:#741521">🚗 km-Erstattung</b>';
  if (!f) return huelle(`<p style="margin:0;font-size:9pt;color:#8a5a00">${titel}: Die Fahrten konnten gerade nicht geladen werden.</p>`);
  if (!f.n) return huelle(`<p style="margin:0;font-size:9pt">${titel}: Keine km-Erstattung eingereicht${f.abgelehnt ? " (abgelehnte Anträge zählen nicht)" : ""}.</p>`);
  const td = (x, extra = "") => `<td style="${KA_TD}${extra}">${x}</td>`, th = (x, w, r) => `<th style="${KA_TH}${w ? `;width:${w}mm` : ""}${r ? ";text-align:right" : ""}">${x}</th>`, rechts = ";text-align:right;white-space:nowrap";
  return huelle(`<table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:9pt;margin:0"><thead><tr>${th(titel)}${th("Rechnung", quer ? 84 : 62)}${th("km", 18, true)}${th("Betrag", 22, true)}${th("Stand", 23)}</tr></thead><tbody>
    ${f.gruppen.map((g) => `<tr style="break-inside:avoid">${td(`${esc(g.wofuer)}<small style="${quer ? "margin-left:1.5mm" : "display:block"};color:#555;font-size:7.5pt">${g.strecke ? esc(g.strecke) + " · " : ""}${kaFahrtTage(g)}</small>`)}
      ${td(`${g.n} × hin und zurück = ${g.n * 2} Fahrten${quer ? " · " : "<br>"}${g.n * 2} × ${kaKm2(g.km / 2)} km × ${kaEuro(g.satz)}`)}${td(kaKm2(g.km * g.n), rechts)}${td(`<b>${kaEuro(g.summe)}</b>`, rechts)}${td(g.status === "erstattet" ? "erstattet" : "eingereicht")}</tr>`).join("")}
    ${f.gruppen.length < 2 ? "" : `<tr>${td("<b>Zusammen</b>")}${td(`<b>${f.n} × hin und zurück = ${f.n * 2} Fahrten</b>`)}${td(`<b>${kaKm2(f.km)}</b>`, rechts)}${td(`<b>${kaEuro(f.betrag)}</b>`, rechts)}${td("")}</tr>`}</tbody></table>`);
}
// Höhe des km-Blocks in mm (A4 quer)
const kaFahrtenHoehe = (f) => (!f?.n ? 7 : (f.gruppen.length > 1 ? 16 : 9) + f.gruppen.reduce((n, g) => n + 3 + 4.15 * Math.ceil((g.wofuer.length + g.strecke.length + 3 + kaFahrtTage(g).length) / 62), 0));
function kaBauen() {
  if (!SKA.d) return null;
  const von = $("kaVon")?.value || SKA.von, bis = $("kaBis")?.value || SKA.bis;
  if (!von || !bis || von > bis) throw new Error("Bitte einen gültigen Zeitraum wählen (Von bis Bis).");
  Object.assign(SKA, { von, bis, veranstaltung: $("kaVeranst") ? $("kaVeranst").value : SKA.veranstaltung, spalten: $("kaSpalten")?.value || SKA.spalten,
    tage: $("kaTage")?.value || SKA.tage, grafik: $("kaGrafik") ? $("kaGrafik").checked : SKA.grafik, ansicht: $("kaAnsicht")?.value || SKA.ansicht });
  if (SKA.ansicht === "einfach") return kaEinfachBauen();
  const z = kaZeilen(), s = kaSummen(z), voll = SKA.spalten === "voll", v1 = SKA.d.vertrag !== "KC_DP_KONTO_V2", d = SKA.d;
  const alt = d.standDp2 && Date.now() - Date.parse(d.standDp2) > 7 * 86400000;
  const stand = d.standDp2 ? `<span${alt ? ' style="color:#b45309"' : ""}>Stand aus dem Dienstplan: ${esc(wann(d.standDp2))}${alt ? " – vielleicht nicht mehr aktuell" : ""}</span>` : '<span style="color:#b45309">Noch kein Stand aus DP2</span>';
  const th = (t, w, rechts) => `<th style="${KA_TH}${w ? `;width:${w}mm` : ""}${rechts ? ";text-align:right" : ""}">${t}</th>`;
  const kopf = `<tr>${th("Tag", 27)}${th("Gewünscht", voll ? 0 : 40)}${th("Eingeteilt")}${th("Gearbeitet")}${th("So erfasst")}${th("Stunden", 19, true)}${th("Mehr / weniger", 30, true)}${voll ? th("Eingeteilt gegen Wunsch", 30, true) + th("Gearbeitet gegen Wunsch", 30, true) : ""}</tr>`;
  const gz = z.filter((r) => r.wunsch.length || r.soll.length || r.ist.length), gteile = [];
  if (SKA.grafik) { const n = Math.max(1, Math.ceil(gz.length / KA_JE_GRAFIK)), je = Math.ceil(gz.length / n) || 1; for (let i = 0; i < n; i++) gteile.push(gz.slice(i * je, (i + 1) * je)); } // gleichmäßig – nie ein Tag allein
  const offen = s.fehlt || s.gemeldet > 0 || s.wartetTage || s.keineAntwort || s.ungeprueft > 0;
  const fahrten = kaFahrten();
  // km-Abrechnung: unter die Tage, wenn sie dort noch passt – sonst unter die Bilder, sonst auf ein eigenes Blatt. Kein Tag rutscht ihretwegen weiter.
  const platz1 = 115 - (offen ? 13 : 0) - (voll && !v1 && s.wunsch ? 6 : 0), fuss = 20, hoch = kaFahrtenHoehe(fahrten);
  const mitKm = kaBlaetter(z, voll, platz1, 7 + hoch + (gteile.length ? 0 : fuss)), ohneKm = kaBlaetter(z, voll, platz1, 7);
  const kmWo = !fahrten?.n || mitKm.length === ohneKm.length && mitKm[mitKm.length - 1].length === ohneKm[ohneKm.length - 1].length ? "tage" : gteile.length === 1 && 73 + (gz.length * 14 + 18) * 0.3 + hoch + fuss <= 180 ? "bilder" : "blatt";
  const blaetter = kmWo === "tage" ? mitKm : ohneKm, kmBlatt = kmWo === "blatt" ? `<section style="${gteile.length ? "break-after:page" : ""}"><p style="font-size:8pt;margin:0"><b>${esc(d.person.name)}</b></p>${kaFahrtenHtml(fahrten, true)}</section>` : "";
  const hatGelb = z.some((r) => r.marker.includes("korrigiert"));
  const html = `<p style="font-size:8pt;margin:0 0 2mm;color:#555">${stand}${v1 ? " · Wunsch und Buchungen folgen, sobald DP2 die Tageszeilen meldet." : ""}</p>
    ${blaetter.map((b, n) => `<section style="${n < blaetter.length - 1 || kmBlatt || gteile.length ? "break-after:page" : ""}">${n ? "" : kaSummenHtml(s, voll, v1, z)}${blaetter.length > 1 ? `<p style="font-size:8pt;margin:0 0 1mm"><b>${esc(d.person.name)}</b> · Blatt ${n + 1} von ${blaetter.length}</p>` : ""}
      <table lang="de" style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:9pt"><thead>${kopf}</thead><tbody>${b.length ? b.map((r) => kaZeileHtml(r, voll, v1)).join("") : `<tr><td colspan="${voll ? 9 : 7}" style="${KA_TD}">Keine Einträge im gewählten Zeitraum.</td></tr>`}</tbody></table>
      ${n === blaetter.length - 1 ? `<p class="dklein" style="margin:2mm 0 0;padding-bottom:1.5mm"><b>Gearbeitet</b> = diese Zeit zählt. <b>So erfasst</b> = woher die Zeit kommt.${hatGelb ? ' <span style="background:#fff8df;border:0.25mm solid #999;padding:0 1mm">Gelb</span> = der Planer hat die Zeit berichtigt.' : ""} <b>Mehr / weniger</b> = verglichen mit dem Dienstplan. 1,5 Std. = 1 Stunde 30 Minuten.</p>${kmWo === "tage" ? kaFahrtenHtml(fahrten, true) : ""}` : ""}</section>`).join("")}${kmBlatt}
    ${gteile.map((g, n) => `<section style="${n < gteile.length - 1 ? "break-after:page" : ""}">${gz.length ? kaGrafikHtml(g, s, v1, n + 1, gteile.length, z) : `<p class="hinweis">Für die Bilder gibt es im gewählten Zeitraum keine Einträge.</p>`}${kmWo === "bilder" ? kaFahrtenHtml(fahrten, true) : ""}</section>`).join("")}`;
  return { titel: `Kontoauszug · ${d.person.name} · ${kaZeitraumText()}`, unter: "Gewünscht, eingeteilt und gearbeitet – Tag für Tag", quer: true, html, fuss: `Kontoauszug · ${kaStdT(s.ist)} gearbeitet` };
}

// ---- 4.71.0 KC-CLUB-KONTOAUSZUG-EINFACH: eine Seite für Mitglieder – gleiche Zahlen wie der erweiterte Auszug (Ist geprüft aus DP2), ohne Vergleiche ----
const kaZahl = (min) => (Math.round(min / 60 * 100) / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 });
function kaEinsaetze(z) { // je Ist-Zeitraum eine Zeile; ⏳ ungeprüft eigene Zeile, nicht in der Summe
  const out = [];
  for (const r of z) {
    for (const x of r.ist) {
      const min = x.min != null && Number.isFinite(Number(x.min)) ? Number(x.min) : Math.max(0, Math.round((kaStdZahl(x.bis) - kaStdZahl(x.von)) * 60)) || 0;
      const was = x.kennz === "sonder" ? kaTitel(x.titel) : r.soll.length === 1 && r.soll[0].bereich ? `Dienst · ${r.soll[0].bereich}` : "Dienst";
      out.push({ datum: r.datum, von: x.von, bis: x.bis, min, was, vorl: false });
    }
    for (const h of r.hinweise.filter((h) => h.code === "ungeprueft")) out.push({ datum: r.datum, von: h.von, bis: h.bis, min: 0, was: h.titel ? kaTitel(h.titel) : "Einsatz", vorl: true });
  }
  return out;
}
function kaEinfachBauen() {
  const d = SKA.d, z = kaZeilen().filter((r) => r.ist.length || r.hinweise.some((h) => h.code === "ungeprueft")), s = kaSummen(z), e = kaEinsaetze(z);
  const tage = [...new Set(e.filter((x) => !x.vorl).map((x) => x.datum))], proTag = tage.map((t) => [t, e.filter((x) => x.datum === t && !x.vorl).reduce((n, x) => n + x.min, 0)]);
  const fahrten = kaFahrten(), km = fahrten?.km || 0; // dieselben Fahrten wie in der km-Abrechnung darunter
  const vorname = String(d.person.name || "").split(" ")[0];
  const kachel = (zahl, text) => `<div style="flex:1;background:#f4ece9;border-radius:3mm;padding:3mm;text-align:center"><b style="display:block;font-size:19pt;color:#741521">${zahl}</b><span style="font-size:9pt">${text}</span></div>`;
  const max = Math.max(60, ...proTag.map(([, m]) => m)), bw = 560 / Math.max(1, proTag.length);
  const saeulen = proTag.map(([t, m], i) => `<rect x="${(i * bw + bw * 0.15).toFixed(1)}" y="${(150 - m / max * 120).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${(m / max * 120).toFixed(1)}" rx="3" fill="#741521"/>`
    + `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${(144 - m / max * 120).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold">${kaZahl(m)}</text><text x="${(i * bw + bw / 2).toFixed(1)}" y="166" text-anchor="middle" font-size="10">${kaTagKurz(t)}</text>`).join("");
  const zeilen = e.map((x) => `<tr${x.vorl ? ' style="color:#7a6f69;font-style:italic"' : ""}><td style="white-space:nowrap">${esc(skDatum(x.datum))}</td><td>${esc(x.was)}</td><td style="white-space:nowrap">${esc(x.von || "–")}–${esc(x.bis || "–")} Uhr</td>`
    + `<td style="text-align:right;white-space:nowrap"><b>${x.vorl ? "⏳ vorläufig" : kaZahl(x.min) + " Std."}</b></td></tr>`).join("");
  const html = `<div style="display:flex;gap:4mm;margin:0 0 5mm">${kachel(kaZahl(s.ist) + " Std.", "insgesamt")}${kachel(tage.length, tage.length === 1 ? "Tag dabei" : "Tage dabei")}${km ? kachel(skKm(km) + " km", "Fahrten eingereicht") : ""}</div>
    ${SKA.grafik && proTag.length ? `<h2 style="font-size:11pt;margin:0 0 1mm;color:#741521">So viele Stunden an welchem Tag</h2><svg viewBox="0 0 560 172" role="img" aria-label="Stunden je Tag" style="display:block;width:100%;height:auto;max-height:${fahrten?.gruppen.length > 1 ? 36 : 60}mm">${saeulen}</svg>` : ""}
    <h2 style="font-size:11pt;margin:4mm 0 1mm;color:#741521">Deine Einsätze</h2>
    <table style="width:100%;border-collapse:collapse"><tbody>${zeilen || '<tr><td colspan="4">Keine Einsätze im gewählten Zeitraum.</td></tr>'}
      <tr><td colspan="3" style="border-top:0.5mm solid #741521"><b>Zusammen</b></td><td style="text-align:right;border-top:0.5mm solid #741521"><b>${kaZahl(s.ist)} Std.</b></td></tr></tbody></table>
    ${s.ungeprueft ? `<p class="dklein">⏳ vorläufig = noch nicht geprüft, zählt noch nicht in die Summe.</p>` : ""}
    ${kaFahrtenHtml(fahrten)}
    <p style="margin-top:6mm;padding:3mm 4mm;background:#f6f3f1;border-radius:3mm">Danke, ${esc(vorname)}, für deinen Einsatz! Wenn etwas nicht stimmt, sag einfach Bescheid.</p>`;
  return { titel: `Deine Stunden · ${d.person.name} · ${kaZeitraumText()}`, unter: "Kontoauszug einfach", html, fuss: `Kontoauszug einfach · ${kaZahl(s.ist)} Std.` };
}

// ---------- 3.54.0 KC-CLUB-HEIMARBEIT (Wunsch Hansi 28.11.2026: „Andrea arbeitet zu Hause … Stunden täglich über die App, angebunden an Mein Stundenkonto“) ----------
// Nur wer in einem laufenden Heimarbeit-Einsatz vorgesehen ist, sieht den Knopf (Server liefert d.heimarbeit). Gespeichert als Sonderstunden („gemeldet“),
// der Planer bestätigt in DP2 – bis dahin ⏳ vorläufig, selbst änderbar oder zurückziehbar.
const HM_WAS = ["Mischung gemacht"]; // 3.55.0 (Hansi 28.11.: „beim Was gemacht muss Mischung gemacht hin“) – antippen füllt das Feld
const HMS = { e: null, rid: null, datum: null, von: 9, bis: 12, pause: 0, text: "" };
const hmUhr = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
const hmStdText = () => (Math.max(0, HMS.bis - HMS.von - HMS.pause / 60)).toLocaleString("de-DE", { maximumFractionDigits: 2 });
function hmKarteHtml(d) {
  if (!d?.heimarbeit?.length || d.person?.id !== ICH?.person_id) return "";
  const heute = heuteIso();
  return d.heimarbeit.map((e) => {
    const eigene = (d.zeilen || []).filter((z) => z.einsatz === e.id || (z.anlass === e.titel && z.art === "sonder")), heuteZ = eigene.filter((z) => z.datum === heute);
    const imZeitraum = heute >= e.von && heute <= e.bis;
    return `<div class="karte" style="margin:8px 0;border:2px solid var(--gruen,#2e7d4f)"><b>🏠 ${esc(e.titel)}</b>
      <div class="hinweis" style="margin:2px 0 6px">${esc(skDatum(e.von))} – ${esc(skDatum(e.bis))}${heuteZ.length ? ` · heute eingetragen: ${heuteZ.map((z) => `${esc(z.von)}–${esc(z.bis)}`).join(", ")}` : imZeitraum ? " · heute noch nichts eingetragen" : ""}</div>
      <button type="button" class="knopf haupt" onclick="hmOeffnen(${jsArg(e.id)})">➕ Stunden eintragen</button></div>`;
  }).join("");
}
function hmOeffnen(einsatz, rid) {
  const e = (SKS.d?.heimarbeit || []).find((x) => x.id === einsatz); if (!e) return melde("Diese Heimarbeit ist gerade nicht eingerichtet.", true);
  const z = rid ? (SKS.d.zeilen || []).find((x) => x.rid === rid) : null, zahl = (t) => { const [h, m] = String(t || "0:0").split(":").map(Number); return h + (m || 0) / 60; };
  const heute = heuteIso();
  Object.assign(HMS, { e, rid: rid || null, datum: z ? z.datum : heute > e.bis ? e.bis : heute, von: z ? zahl(z.von) : 9, bis: z ? zahl(z.bis) : 12, pause: z ? z.pause || 0 : 0, text: z ? z.text || "" : "" });
  blattAuf("hmBlatt", '<div id="hmInhalt"></div>'); hmZeichnen();
}
// 3.57.0 (Hansi 28.11.: „Datumsauswahl muss möglich sein, mit Pfeil zum nächsten Tag; ‚Mischung gemacht‘ besser erkennbar; einfach, übersichtlich,
// bedienerfreundlich, gut erkennbar, ausgerichtet und logisch ausgegraut“): Tag mit ◀ Kalender ▶ (jeder Tag im Einsatzzeitraum bis heute),
// Von/Bis nebeneinander, Pause als Knöpfe, „Was gemacht?“ als große Auswahl-Knöpfe + eigener Text, Eintragen erst aktiv, wenn alles passt.
const hmTagPlus = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const hmGrenzen = () => { const h = heuteIso(); return { min: HMS.e.von, max: HMS.e.bis < h ? HMS.e.bis : h }; };
function hmTagName(iso) { const h = heuteIso(); return iso === h ? "heute" : iso === hmTagPlus(h, -1) ? "gestern" : iso === hmTagPlus(h, -2) ? "vorgestern" : ""; }
function hmFehler() { const g = hmGrenzen();
  if (!HMS.datum || HMS.datum < g.min || HMS.datum > g.max) return "Bitte einen Tag im Zeitraum wählen.";
  if (!(HMS.bis > HMS.von)) return "„Bis“ muss nach „Von“ liegen.";
  if (HMS.pause / 60 >= HMS.bis - HMS.von) return "Die Pause ist länger als die Zeit.";
  return ""; }
function hmZeichnen() {
  const el = $("hmInhalt"); if (!el || !HMS.e) return;
  const g = hmGrenzen(), vorAus = !HMS.datum || HMS.datum <= g.min, nachAus = !HMS.datum || HMS.datum >= g.max, fehler = hmFehler();
  const schon = (SKS.d?.zeilen || []).filter((z) => z.datum === HMS.datum && (z.einsatz === HMS.e.id || z.anlass === HMS.e.titel) && z.rid !== HMS.rid);
  const pfeil = (n, aus, t) => `<button type="button" class="knopf" style="min-width:52px;font-size:1.4rem;padding:6px 0${aus ? ";opacity:.35" : ""}" ${aus ? "disabled" : ""} aria-label="${t}" onclick="HMS.datum=hmTagPlus(HMS.datum,${n});hmZeichnen()">${n < 0 ? "◀" : "▶"}</button>`;
  const zeit = (feld, t) => `<label style="flex:1;min-width:0;text-align:center"><div class="hinweis" style="margin:0 0 2px;font-weight:700">${t}</div>
    <input type="time" step="900" value="${hmUhr(HMS[feld] >= 24 ? 0 : HMS[feld])}" onchange="hmZeitSetzen('${feld}', this.value)" aria-label="${t}"
      style="width:100%;min-width:0;box-sizing:border-box;font-size:1.35rem;font-weight:800;text-align:center;padding:8px 2px;border-radius:14px;border:2px solid var(--linie);background:var(--karte);color:var(--text)"></label>`;
  const chip = (an, txt, js) => `<button type="button" class="knopf${an ? " haupt" : ""}" style="flex:1;min-width:0;padding:8px 2px;font-size:.95rem;white-space:nowrap" onclick="${js}">${txt}</button>`;
  const abschnitt = (t, inhalt) => `<div style="margin:0 0 12px"><div style="font-weight:700;margin:0 0 4px">${t}</div>${inhalt}</div>`;
  el.innerHTML = `<h3 style="margin:0 0 2px">🏠 ${HMS.rid ? "Eintrag ändern" : "Stunden eintragen"}</h3><p class="hinweis" style="margin:0 0 12px">${esc(HMS.e.titel)}</p>
    ${abschnitt("📅 Tag", `<div style="display:flex;gap:6px;align-items:center">${pfeil(-1, vorAus, "Tag zurück")}
      <input type="date" value="${HMS.datum || ""}" min="${g.min}" max="${g.max}" onchange="HMS.datum=this.value;hmZeichnen()" aria-label="Tag"
        style="flex:1;min-width:0;font-size:1.15rem;font-weight:700;text-align:center;padding:8px 4px;border-radius:14px;border:2px solid var(--linie);background:var(--karte);color:var(--text)">
      ${pfeil(1, nachAus, "Tag vor")}</div>
      <div class="hinweis" style="text-align:center;margin:4px 0 0">${HMS.datum ? esc(skDatum(HMS.datum)) + (hmTagName(HMS.datum) ? " · " + hmTagName(HMS.datum) : "") : ""}${schon.length ? ` · <b>schon eingetragen: ${schon.map((z) => `${esc(z.von)}–${esc(z.bis)}`).join(", ")}</b>` : ""}</div>`)}
    ${abschnitt("🕘 Zeit", `<div style="display:flex;gap:6px;align-items:flex-end">${zeit("von", "Von")}<div style="font-size:1.4rem;padding-bottom:12px">–</div>${zeit("bis", "Bis")}</div>`)}
    ${abschnitt("☕ Pause", `<div style="display:flex;gap:4px">${[0, 15, 30, 45, 60].map((m) => chip(HMS.pause === m, m ? m + " Min." : "keine", `HMS.pause=${m};hmZeichnen()`)).join("")}</div>`)}
    ${abschnitt("📝 Was gemacht? <small class=\"hinweis\" style=\"font-weight:400\">(freiwillig)</small>", `<div style="display:flex;gap:6px;margin:0 0 6px">${HM_WAS.map((w) => chip(HMS.text === w, (HMS.text === w ? "✓ " : "") + "🥣 " + esc(w), `HMS.text=HMS.text===${jsArg(w)}?'':${jsArg(w)};hmZeichnen()`)).join("")}</div>
      <input id="hmText" maxlength="300" value="${esc(HMS.text)}" placeholder="oder selbst schreiben …" oninput="HMS.text=this.value" style="width:100%;box-sizing:border-box;font-size:1.05rem;padding:10px 12px;border-radius:14px;border:2px solid var(--linie);background:var(--karte);color:var(--text)">`)}
    <div class="karte" style="text-align:center;margin:0 0 10px;padding:8px"><span style="font-size:1.25rem"><b>${fehler ? "–" : hmStdText() + " Std."}</b></span>
      <div class="hinweis" style="margin:2px 0 0">${fehler ? esc(fehler) : `${esc(skDatum(HMS.datum))} · ${hmUhr(HMS.von)}–${hmUhr(HMS.bis)} Uhr${HMS.pause ? ` · ${HMS.pause} Min. Pause` : ""}`}</div></div>
    <div class="knoepfe" style="flex-direction:column;align-items:stretch;gap:8px">
      <button class="knopf haupt" style="font-size:1.1rem;padding:12px${fehler ? ";opacity:.4" : ""}" ${fehler ? "disabled" : ""} onclick="hmSpeichern(this)">✅ ${HMS.rid ? "Änderung speichern" : "Eintragen"}</button>
      ${HMS.rid ? '<button class="knopf" onclick="hmZurueck(this)">🗑️ Eintrag zurückziehen</button>' : ""}<button class="knopf" onclick="fensterZu($('hmBlatt'))">Abbrechen</button></div>
    <p class="hinweis" style="margin:10px 0 0;text-align:center">Deine Stunden werden noch bestätigt – bis dahin stehen sie mit ⏳ in deinem Stundenkonto und du kannst sie noch ändern.</p>`;
}
function hmZeitSetzen(feld, wert) { // „HH:MM“ → Stunden (auf Viertelstunden gerundet); Bis 00:00 = Mitternacht (24 Uhr)
  const [h, m] = String(wert || "").split(":").map(Number); if (!Number.isFinite(h)) return;
  let x = Math.round((h + (m || 0) / 60) * 4) / 4; if (feld === "bis" && x === 0) x = 24;
  HMS[feld] = Math.min(24, Math.max(0, x)); hmZeichnen();
}
async function hmSpeichern(knopf) {
  const f = hmFehler(); if (f) return melde(f, true);
  await einmal(knopf, async () => {
    const daten = { datum: HMS.datum, von: HMS.von, bis: HMS.bis, pause: HMS.pause, text: HMS.text.trim() };
    try { await api(HMS.rid ? "heimarbeit_aendern" : "heimarbeit_melden", HMS.rid ? { id: HMS.rid, ...daten } : { einsatz: HMS.e.id, ...daten }, { warten: true });
      fensterZu($("hmBlatt")); melde(`✅ ${HMS.rid ? "Geändert" : "Eingetragen"}: ${skDatum(HMS.datum)}, ${hmUhr(HMS.von)}–${hmUhr(HMS.bis)} Uhr (${hmStdText()} Std.) – danke!`); skStart(); }
    catch (e) { meldeFehler(e); }
  });
}
async function hmZurueck(knopf) {
  if (!(await frage("Diesen Eintrag zurückziehen?", { ja: "🗑️ Zurückziehen", nein: "Abbrechen" }))) return;
  await einmal(knopf, async () => {
    try { await api("heimarbeit_aendern", { id: HMS.rid, zurueck: true }, { warten: true }); fensterZu($("hmBlatt")); melde("🗑️ Zurückgezogen"); skStart(); }
    catch (e) { meldeFehler(e); }
  });
}
