// KC-CLUB-MEIN-JAHR (Wunsch Hansi 31.12.2026: „Eine personalisierte Statistik. Hallo Manfred, so war dein Jahr 2026 mit der Köcheclub-App … auf Kopfbogen mit Logo und
// CD“ + „als Vergleich will ich die Blätter der anderen sehen als Statistik. Alle gesamten auf ein Blatt oder mehrere Blätter“). Konzept: KICC docs/club-app-mein-jahr/KONZEPT.md.
// „🎁 Mein Club-Jahr“ (Meins, jedes Mitglied: nur das eigene) und „🎁 Club-Jahr: alle im Vergleich“ (Technik, nur Admin). Zahlen vom Server (mein_jahr): nur Anzahlen und
// Zeiten, nie Inhalte. Druck über das Druck-System (DRUCKARTEN.mein_jahr / mein_jahr_alle, Kopfbogen aus cdKopf/cdFuss). Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const MJ = { d: null, alle: null, sort: "sekunden" };
const MJ_MON = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."];
const MJ_WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MJ_NUR_MANCHE = new Set(["buero", "sicherheit", "programme"]); // sieht nicht jeder → zählt im „von x“ nur, wenn man dort war
const mjZ = (n) => Number(n || 0).toLocaleString("de-DE");
const mjStd = (s) => { s = Number(s) || 0; return s < 3600 ? `${Math.round(s / 60)} Min.` : `${mjZ(s < 36000 ? Math.round(s / 360) / 10 : Math.round(s / 3600))} Std.`; };
const mjProz = (a, b) => (b > 0 ? Math.max(0, Math.min(100, a / b * 100)) : 0);
const mjName = (b) => String(NZ_NAMEN[b] || b).replace(/^[^\p{L}]+/u, "").replace(/ \((Liste|geöffnet)\)$/, "");
// Unterbereiche zählen zum Hauptbereich (wie „Meine Nutzung“): [Bereich, Anzahl] absteigend
function mjBereiche(d) {
  const m = new Map(); for (const [b, n] of Object.entries(d.bereiche || {})) { const o = nzOber(b) || b; if (NZ_NAMEN[o] && n > 0) m.set(o, (m.get(o) || 0) + n); }
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
function mjMenue(d) {
  const war = new Set(mjBereiche(d).map((x) => x[0])), alle = Object.keys(NZ_NAMEN).filter((b) => !nzOber(b) && (!MJ_NUR_MANCHE.has(b) || war.has(b)));
  return { war: war.size, von: alle.length, tipp: ["fotos", "archiv", "spiele", "helfen", "pinnwand", "vorschlaege"].find((b) => !war.has(b)) || "" };
}
// Die vier Hauptzahlen – fehlt etwas ganz (0), entfällt das Feld
function mjHaupt(d) {
  const c = d.club || {}, m = mjMenue(d), toepfe = Math.floor((d.sekunden || 0) / 5400), jede = d.geschrieben ? Math.round(c.nachrichten / d.geschrieben) : 0;
  return [
    d.sekunden >= 60 && { t: "Du warst online", w: mjStd(d.sekunden), von: `von ${mjStd(c.sekunden)} aller Mitglieder`, fn: "zeit", p: mjProz(d.sekunden, c.sekunden), x: toepfe > 1 ? `In der Zeit kochen ${mjZ(toepfe)} Töpfe Grünkohl gar.` : "" },
    d.geschrieben > 0 && { t: "Du hast geschrieben", w: mjZ(d.geschrieben), von: `von ${mjZ(c.nachrichten)} Nachrichten`, p: mjProz(d.geschrieben, c.nachrichten), x: jede > 1 ? `Etwa jede ${mjZ(jede)}. Nachricht im Club kam von dir.` : "" },
    d.bekommen > 0 && { t: "Du hast Nachrichten bekommen", w: mjZ(d.bekommen), von: `von ${mjZ(c.nachrichten - d.geschrieben)} der anderen`, p: mjProz(d.bekommen, c.nachrichten - d.geschrieben), x: "Aus allen Chats, in denen du dabei bist." },
    m.war > 0 && { t: "Du warst unterwegs in", w: mjZ(m.war), von: `von ${mjZ(m.von)} Menüpunkten`, fn: "zeit", p: mjProz(m.war, m.von), x: m.tipp ? `Tipp: Schau doch mal hier vorbei: ${mjName(m.tipp)}.` : "Du kennst dich aus!" },
  ].filter(Boolean);
}
function mjSonst(d) {
  const [ta, tg] = d.termine || [0, 0], [aa, ag] = d.abstimmungen || [0, 0], [n, min] = d.anrufe || [0, 0], l = d.liebste;
  return [d.tage > 0 && [`${mjZ(d.tage)} ${d.tage === 1 ? "Tag" : "Tage"}`, "warst du in der App"], ta > 0 && [`${mjZ(ta)} von ${mjZ(tg)}`, "Clubterminen beantwortet"], aa > 0 && [`${mjZ(aa)} von ${mjZ(ag)}`, "Abstimmungen mitgemacht"],
    d.fotos > 0 && [mjZ(d.fotos), "Nachrichten mit Foto oder Video"], n > 0 && [`${mjZ(n)} ${n === 1 ? "Anruf" : "Anrufe"}`, `zusammen ${mjZ(min)} Minuten`],
    l && [`${MJ_WT[l[0] - 1]}, ${l[1]}–${(l[1] + 1) % 24} Uhr`, "deine liebste App-Zeit", "zeit"],
    d.garten?.[1] > 0 && [`${mjZ(d.garten[0])} von ${mjZ(d.garten[1])} Blumen`, "hast du im virtuellen Clubgarten gepflanzt"]].filter(Boolean); // KC-CLUB-MEIN-JAHR-GARTEN (Hansi 02.01.2027): auch „0 von 11“ zeigen
}
const mjMonate = (d, jahr) => { const ab = jahr === 2026 ? 9 : 1; return Array.from({ length: 13 - ab }, (_, i) => [MJ_MON[ab - 1 + i], Number((d.monate || {})[ab + i] || 0)]); }; // 2026: Start der App Ende September
const mjNoten = (jahr) => (jahr === 2026 ? "¹ Wird je Mitglied erst seit dem 8. November 2026 gezählt. ² Start der Club-App: Ende September 2026. " : "") + "Gezählt werden nur Anzahl und Dauer, nie der Inhalt. Gelöschte Nachrichten fehlen.";
const mjFn = (fn, jahr) => (fn === "zeit" && jahr === 2026 ? "¹" : "");
const mjVorname = (x) => x.vorname || String(x.name || "").split(" ")[0] || "";

// ---------- Druck: ein Blatt je Mitglied, Übersicht aller ----------
function mjBlattHtml(x, jahr) {
  const d = x.daten, mon = mjMonate(d, jahr), maxM = Math.max(1, ...mon.map((m) => m[1])), top = mjBereiche(d).filter(([b]) => b !== "start").slice(0, 5), maxB = Math.max(1, ...top.map((t) => t[1])), sonst = mjSonst(d);
  return `<div class="mj-gruss"><b>Hallo ${esc(mjVorname(x))}!</b><br>So war dein Jahr ${jahr} mit der Köcheclub-App.</div>
    <div class="mj-haupt">${mjHaupt(d).map((k) => `<div class="mj-k"><span>${esc(k.t)}</span><div class="mj-w"><b>${esc(k.w)}</b> ${esc(k.von)}${mjFn(k.fn, jahr)}</div><div class="mj-bal"><i style="width:${k.p.toFixed(1)}%"></i></div><small>${esc(k.x) || "&nbsp;"}</small></div>`).join("") || `<div class="mj-k">Schön, dass du dabei bist. Im neuen Jahr freuen wir uns auf dich in der App!</div>`}</div>
    <div class="mj-zwei">${d.geschrieben ? `<div><h3>Deine Nachrichten je Monat</h3><div class="mj-saeulen">${mon.map(([t, n], i) => `<div><b>${mjZ(n)}</b><i style="height:${(n / maxM * 24).toFixed(1)}mm"></i><span>${t}${jahr === 2026 && !i ? "²" : ""}</span></div>`).join("")}</div></div>` : ""}
      ${top.length ? `<div><h3>Deine Lieblingsplätze (mal geöffnet)${mjFn("zeit", jahr)}</h3>${top.map(([b, n]) => `<div class="mj-reihe"><span>${esc(mjName(b))}</span><div><i style="width:${(n / maxB * 100).toFixed(1)}%"></i></div><b>${mjZ(n)}</b></div>`).join("")}</div>` : ""}</div>
    ${sonst.length ? `<h3>Und sonst noch</h3><div class="mj-sonst">${sonst.map(([w, t, fn]) => `<div><b>${esc(w)}</b><span>${esc(t)}${mjFn(fn, jahr)}</span></div>`).join("")}</div>` : ""}
    <div class="mj-dank">Danke, dass du dabei bist, ${esc(mjVorname(x))}. Auf ein gutes Jahr ${jahr + 1}!<br><b>Dein Köcheclub Werne</b></div><p class="mj-noten">${esc(mjNoten(jahr))}</p>`;
}
const MJ_SPALTEN = [["sekunden", "Online¹", (d) => d.sekunden || 0, mjStd], ["geschrieben", "Geschrieben", (d) => d.geschrieben || 0, mjZ], ["bekommen", "Bekommen", (d) => d.bekommen || 0, mjZ], ["menue", "Menü¹", (d) => mjMenue(d).war, mjZ],
  ["tage", "Tage", (d) => d.tage || 0, mjZ], ["termine", "Termine", (d) => d.termine?.[0] || 0, mjZ], ["abstimmungen", "Abstimm.", (d) => d.abstimmungen?.[0] || 0, mjZ], ["fotos", "Fotos", (d) => d.fotos || 0, mjZ], ["anrufe", "Anrufe", (d) => d.anrufe?.[0] || 0, mjZ], ["garten", "Blumen", (d) => d.garten?.[0] || 0, mjZ]];
const MJ_SUMME = new Set(["sekunden", "geschrieben", "fotos", "garten"]); // andere Spalten lassen sich nicht sinnvoll zusammenzählen (gleiche Nachricht/gleicher Termin mehrfach)
const mjTitel = (t, jahr) => t.replace("¹", jahr === 2026 ? "¹" : "");
function mjSortiert() { const w = MJ_SPALTEN.find((s) => s[0] === MJ.sort)[2]; return [...MJ.alle.alle].sort((a, b) => w(b.daten) - w(a.daten) || String(a.name).localeCompare(String(b.name), "de")); }
function mjUebersichtHtml() {
  const l = mjSortiert(), jahr = MJ.alle.jahr, c = l[0]?.daten.club || {}, sp = MJ_SPALTEN.find((s) => s[0] === MJ.sort), max = MJ_SPALTEN.map(([, , w]) => Math.max(1, ...l.map((x) => w(x.daten))));
  return `<p class="mj-kopfzahlen"><b>${mjZ(l.length)}</b> Mitglieder · <b>${esc(mjStd(c.sekunden))}</b> online${mjFn("zeit", jahr)} · <b>${mjZ(c.nachrichten)}</b> Nachrichten · geordnet nach „${esc(sp[1].replace("¹", ""))}“</p>
    <table class="mj-tab"><thead><tr><th>Mitglied</th>${MJ_SPALTEN.map((s) => `<th>${esc(mjTitel(s[1], jahr))}</th>`).join("")}</tr></thead><tbody>
    ${l.map((x) => `<tr><td>${esc(x.name)}</td>${MJ_SPALTEN.map(([, , w, f], i) => { const n = w(x.daten); return `<td>${n ? esc(f(n)) : "–"}${i < 3 ? `<div class="mj-bal"><i style="width:${(n / max[i] * 100).toFixed(1)}%"></i></div>` : ""}</td>`; }).join("")}</tr>`).join("")}
    <tr class="mj-summe"><td>Zusammen</td>${MJ_SPALTEN.map(([k, , w, f]) => `<td>${MJ_SUMME.has(k) ? esc(f(l.reduce((a, x) => a + w(x.daten), 0))) : ""}</td>`).join("")}</tr></tbody></table>
    <p class="mj-noten">Balken: Vergleich mit dem höchsten Wert der Spalte. Termine und Abstimmungen: Anzahl beantwortet. ${esc(jahr === 2026 ? mjNoten(jahr).replace(/² [^.]*\. /, "Nachrichten seit Ende September 2026. ") : mjNoten(jahr))}</p>`;
}
const mjFuss = () => cdFuss(`Gedruckt am ${esc(wann(new Date().toISOString()))} · Köcheclub-App v${APP_VERSION}`);
const mjSeite = (titel, unter, html, letzte) => `<section class="cd-blatt mj-seite"${letzte ? "" : ` style="break-after:page"`}>${cdKopf(titel, unter, "")}${html}${mjFuss()}</section>`;
const mjVorl = (r) => (r.fertig ? "" : " · vorläufig");
function mjDruck(x, r) {
  DRUCKARTEN.mein_jahr = { ablegen: { register: ["Club-Jahr", "Sonstiges"], stichworte: "Club-Jahr, Jahresrückblick, Statistik" },
    bauen: () => ({ titel: `Dein Club-Jahr ${r.jahr}`, ohneRahmen: true, html: mjSeite(`Dein Club-Jahr ${r.jahr}`, `für ${mjVorname(x)}${mjVorl(r)}`, mjBlattHtml(x, r.jahr), true) }) };
  druckStarten("mein_jahr");
}
function mjDruckAlle() {
  DRUCKARTEN.mein_jahr_alle = { titel: "🖨️ Club-Jahr drucken", ablegen: { register: ["Club-Jahr", "Sonstiges"], stichworte: "Club-Jahr, Vergleich, Statistik" },
    optionen: () => `<b>Was drucken?</b><div class="dwahl">${[["alle", "📊 Übersicht: alle auf einem Blatt"], ["einzeln", "📄 Einzelblätter: je Mitglied ein Blatt"], ["beides", "📚 Beides"]].map(([v, t], i) => `<label><input type="radio" name="mjWas" value="${v}" ${i ? "" : "checked"}> ${t}</label>`).join("")}</div>`,
    bauen: () => {
      const was = document.querySelector('input[name="mjWas"]:checked')?.value || "alle", r = MJ.alle, l = [...r.alle].sort((a, b) => String(a.name).localeCompare(String(b.name), "de")), s = [];
      if (was !== "einzeln") s.push([`Club-Jahr ${r.jahr}`, `alle Mitglieder im Vergleich${mjVorl(r)}`, mjUebersichtHtml()]);
      if (was !== "alle") for (const x of l) s.push([`Dein Club-Jahr ${r.jahr}`, `für ${mjVorname(x)}${mjVorl(r)}`, mjBlattHtml(x, r.jahr)]);
      return { titel: `Club-Jahr ${r.jahr}`, ohneRahmen: true, html: s.map(([t, u, h], i) => mjSeite(t, u, h, i === s.length - 1)).join("") };
    } };
  druckStarten("mein_jahr_alle");
}

// ---------- Am Bildschirm ----------
function mjBlattAuf() { if (!$("mjBlatt")) blattAuf("mjBlatt", `<div id="mjInhalt"><p class="hinweis">Wird geladen …</p></div>`); }
const mjFehler = (e) => { if ($("mjInhalt")) $("mjInhalt").innerHTML = `<div class="karte ta-st-nein">⚠️ ${esc(fehlerText(e, "Nicht geladen"))}</div>`; };
const MJ_ZU = `<button type="button" class="knopf" onclick="fensterZu($('mjBlatt'))">Schließen</button>`;
async function mjStart(jahr) {
  mjBlattAuf();
  try { MJ.d = await api("mein_jahr", jahr ? { jahr } : {}, { warten: true }); } catch (e) { return mjFehler(e); }
  if (!$("mjInhalt")) return;
  if (!MJ.d.daten) { $("mjInhalt").innerHTML = `<h3 style="margin:0">🎁 Mein Club-Jahr</h3><p>Dein Jahresrückblick wird Anfang Januar erstellt. Schau dann noch einmal vorbei.</p><div class="knoepfe">${MJ_ZU}</div>`; return; }
  mjZeichnen(MJ.d, MJ.d, false);
}
function mjZeichnen(x, r, fremd) {
  const d = x.daten, mon = mjMonate(d, r.jahr), maxM = Math.max(1, ...mon.map((m) => m[1])), haupt = mjHaupt(d);
  $("mjInhalt").innerHTML = `${fremd ? `<div class="knoepfe" style="margin:0 0 6px"><button type="button" class="knopf klein" onclick="mjAlleZeichnen()">‹ Alle im Vergleich</button></div>` : ""}
    <div class="mj-schirm vorlese-karte"><div class="mj-kopf"><h3>${fremd ? `Club-Jahr ${r.jahr}: ${esc(x.name)}` : `Dein Club-Jahr ${r.jahr}`}</h3><p>Hallo ${esc(mjVorname(x))}! So war dein Jahr ${r.jahr} mit der Köcheclub-App.</p></div>
    ${r.fertig ? "" : '<p class="hinweis">Vorläufige Zahlen. Festgeschrieben wird am 2. Januar.</p>'}
    ${haupt.map((k) => `<div class="karte mj-feld"><span>${esc(k.t)}</span><div><b>${esc(k.w)}</b> ${esc(k.von)}${mjFn(k.fn, r.jahr)}</div><div class="mj-balken"><i style="width:${k.p.toFixed(1)}%"></i></div>${k.x ? `<small>${esc(k.x)}</small>` : ""}</div>`).join("") || '<div class="karte mj-feld">Schön, dass du dabei bist. Im neuen Jahr freuen wir uns auf dich in der App!</div>'}
    ${d.geschrieben ? `<div class="karte"><b>Nachrichten je Monat</b>${mon.map(([t, n], i) => `<div class="nu-zeile"><span>${t}${r.jahr === 2026 && !i ? "²" : ""}</span><div class="nz-balken"><i style="width:${Math.round(n / maxM * 100)}%"></i></div><b>${mjZ(n)}</b></div>`).join("")}</div>` : ""}
    ${mjSonst(d).length ? `<div class="karte"><b>Und sonst noch</b>${mjSonst(d).map(([w, t, fn]) => `<p style="margin:6px 0 0"><b>${esc(w)}</b> ${esc(t)}${mjFn(fn, r.jahr)}</p>`).join("")}</div>` : ""}
    <div class="mj-neben">${VORLESE_KNOPF}</div></div>
    <p class="hinweis">${esc(mjNoten(r.jahr))}</p>
    ${!fremd && (r.jahre || []).length > 1 ? `<div class="np-filter" role="group" aria-label="Jahr">${r.jahre.map((j) => `<button type="button" class="knopf klein${j === r.jahr ? " haupt" : ""}" onclick="mjStart(${Number(j)})">${Number(j)}</button>`).join("")}</div>` : ""}
    ${fremd ? "" : `<p><b>Sieh dir den Ausdruck auf dem Bildschirm an.</b> Dort siehst du auch Grafiken.</p>`}
    <div class="knoepfe"><button type="button" class="knopf haupt" id="mjDruckKnopf">📄 Auf Kopfbogen: PDF, Drucken, Ablegen</button>${MJ_ZU}</div>`;
  $("mjDruckKnopf").onclick = () => mjDruck(x, r);
}
// nur Admin: alle Mitglieder im Vergleich
async function mjAlle(jahr) {
  mjBlattAuf();
  try { MJ.alle = await api("mein_jahr", { alle: true, ...(jahr ? { jahr } : {}) }, { warten: true }); } catch (e) { return mjFehler(e); }
  mjAlleZeichnen();
}
function mjSortieren(k) { MJ.sort = k; mjAlleZeichnen(); }
function mjPersonZeigen(pid) { const x = MJ.alle?.alle.find((m) => m.person_id === pid); if (x) mjZeichnen(x, MJ.alle, true); }
function mjAlleZeichnen() {
  if (!$("mjInhalt") || !MJ.alle) return;
  const r = MJ.alle, l = mjSortiert(), [, , wert, f] = MJ_SPALTEN.find((s) => s[0] === MJ.sort), max = Math.max(1, ...l.map((x) => wert(x.daten))), c = l[0]?.daten.club || {};
  $("mjInhalt").innerHTML = `<h3 style="margin:0">🎁 Club-Jahr ${r.jahr}: alle im Vergleich</h3>
    ${r.fertig ? "" : '<p class="hinweis">Vorläufige Zahlen. Festgeschrieben wird am 2. Januar, erst dann sehen die Mitglieder ihr Blatt.</p>'}
    <p><b>${mjZ(l.length)}</b> Mitglieder · <b>${esc(mjStd(c.sekunden))}</b> online${mjFn("zeit", r.jahr)} · <b>${mjZ(c.nachrichten)}</b> Nachrichten</p>
    ${(r.jahre || []).length > 1 ? `<div class="np-filter" role="group" aria-label="Jahr">${r.jahre.map((j) => `<button type="button" class="knopf klein${j === r.jahr ? " haupt" : ""}" onclick="mjAlle(${Number(j)})">${Number(j)}</button>`).join("")}</div>` : ""}
    <div class="np-filter" role="group" aria-label="Vergleichen nach">${MJ_SPALTEN.map(([k, t]) => `<button type="button" class="knopf klein${MJ.sort === k ? " haupt" : ""}" onclick="mjSortieren('${k}')">${esc(mjTitel(t, r.jahr))}</button>`).join("")}</div>
    <div class="karte nu-karte"><span class="hinweis">Name antippen für das Blatt dieser Person</span>
    ${l.map((x) => { const n = wert(x.daten); return `<button type="button" class="nu-zeile np-person" onclick="mjPersonZeigen(${jsArg(x.person_id)})"><span>${esc(x.name)}</span><div class="nz-balken"><i style="width:${Math.round(n / max * 100)}%"></i></div><b>${n ? esc(f(n)) : "–"}</b></button>`; }).join("") || '<p class="hinweis">Keine Zahlen für dieses Jahr.</p>'}</div>
    <p class="hinweis">${esc(mjNoten(r.jahr).replace(/² [^.]*\. /, ""))}</p>
    <div class="knoepfe">${l.length ? '<button type="button" class="knopf haupt" onclick="mjDruckAlle()">🖨️ Drucken oder PDF: Übersicht, Einzelblätter</button>' : ""}${MJ_ZU}</div>`;
}
