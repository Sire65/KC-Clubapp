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
const SKA = { d: null, von: null, bis: null, veranstaltung: "", spalten: "voll", tage: "aktiv", grafik: true, ansicht: "erweitert" };
const KA_KENNZ = { sonder: "★ Sondereinsatz", selbst_bestaetigt: "✅ bestätigt (Ist = Soll)", selbst_geaendert: "✏️ selbst geändert", korrigiert_rueckmeldung: "✏️ korrigiert nach Rückmeldung", korrigiert: "geprüft/korrigiert", ist: "Ist" };
const KA_MARKER = { korrigiert: "korrigiert", buchung_fehlt: "Buchung fehlt", meldung_ausstehend: "Meldung ausstehend", meldung_offen: "Meldung offen", nicht_da: "nicht da", rueckmeldung_offen: "Rückmeldung offen", keine_antwort: "keine Antwort" };
const KA_FARBE = { wunsch: "#a8dcb8", soll: "#1f5f99", ist: "#1e8449", fehlt: "#c0392b" }; // wie im DP2-Kontoauszug
const kaStd = (min) => `${(Number(min || 0) / 60).toFixed(2).replace(".", ",")} h`;
const kaStdZahl = (t) => { if (!t) return NaN; const [h, m] = String(t).split(":").map(Number); return h + (m || 0) / 60; };
const kaKurz = (iso) => iso.split("-").reverse().join(".");
function kaHinweisText(h) {
  const zeit = h.von ? `${h.von}–${h.bis}` : "";
  switch (h.code) {
    case "gemeldet": return `${zeit} gemeldet, noch nicht bestätigt${h.titel ? " · " + h.titel : ""}`;
    case "wartet": return `⏳ wartet auf Bestätigung · Soll ${h.soll || "–"} → Ist ${h.ist || "–"} (zählt noch nicht)`;
    case "wartet_nicht_da": return "⏳ wartet auf Bestätigung · „nicht da“";
    case "nicht_da": return "🚫 nicht da";
    case "abgelehnt": return `❌ abgelehnt${h.ist ? " · gemeldet " + h.ist : ""}`;
    case "keine_antwort": return `⏳ keine Antwort (Soll ${h.soll || "–"})`;
    case "ueberlagert": return `ℹ️ Rückmeldung ${h.ist || "„passt“"} – die Buchung zählt`;
    case "korrektur_offen": return `⏳ Korrektur auf ${h.ist || "–"} bestätigt – wird gebucht`;
    case "nicht_gebucht": return "⏳ noch nicht gebucht";
    case "ungeprueft": return `⏳ ${zeit} noch nicht von DP2 geprüft${h.titel ? " · " + h.titel : ""}`;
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
  const [von, bis] = skZeitraum(), daten = [...SKA.d.tage, ...SKA.d.ungeprueft].map((t) => t.datum).sort();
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
  return `<label class="feld" style="margin:2px 0 6px">Ansicht${wahl("kaAnsicht", [["einfach", "Einfach – nur deine Stunden"], ["erweitert", "Erweitert – mit Wunsch, Soll und Buchungen"]], SKA.ansicht)}</label>
    <p class="hinweis" style="margin:0 0 6px">Einfach: eine Seite mit deinen Stunden, Tagen und km. Erweitert: Aufbau wie der Kontoauszug in DP2 – je Tag Wunsch, Soll, geprüftes Ist und ursprüngliche Buchung, mit Abweichungen und Summen.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <label class="feld" style="margin:2px 0">Von<input type="date" id="kaVon" value="${esc(SKA.von)}"></label>
      <label class="feld" style="margin:2px 0">Bis<input type="date" id="kaBis" value="${esc(SKA.bis)}"></label></div>
    ${veranst.length > 1 ? `<label class="feld" style="margin:2px 0">Veranstaltung${wahl("kaVeranst", [["", "Alle"], ...veranst.map((v) => [v, v])], SKA.veranstaltung)}</label>` : ""}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <label class="feld" style="margin:2px 0">Spalten (erweitert)${wahl("kaSpalten", [["voll", "Alle Abweichungen"], ["kompakt", "Kompakt"]], SKA.spalten)}</label>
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
  return [...tage.values()].sort((a, b) => a.datum.localeCompare(b.datum));
}
const kaSum = (z, k) => z.reduce((n, r) => n + Number(r[k] || 0), 0);
function kaSummen(z) { // wie DP2 summary(): nur addieren
  const istTage = z.filter((r) => r.ist.length).length, i = kaSum(z, "i"), hat = (r, c) => r.hinweise.some((h) => h.code === c);
  return { wunsch: kaSum(z, "w"), soll: kaSum(z, "s"), ist: i, buchung: kaSum(z, "b"), sollTage: z.filter((r) => r.soll.length).length, istTage, schnitt: istTage ? i / istTage : 0,
    fehlt: z.filter((r) => r.marker.includes("buchung_fehlt")).length, korrigiert: z.filter((r) => r.marker.includes("korrigiert")).length, sonder: kaSum(z, "sp"),
    gemeldet: kaSum(z, "p"), selbst: kaSum(z, "self"), wartet: kaSum(z, "rp"), wartetTage: z.filter((r) => hat(r, "wartet")).length,
    nichtDa: z.filter((r) => hat(r, "nicht_da")).length, keineAntwort: z.filter((r) => hat(r, "keine_antwort")).length, ungeprueft: kaSum(z, "u") };
}
const KA_TD = "border:0.25mm solid #999;padding:1.4mm 1.2mm;vertical-align:top", KA_TH = KA_TD + ";background:#eee;text-align:left;font-size:7.5pt";
function kaSlots(liste, text) {
  if (!liste.length) return '<span style="color:#999">–</span>';
  return liste.map((x) => `<span style="display:inline-block;margin:0 2mm .6mm 0;white-space:nowrap">${esc(x.von || "–")}–${esc(x.bis || "–")}<small style="display:block;color:#666;font-size:6.8pt">${esc(text(x))}</small></span>`).join("");
}
function kaDelta(min, da) {
  if (!da) return '<span style="color:#999">–</span>';
  const farbe = min > 0 ? "#1b6939" : min < 0 ? "#9a1d2c" : "#555";
  return `<b style="color:${farbe};white-space:nowrap">${min > 0 ? "+" : ""}${kaStd(min)}</b>`;
}
function kaZeileHtml(r, voll, v1) {
  const mk = r.marker.map((m) => KA_MARKER[m]).filter(Boolean)[0] || (r.quelle === "club" && !r.ist.length ? "nicht geprüft" : "");
  const hw = r.hinweise.map((h) => kaHinweisText(h)).filter(Boolean).map((t) => `<span style="display:block;color:#8a5a00;font-style:italic;font-size:7pt">${esc(t)}</span>`).join("");
  const bg = r.marker.includes("korrigiert") ? "background:#fff8df;" : "", rand = r.marker.includes("buchung_fehlt") ? ";border-left:2mm solid #b62b39" : "";
  const nichtV1 = (inhalt) => (v1 ? '<span style="color:#999">– <small>folgt mit DP2-Update</small></span>' : inhalt);
  return `<tr style="${bg}"><td style="${KA_TD};white-space:nowrap${rand}">${esc(skDatum(r.datum))}${mk ? `<small style="display:block;color:#666;font-size:6.8pt">${esc(mk)}</small>` : ""}</td>
    <td style="${KA_TD}">${nichtV1(kaSlots(r.wunsch, (x) => x.art || "Wunsch"))}</td>
    <td style="${KA_TD}">${kaSlots(r.soll, (x) => (x.bereich ? "Soll · " + x.bereich : "Soll"))}</td>
    <td style="${KA_TD}">${r.ist.length || !hw ? kaSlots(r.ist, (x) => (x.kennz === "sonder" ? "★ " + (x.titel || "Sondereinsatz") : KA_KENNZ[x.kennz] || "Ist")) : ""}${hw}</td>
    <td style="${KA_TD}">${nichtV1(kaSlots(r.buchungen, (x) => x.quelle || "Buchung"))}</td>
    ${voll ? `<td style="${KA_TD};text-align:right">${v1 ? "–" : kaDelta(r.s - r.w, r.w > 0 || r.s > 0)}</td>` : ""}
    <td style="${KA_TD};text-align:right">${kaDelta(r.i - r.s, r.s > 0 || r.i > 0)}</td>
    ${voll ? `<td style="${KA_TD};text-align:right">${v1 ? "–" : kaDelta(r.i - r.w, r.w > 0 || r.i > 0)}</td>` : ""}
    <td style="${KA_TD};text-align:right;font-weight:800">${r.i || r.b ? kaStd(r.i || r.b) : r.u ? `<span style="color:#8a5a00;font-weight:400">⏳ ${kaStd(r.u)}</span>` : "–"}</td></tr>`;
}
function kaSummenHtml(s, voll, v1) {
  const feld = (t, w, art = "") => `<div style="padding:1.4mm;border-right:0.25mm solid #bbb;border-bottom:0.25mm solid #bbb;${art === "warn" ? "background:#fff1d6;" : art === "summe" ? "background:#edf4ef;" : ""}"><small style="display:block;font-size:6.8pt;color:#555">${t}</small><b style="display:block;font-size:10.5pt">${w}</b></div>`;
  return `<div style="display:grid;grid-template-columns:repeat(6,1fr);border:0.25mm solid #999;margin-top:3mm;break-inside:avoid">
    ${feld("Einsätze Soll / Ist", `${s.sollTage} / ${s.istTage}`)}${feld("Wunsch", v1 ? "–" : kaStd(s.wunsch))}${feld("Soll", kaStd(s.soll))}${feld("Ist geprüft", kaStd(s.ist))}
    ${feld("Rohbuchungen", v1 ? "–" : kaStd(s.buchung))}${feld("Ø je Ist-Einsatz", kaStd(s.schnitt))}${feld("Buchungen fehlen", s.fehlt, s.fehlt ? "warn" : "")}${feld("Nachbearbeitet", s.korrigiert)}
    ${feld("davon Sondereinsätze", kaStd(s.sonder))}
    ${s.gemeldet > 0 ? feld("Gemeldet, noch nicht bestätigt (nicht in der Summe)", kaStd(s.gemeldet), "warn") : ""}${s.selbst > 0 ? feld("davon selbst bestätigt/geändert", kaStd(s.selbst)) : ""}
    ${s.wartetTage ? feld("⏳ Rückmeldung wartet auf Bestätigung (nicht in der Summe)", kaStd(s.wartet), "warn") : ""}${s.nichtDa ? feld("🚫 nicht da", s.nichtDa) : ""}${s.keineAntwort ? feld("⏳ keine Antwort", s.keineAntwort, "warn") : ""}
    ${s.ungeprueft > 0 ? feld("⏳ noch nicht von DP2 geprüft (nicht in der Summe)", kaStd(s.ungeprueft), "warn") : ""}
    ${voll && !v1 ? feld("Δ Wunsch → Soll", `${s.soll - s.wunsch >= 0 ? "+" : ""}${kaStd(s.soll - s.wunsch)}`) : ""}${voll ? feld("Δ Soll → Ist", `${s.ist - s.soll >= 0 ? "+" : ""}${kaStd(s.ist - s.soll)}`) : ""}
    ${feld("<b>Gesamtstunden Ist</b>", kaStd(s.ist), "summe")}</div>`;
}
// ---- Grafikseite (wie DP2: Säulen je Tag, Gesamt, Tagesverlauf) ----
const kaMuster = (id) => `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="${KA_FARBE.fehlt}"/></pattern></defs>`;
const kaTagKurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
function kaGrafikTage(z, id) {
  const max = Math.max(60, ...z.flatMap((r) => [r.w, r.s, r.i])), step = 640 / Math.max(1, z.length), y = (v) => 180 - (v / max) * 155;
  let svg = kaMuster(id);
  for (let j = 0; j <= 4; j++) { const yy = y((max * j) / 4); svg += `<line x1="0" y1="${yy}" x2="640" y2="${yy}" stroke="#ddd"/>`; }
  z.forEach((r, n) => {
    const x = n * step + step / 2, bw = Math.min(24, step * 0.3), fehlt = r.marker.includes("buchung_fehlt");
    const saeule = (v, xx, f, t) => `<rect x="${xx}" y="${y(v)}" width="${bw}" height="${180 - y(v)}" fill="${f}" stroke="#555" stroke-width=".4"/><text x="${xx + bw / 2}" y="${y(v) - 5}" text-anchor="middle" font-size="9"${t === "fehlt" ? ' fill="#a32620" font-weight="bold"' : ""}>${t}</text>`;
    svg += r.wunsch.length ? saeule(r.w, x - bw - 1, KA_FARBE.wunsch, kaStd(r.w)) : `<path d="M${x - bw - 1} 180h${bw}" stroke="#555" stroke-dasharray="3 2"/>`;
    if (fehlt) svg += saeule(r.s, x + 1, `url(#${id})`, "fehlt"); else if (r.ist.length) svg += saeule(r.i, x + 1, KA_FARBE.ist, kaStd(r.i));
    if (r.soll.length) svg += `<line x1="${x - bw - 4}" x2="${x + bw + 4}" y1="${y(r.s)}" y2="${y(r.s)}" stroke="${KA_FARBE.soll}" stroke-width="2"/>`;
    svg += `<text x="${x}" y="199" text-anchor="middle" font-size="9">${kaTagKurz(r.datum)}</text>`;
  });
  return `<svg viewBox="-3 0 646 205" role="img" aria-label="Wunsch und Ist je Tag, Soll als Strich" style="display:block;width:100%;height:auto;max-height:46mm">${svg}</svg>`;
}
function kaGrafikGesamt(z, s, v1) {
  const max = Math.max(1, s.wunsch, s.soll, s.ist), hatW = !v1 && z.some((r) => r.wunsch.length), hatI = z.some((r) => r.ist.length);
  const balken = [["Wunsch", s.wunsch, KA_FARBE.wunsch, hatW], ["Soll", s.soll, KA_FARBE.soll, z.some((r) => r.soll.length)], ["Ist geprüft", s.ist, KA_FARBE.ist, hatI]];
  return `${balken.map(([t, v, f, da]) => `<svg viewBox="0 0 300 27" role="img" aria-label="${t}: ${da ? kaStd(v) : "keine Angabe"}" style="display:block;width:100%;height:auto"><text x="0" y="17" font-size="11">${t}</text><rect x="83" y="4" width="135" height="19" fill="#eee"/><rect x="83" y="4" width="${da ? (v / max) * 135 : 0}" height="19" fill="${f}"/><text x="297" y="17" text-anchor="end" font-size="10">${da ? kaStd(v) : "–"}</text></svg>`).join("")}
    <p style="font-size:8.5pt;line-height:1.6;margin:2mm 0">${s.fehlt ? `<b>${s.fehlt} Buchung(en) fehlen – Ist unvollständig.</b><br>Ist − Soll: offen<br>` : `Ist − Soll: ${hatI ? kaStd(s.ist - s.soll) : "–"}<br>`}Ist − Wunsch: ${!hatW ? "– (kein Wunsch)" : s.fehlt ? "offen" : hatI ? kaStd(s.ist - s.wunsch) : "–"}<br>Einsätze: <b>${s.istTage} von ${s.sollTage}</b></p>`;
}
function kaGrafikVerlauf(z, id) {
  const slots = (r) => [...r.wunsch, ...r.soll, ...r.ist], zahlen = (k) => z.flatMap((r) => slots(r).map((x) => kaStdZahl(x[k]))).filter(Number.isFinite);
  const anf = Math.min(8, ...zahlen("von")), ende = Math.max(24, ...zahlen("bis")), span = ende - anf, x = (h) => 100 + ((h - anf) / span) * 740, H = z.length * 24 + 28;
  let svg = kaMuster(id);
  for (let h = anf; h <= ende; h += 2) svg += `<line x1="${x(h)}" x2="${x(h)}" y1="0" y2="${z.length * 24}" stroke="#ddd"/><text x="${x(h)}" y="${H - 7}" text-anchor="middle" font-size="10">${h}</text>`;
  z.forEach((r, n) => {
    const yy = n * 24, fehlt = r.marker.includes("buchung_fehlt");
    svg += `<text x="0" y="${yy + 14}" font-size="10">${kaTagKurz(r.datum)}</text>`;
    [[r.wunsch, KA_FARBE.wunsch], [r.soll, KA_FARBE.soll], [fehlt ? r.soll : r.ist, fehlt ? `url(#${id})` : KA_FARBE.ist]].forEach(([liste, f], j) => {
      for (const sl of liste) { const a = kaStdZahl(sl.von), b = kaStdZahl(sl.bis); if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
        svg += `<rect x="${x(a)}" y="${yy + j * 6 + 1}" width="${Math.max(0, ((b - a) / span) * 740)}" height="5" fill="${f}" stroke="#555" stroke-width=".3"/>`; }
    });
    svg += `<text x="900" y="${yy + 14}" text-anchor="end" font-size="10"${fehlt ? ' fill="#a32620" font-weight="bold"' : ""}>${fehlt ? "fehlt" : r.ist.length ? kaStd(r.i) : "–"}</text>`;
  });
  return `<svg viewBox="0 0 905 ${H}" role="img" aria-label="Zeitspuren Wunsch, Soll und Ist von ${anf} bis ${ende} Uhr" style="display:block;width:100%;height:auto;max-height:70mm">${svg}</svg>`;
}
function kaGrafikHtml(z, s, v1, teil, teile) {
  const box = (t, inhalt) => `<div style="border:0.25mm solid #999;padding:2.5mm;break-inside:avoid"><h2 style="font-size:10pt;margin:0 0 2mm">${t}</h2>${inhalt}</div>`;
  const key = (f, t, extra = "") => `<span><i style="display:inline-block;width:16px;height:7px;border:1px solid #444;margin-right:3px;background:${f};${extra}"></i>${t}</span>`;
  return `${teile > 1 ? `<p style="font-size:7.5pt;margin:0 0 1mm">Grafiken – Teil ${teil} von ${teile}</p>` : ""}
    <div style="display:flex;gap:4mm;font-size:7.5pt;margin:0 0 2mm">${key(KA_FARBE.wunsch, "Wunsch")}${key(KA_FARBE.soll, "Soll (Strich)", "height:3px")}${key(KA_FARBE.ist, "Ist geprüft")}${key(`repeating-linear-gradient(45deg,${KA_FARBE.fehlt} 0 2px,#fff 2px 4px)`, "Buchung fehlt")}</div>
    <div style="display:grid;grid-template-columns:2fr 1fr;gap:3mm;margin-bottom:3mm">${box("Stunden je Tag – Wunsch und Ist", kaGrafikTage(z, "kaM1" + teil) + '<p style="font-size:7pt;margin:1mm 0 0">Linke Säule = Wunsch, rechte Säule = Ist geprüft, blauer Strich = Soll</p>')}${box("Gesamt", kaGrafikGesamt(z, s, v1))}</div>
    ${box(`Tagesverlauf`, kaGrafikVerlauf(z, "kaM2" + teil))}`;
}
function kaBauen() {
  if (!SKA.d) return null;
  const von = $("kaVon")?.value || SKA.von, bis = $("kaBis")?.value || SKA.bis;
  if (!von || !bis || von > bis) throw new Error("Bitte einen gültigen Zeitraum wählen (Von bis Bis).");
  Object.assign(SKA, { von, bis, veranstaltung: $("kaVeranst") ? $("kaVeranst").value : SKA.veranstaltung, spalten: $("kaSpalten")?.value || SKA.spalten,
    tage: $("kaTage")?.value || SKA.tage, grafik: $("kaGrafik") ? $("kaGrafik").checked : SKA.grafik, ansicht: $("kaAnsicht")?.value || SKA.ansicht });
  if (SKA.ansicht === "einfach") return kaEinfachBauen();
  const z = kaZeilen(), s = kaSummen(z), voll = SKA.spalten === "voll", v1 = SKA.d.vertrag !== "KC_DP_KONTO_V2", d = SKA.d;
  const alt = d.standDp2 && Date.now() - Date.parse(d.standDp2) > 7 * 86400000;
  const stand = d.standDp2 ? `<span${alt ? ' style="color:#b45309"' : ""}>Stand DP2: ${esc(wann(d.standDp2))}${alt ? " – vielleicht nicht mehr aktuell" : ""}</span>` : '<span style="color:#b45309">Noch kein Stand aus DP2</span>';
  const kopf = `<tr><th style="${KA_TH};width:24mm">Datum</th><th style="${KA_TH}">Wunsch</th><th style="${KA_TH}">Soll</th><th style="${KA_TH}">Ist geprüft</th><th style="${KA_TH}">Ist aus Buchungen</th>${voll ? `<th style="${KA_TH};width:17mm;text-align:right">Δ W→S</th>` : ""}<th style="${KA_TH};width:17mm;text-align:right">Δ S→I</th>${voll ? `<th style="${KA_TH};width:17mm;text-align:right">Δ W→I</th>` : ""}<th style="${KA_TH};width:16mm;text-align:right">Tageszeit</th></tr>`;
  const JE = 12, blaetter = []; for (let i = 0; i < z.length; i += JE) blaetter.push(z.slice(i, i + JE)); if (!blaetter.length) blaetter.push([]);
  const gz = z.filter((r) => r.wunsch.length || r.soll.length || r.ist.length), gteile = []; if (SKA.grafik) for (let i = 0; i < Math.max(1, gz.length); i += 14) gteile.push(gz.slice(i, i + 14));
  const html = `<p style="font-size:8pt;margin:0 0 2mm;color:#555">${stand}${v1 ? " · Wunsch und Buchungen folgen, sobald DP2 die Tageszeilen meldet." : ""}</p>
    ${blaetter.map((b, n) => `<section style="${n < blaetter.length - 1 || gteile.length ? "break-after:page" : ""}">${blaetter.length > 1 ? `<p style="font-size:8pt;margin:0 0 1mm"><b>${esc(d.person.name)}</b> · Blatt ${n + 1} von ${blaetter.length}</p>` : ""}
      <table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:8pt"><thead>${kopf}</thead><tbody>${b.length ? b.map((r) => kaZeileHtml(r, voll, v1)).join("") : `<tr><td colspan="${voll ? 9 : 7}" style="${KA_TD}">Keine Einträge im gewählten Zeitraum.</td></tr>`}</tbody></table>
      ${n === blaetter.length - 1 ? kaSummenHtml(s, voll, v1) + `<p class="dklein" style="margin-top:2mm">Zahlen aus dem DP2-Kontoauszug. ⏳-Werte zählen nicht in die Summe. Stunden dezimal (1,50 h = 1 Std. 30 Min.). Persönliches Dokument.</p>` : ""}</section>`).join("")}
    ${gteile.map((g, n) => `<section style="${n < gteile.length - 1 ? "break-after:page" : ""}">${gz.length ? kaGrafikHtml(g, s, v1, n + 1, gteile.length) : `<p class="hinweis">Für die Grafiken gibt es im gewählten Zeitraum keine Einträge.</p>`}</section>`).join("")}`;
  return { titel: `Kontoauszug · ${d.person.name} · ${kaZeitraumText()}`, unter: "Wunsch · Soll · Ist geprüft · Ist aus Buchungen – wie im DP2-Kontoauszug", quer: true, html, fuss: `Kontoauszug · ${kaStd(s.ist)} Ist geprüft` };
}

// ---- 4.71.0 KC-CLUB-KONTOAUSZUG-EINFACH: eine Seite für Mitglieder – gleiche Zahlen wie der erweiterte Auszug (Ist geprüft aus DP2), ohne Vergleiche ----
const kaZahl = (min) => (Math.round(min / 60 * 100) / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 });
function kaEinsaetze(z) { // je Ist-Zeitraum eine Zeile; ⏳ ungeprüft eigene Zeile, nicht in der Summe
  const out = [];
  for (const r of z) {
    for (const x of r.ist) {
      const min = x.min != null && Number.isFinite(Number(x.min)) ? Number(x.min) : Math.max(0, Math.round((kaStdZahl(x.bis) - kaStdZahl(x.von)) * 60)) || 0;
      const was = x.kennz === "sonder" ? x.titel || "Sondereinsatz" : r.soll.length === 1 && r.soll[0].bereich ? `Dienst · ${r.soll[0].bereich}` : "Dienst";
      out.push({ datum: r.datum, von: x.von, bis: x.bis, min, was, vorl: false });
    }
    for (const h of r.hinweise.filter((h) => h.code === "ungeprueft")) out.push({ datum: r.datum, von: h.von, bis: h.bis, min: 0, was: h.titel || "Einsatz", vorl: true });
  }
  return out;
}
function kaEinfachBauen() {
  const d = SKA.d, z = kaZeilen().filter((r) => r.ist.length || r.hinweise.some((h) => h.code === "ungeprueft")), s = kaSummen(z), e = kaEinsaetze(z);
  const tage = [...new Set(e.filter((x) => !x.vorl).map((x) => x.datum))], proTag = tage.map((t) => [t, e.filter((x) => x.datum === t && !x.vorl).reduce((n, x) => n + x.min, 0)]);
  const km = ((SKS.d && SKS.d.person && SKS.d.person.id === d.person.id ? SKS.d.zeilen : []) || [])
    .filter((x) => x.datum >= SKA.von && x.datum <= SKA.bis && (!SKA.veranstaltung || x.veranstaltung === SKA.veranstaltung)).reduce((n, x) => n + (Number(x.km) || 0), 0);
  const vorname = String(d.person.name || "").split(" ")[0];
  const kachel = (zahl, text) => `<div style="flex:1;background:#f4ece9;border-radius:3mm;padding:3mm;text-align:center"><b style="display:block;font-size:19pt;color:#741521">${zahl}</b><span style="font-size:9pt">${text}</span></div>`;
  const max = Math.max(60, ...proTag.map(([, m]) => m)), bw = 560 / Math.max(1, proTag.length);
  const saeulen = proTag.map(([t, m], i) => `<rect x="${(i * bw + bw * 0.15).toFixed(1)}" y="${(150 - m / max * 120).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${(m / max * 120).toFixed(1)}" rx="3" fill="#741521"/>`
    + `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${(144 - m / max * 120).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold">${kaZahl(m)}</text><text x="${(i * bw + bw / 2).toFixed(1)}" y="166" text-anchor="middle" font-size="10">${kaTagKurz(t)}</text>`).join("");
  const zeilen = e.map((x) => `<tr${x.vorl ? ' style="color:#7a6f69;font-style:italic"' : ""}><td style="white-space:nowrap">${esc(skDatum(x.datum))}</td><td>${esc(x.was)}</td><td style="white-space:nowrap">${esc(x.von || "–")}–${esc(x.bis || "–")} Uhr</td>`
    + `<td style="text-align:right;white-space:nowrap"><b>${x.vorl ? "⏳ vorläufig" : kaZahl(x.min) + " Std."}</b></td></tr>`).join("");
  const html = `<div style="display:flex;gap:4mm;margin:0 0 5mm">${kachel(kaZahl(s.ist) + " Std.", "insgesamt")}${kachel(tage.length, tage.length === 1 ? "Tag dabei" : "Tage dabei")}${km ? kachel(skKm(km) + " km", "Fahrten eingereicht") : ""}</div>
    ${SKA.grafik && proTag.length ? `<h2 style="font-size:11pt;margin:0 0 1mm;color:#741521">So viele Stunden an welchem Tag</h2><svg viewBox="0 0 560 172" role="img" aria-label="Stunden je Tag" style="display:block;width:100%;height:auto;max-height:60mm">${saeulen}</svg>` : ""}
    <h2 style="font-size:11pt;margin:4mm 0 1mm;color:#741521">Deine Einsätze</h2>
    <table style="width:100%;border-collapse:collapse"><tbody>${zeilen || '<tr><td colspan="4">Keine Einsätze im gewählten Zeitraum.</td></tr>'}
      <tr><td colspan="3" style="border-top:0.5mm solid #741521"><b>Zusammen</b></td><td style="text-align:right;border-top:0.5mm solid #741521"><b>${kaZahl(s.ist)} Std.</b></td></tr></tbody></table>
    ${s.ungeprueft ? `<p class="dklein">⏳ vorläufig = noch nicht geprüft, zählt noch nicht in die Summe.</p>` : ""}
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
