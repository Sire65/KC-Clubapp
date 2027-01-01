// KC-CLUB-FASSUNGEN (KC-CLUB-ORDNER-EINFACH Etappe 4, Wunsch Hansi 01.01.2027 „Dubletten und unnötige Versionen finden“): Rückfragen vor dem Ablegen
// („Liegt schon in …“, „Ersetzt das die alte Fassung?“), „🧹 Aufräumen“ je Ordner und das Zuordnen früherer Fassungen. Gelöscht wird nie von selbst:
// Haken setzen → bestätigen → Papierkorb (30 Tage). Regeln (arFassungKern, arFassungVorschlaege) stehen in app.js, Rechte prüft der Server.
const arPruefsumme = async (blob) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("");
const afsOrt = (daten, x) => { const o = (daten.ordner || []).find((y) => y.id === x.ordner_id); return o ? `${arName(o)}${x.register ? " › " + x.register : ""}` : ""; };
// Ergebnis: {} = einfach ablegen · { ersetzt } = als neue Fassung · { schon } = liegt schon da, nicht noch einmal · { abbruch } = nichts tun
// dort: Knopf bei gleicher Datei („➡️ Dorthin“ im Archiv, sonst „Reicht so“)
async function arVorAblage({ daten, ordner_id, register, titel, datei, dort = "✔ Reicht so, nicht doppelt" }) {
  const d = daten || await api("archiv_liste", {}, { warten: true }), o = (d.ordner || []).find((y) => y.id === ordner_id); if (!o) return {};
  let gleich = null;
  try {
    const ids = (await api("archiv_gleiche", { sha256: await arPruefsumme(datei) }, { still: true }))?.ids || [];
    const da = ids.map((id) => d.dokumente.find((x) => x.id === id)).filter(Boolean);
    gleich = da.find((x) => x.ordner_id === ordner_id) || da[0] || null;
  } catch (e) { stillFehler(e); } // ohne Prüfung geht das Ablegen wie bisher
  if (gleich) {
    const w = await frage(`📎 Diese Datei liegt schon im Archiv\n\n„${gleich.titel}“${gleich.datum ? ` vom ${arTag(gleich.datum)}` : ""}\nin ${afsOrt(d, gleich)}`, { ja: dort, nein: "Trotzdem ablegen", zu: null, gefahr: false });
    if (w === null) return { abbruch: true };
    if (w) return { schon: gleich };
  }
  if (!arRegNeuErlaubt(o, d)) return {}; // fremder Ordner/Einreichung: Fassungen ordnet, wer den Ordner pflegt
  const alt = arVorigeFassung(d, o, register, titel); if (!alt) return {};
  const w = await frage(`🕘 Ersetzt das die alte Fassung?\n\n„${alt.titel}“${alt.datum ? ` vom ${arTag(alt.datum)}` : ""} liegt schon in ${afsOrt(d, alt)}.\n\nDie alte bleibt unter „Frühere Fassungen“ erhalten.`, { ja: "✔ Ja, neue Fassung", nein: "Nein, eigenes Dokument", zu: null, gefahr: false });
  return w === null ? { abbruch: true } : w ? { ersetzt: alt.id } : {};
}
// ---------- 🧹 Aufräumen ----------
const afsZeile = (x, { haken = false, marke = "" } = {}) => `<div class="fs-zeile">${haken ? `<label class="fs-haken"><input type="checkbox" value="${esc(x.id)}" onchange="afsZahl()" aria-label="${esc(x.titel)} auswählen"></label>` : ""}
  <span class="fs-text"><b>${esc(x.titel)}</b><small>${[arTag(x.datum), x.register, arGroesse(x.groesse)].filter(Boolean).map(esc).join(" · ")}</small>${marke ? `<span class="marke ${marke === "aktuell" ? "gruen" : "gelb"}">${esc(marke)}</span>` : ""}</span>
  <button type="button" class="knopf klein" onclick="arAnlage('${esc(x.id)}', true)" aria-label="${esc(x.titel)} ansehen">👁️</button></div>`;
let AFS = null;
async function arAufraeumen(oid) {
  const o = AR.daten?.ordner.find((y) => y.id === oid); if (!o || !arRegNeuErlaubt(o, AR.daten)) return;
  AFS = { oid, gleiche: [] };
  blattAuf("arAufraeumBlatt", `<h3 style="margin:0 0 4px">🧹 Aufräumen: ${esc(arName(o))}</h3><div id="afsInhalt"><p class="hinweis">⏳ Gleiche Dateien werden gesucht …</p></div>`);
  try { AFS.gleiche = (await api("archiv_gleiche", { ordner_id: oid }, { still: true }))?.gruppen || []; } catch (e) { AFS.gleiche = null; stillFehler(e); }
  afsZeichnen();
}
function afsZeichnen() {
  const box = $("afsInhalt"), o = AR.daten?.ordner.find((y) => y.id === AFS?.oid); if (!box || !o) return;
  const v = arFassungVorschlaege(AR.daten, o), nach = new Map(AR.daten.dokumente.map((x) => [x.id, x])), max = AR.daten.fassungen?.max || 3;
  const drin = new Set(v.reihen.flatMap((r) => r.frueher.map((x) => x.id)));
  const gleiche = (AFS.gleiche || []).map((g) => g.map((id) => nach.get(id)).filter((x) => x && !drin.has(x.id)).sort(arNeuere)).filter((g) => g.length > 1);
  const block = (t, h, inhalt) => `<h4 class="fs-titel">${t}</h4><p class="hinweis" style="margin:0 0 6px">${h}</p>${inhalt}`;
  const falsch = arFalschVorschlaege(AR.daten, o);
  const html = [
    falsch.length ? block("📂 Liegt vielleicht falsch", "Nach dem Titel gehört das eher woanders hin. Sieh hinein, wenn du unsicher bist.", falsch.map((f) => `<div class="fs-gruppe">${afsZeile(f.x)}<p class="hinweis" style="margin:2px 0 6px">➡️ <b>${f.o.id === o.id ? "" : esc(arName(f.o)) + " › "}${esc(f.r)}</b> (${esc(f.grund)})</p>
      <div class="knoepfe" style="margin:0 0 4px"><button type="button" class="knopf klein haupt" onclick='einmal(this, () => afsUmsortieren(${hlJs(f.x.id)}, ${hlJs(f.o.id)}, ${hlJs(f.r)}))'>➡️ Dorthin</button><button type="button" class="knopf klein" onclick='afsPasst(${hlJs(f.x.id)})'>✔ Passt so</button></div></div>`).join("")) : "",
    v.reihen.length ? block("🕘 Frühere Fassungen", `Hier genügen ${max} Fassungen (die aktuelle und ${max - 1} davor). Sieh hinein und hake an, was weg kann.`, v.reihen.map((r) => `<div class="fs-gruppe">${afsZeile(r.x, { marke: "aktuell" })}${r.frueher.map((y, i) => afsZeile(y, { haken: true, marke: i >= max - 1 ? "kann weg" : "" })).join("")}</div>`).join("")) : "",
    v.paare.length ? block("🔗 Gehört das zusammen?", `Gleicher Name im selben Ordner. Sind es Fassungen derselben Sache, steht danach nur noch die neueste im Ordner, die anderen darunter.${o.eigen ? " Zwei gleiche Titel können auch zwei echte Anträge sein – dann lass sie so." : ""}`,
      v.paare.map((g, i) => `<div class="fs-gruppe">${g.map((x, n) => afsZeile(x, { marke: n ? "" : "neueste" })).join("")}<button type="button" class="knopf klein" onclick="einmal(this, () => afsZusammen(${i}))">🔗 Als Fassungen zusammenfassen</button></div>`).join("")) : "",
    gleiche.length ? block("📎 Völlig gleiche Dateien", "Eine davon genügt.", gleiche.map((g) => `<div class="fs-gruppe">${g.map((x, n) => afsZeile(x, { haken: n > 0 })).join("")}</div>`).join("")) : ""].join("");
  box.innerHTML = (html || '<p class="hinweis">✨ Hier ist alles aufgeräumt.</p>') + (AFS.gleiche === null ? '<p class="hinweis">⚠️ Gleiche Dateien ließen sich gerade nicht prüfen.</p>' : "")
    + `<div class="knoepfe bs-fuss">${/type="checkbox"/.test(html) ? '<button type="button" class="knopf haupt" id="afsWeg" disabled onclick="einmal(this, afsPapierkorb)">🗑️ In den Papierkorb</button>' : ""}<button type="button" class="knopf" onclick="$('arAufraeumBlatt')?.remove()">Schließen</button></div>`;
}
const afsGewaehlt = () => [...new Set([...document.querySelectorAll("#afsInhalt input:checked")].map((x) => x.value))];
function afsZahl() { const n = afsGewaehlt().length, k = $("afsWeg"); if (k) { k.disabled = !n; k.textContent = n ? `🗑️ ${n} in den Papierkorb` : "🗑️ In den Papierkorb"; } }
async function afsNeuLaden() { const oid = AFS?.oid; await arLaden(); if ($("arAufraeumBlatt")) { AFS = { oid, gleiche: AFS?.gleiche || [] }; afsZeichnen(); } }
async function afsUmsortieren(id, ordner_id, register) {
  try { const r = await api("archiv_aendern", { id, ordner_id, register }); melde(`➡️ Liegt jetzt in „${register}“${arFassungHinweis(r)}`); } catch (e) { meldeFehler(e); }
  await afsNeuLaden();
}
function afsPasst(id) { lsSetzen(AR_PASST_KEY, JSON.stringify([...arPasstSo().filter((x) => x !== id), id].slice(-300))); afsZeichnen(); if (AR.ordner && aktuelleAnsicht === "archiv") arZeigen(); }
async function afsPapierkorb() {
  const ids = afsGewaehlt(); if (!ids.length) return;
  if (!(await frage(`${ids.length === 1 ? "Dieses Dokument" : `Diese ${ids.length} Dokumente`} in den Papierkorb legen?\n\nDort bleiben sie ${AR.daten.papierkorbTage} Tage und lassen sich zurückholen.`, { ja: "🗑️ In den Papierkorb", nein: "Abbrechen" }))) return;
  let n = 0; try { for (const id of ids) { await api("archiv_loeschen", { id }); n++; } } catch (e) { meldeFehler(e); }
  if (n) melde(`🗑️ ${n} im Papierkorb`);
  await afsNeuLaden();
}
async function afsZusammen(i) {
  const o = AR.daten?.ordner.find((y) => y.id === AFS?.oid), g = o && arFassungVorschlaege(AR.daten, o).paare[i]; if (!g) return;
  try { for (const x of g.slice(1)) await api("archiv_fassung", { id: x.id, von: g[0].id }); melde(`🔗 Zusammengefasst – aktuell ist die Fassung${g[0].datum ? " vom " + arTag(g[0].datum) : ""}`); } catch (e) { meldeFehler(e); }
  await afsNeuLaden();
}
// ---------- Menü am Dokument: „Ist eine frühere Fassung von …“ / „Als eigenes Dokument führen“ ----------
function arFassungWaehlen(id) {
  const { x, o, darf } = arDokInfo(id); if (!darf) return;
  const k = arFassungKern(x.titel, true), liste = AR.daten.dokumente.filter((y) => y.ordner_id === o.id && y.id !== id && !y.aktuell && y.status === "ok")
    .sort((a, b) => (arFassungKern(b.titel, true) === k) - (arFassungKern(a.titel, true) === k) || (b.register === x.register) - (a.register === x.register) || arNeuere(a, b));
  blattAuf("arFassungBlatt", `<h3 style="margin:0 0 4px">🕘 Frühere Fassung von …</h3><p class="hinweis" style="margin:0 0 8px"><b>${esc(x.titel)}</b>${x.datum ? " vom " + esc(arTag(x.datum)) : ""} steht danach unter dem Dokument, das du hier antippst.</p>
    ${liste.map((y) => `<button type="button" class="knopf fs-wahl" onclick="einmal(this, () => arFassungSetzen('${esc(id)}', '${esc(y.id)}'))">${arDateiSym(y.mime)} <b>${esc(y.titel)}</b><small>${[arTag(y.datum), y.register].filter(Boolean).map(esc).join(" · ")}</small></button>`).join("") || '<p class="hinweis">In diesem Ordner liegt sonst nichts.</p>'}
    <div class="knoepfe bs-fuss"><button type="button" class="knopf" onclick="$('arFassungBlatt')?.remove()">Abbrechen</button></div>`);
}
async function arFassungSetzen(id, von) {
  try { await api("archiv_fassung", von ? { id, von } : { id }); $("arFassungBlatt")?.remove(); melde(von ? "🕘 Steht jetzt unter „Frühere Fassungen“" : "↩️ Steht wieder als eigenes Dokument im Ordner"); await arLaden(); } catch (e) { meldeFehler(e); }
}
