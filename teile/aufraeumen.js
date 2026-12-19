// 4.90.0 KC-CLUB-AUFRAEUM-KACHEL (KICC-F-118, Wunsch Hansi 19.12.2026 „Kachel Aufräumen: alle Listen, Protokolle, Datenbank-Einträge und Sicherungen auflisten,
// dahinter Ampel, alle oder keine anhaken, leeren – wichtige Sachen dürfen nicht leer gemacht werden … danach immer Auswertung: 30 Einträge gelöscht,
// vorher 30 MB, jetzt 0 MB, gesamte DB 250 MB, jetzt 130 MB“). Admin-Kachel „🧹 Aufräumen“ → ein Blatt.
// Die Liste kommt aus dem Register in der Datenbank (ein Kern für KICC und Club App: public.kc_aufraeumen) – hier steht keine Tabelle fest im Programm.
// Ampel: 🟢 gefahrlos · 🟡 nur einzeln, mit Bestätigungswort und Sicherung (30 Tage) · ⚪ gesperrt. Was nicht im Register steht (Mitglieder, Nachrichten,
// Finanzen, Archiv, Dienstpläne, alles nicht Eingestufte), ist gesperrt und erscheint nur als Zahl. Chat-Inhalte werden nie gelesen (KC-CHATS-PRIVAT).
// Daten nur beim Öffnen und auf Knopfdruck – nichts im Hintergrund. Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const AUFR = { daten: null, laedt: false, auswahl: new Set(), bericht: null };
const AUFR_WORT = "LEEREN";
const AUFR_GRUPPEN = [["messwerte", "Messwerte und Verläufe"], ["protokoll", "Protokolle"], ["sicherheit", "Sicherheit"], ["sicherung", "Sicherungskopien"]];
const AUFR_AMPEL = { gruen: "🟢 gefahrlos", gelb: "🟡 einzeln bestätigen" };
const aufrGr = (b) => (Number(b) === 0 ? "0 KB" : adGr(b)); // geleert zeigt „0 KB“ (adGr rundet sonst auf mindestens 1 KB)
const aufrZahl = (n) => (Number.isFinite(Number(n)) ? Number(n).toLocaleString("de-DE") : "—");
const aufrAllePosten = (d) => [...(d?.posten || []), ...(d?.sicherungen || [])];
// Anhakbar ist nur Grün oder Gelb mit wirklich etwas zum Löschen – Grau und Unbekanntes nie (Regel 11)
const aufrWaehlbar = (p) => (p?.ampel === "gruen" || p?.ampel === "gelb") && Number(p?.loeschbar) > 0;
// „Alle“ hakt nur Grün an – Gelb muss bewusst einzeln gewählt werden
const aufrAlleGruenen = (d) => aufrAllePosten(d).filter((p) => aufrWaehlbar(p) && p.ampel === "gruen").map((p) => p.id);
function aufrSumme(d = AUFR.daten, auswahl = AUFR.auswahl) {
  const g = aufrAllePosten(d).filter((p) => auswahl.has(p.id) && aufrWaehlbar(p));
  return { ids: g.map((p) => p.id), posten: g.length, eintraege: g.reduce((s, p) => s + Number(p.loeschbar || 0), 0), gelb: g.filter((p) => p.ampel === "gelb").length };
}
function aufrPostenText(p) {
  if (!AUFR_AMPEL[p?.ampel]) return "⚪ gesperrt · " + (p?.grund || "nicht eingestuft");
  const t = [AUFR_AMPEL[p.ampel], `${aufrZahl(p.eintraege)} Einträge`, `${p.teil ? "ca. " : ""}${adGr(p.bytes)}`];
  if (p.entfernen) t.push("wird ganz entfernt");
  else { t.push(`behält die letzten ${p.behalten_tage} Tage`); t.push(Number(p.loeschbar) > 0 ? `${aufrZahl(p.loeschbar)} löschbar` : "nichts zu löschen"); }
  return t.join(" · ");
}
// Auswertung nach dem Lauf. Fehlt die Messung danach, steht „noch nicht gemessen“ da – nie ein Schätzwert.
function aufrAuswertung(b) {
  const posten = (b?.posten || []).map((p) => {
    let text;
    if (p.status === "ok") {
      text = `${aufrZahl(p.geloescht)} Einträge gelöscht · vorher ${aufrGr(p.bytes_vorher)} · jetzt ${aufrGr(p.bytes_nachher)}`;
      if (p.weg === "geloescht" && Number(p.bytes_nachher) >= Number(p.bytes_vorher)) text += " (Platz wird von der Datenbank wiederverwendet)";
      if (p.sicherung) text += " · Sicherung 30 Tage";
    } else text = p.grund || (p.status === "nichts" ? "Nichts zu löschen." : "Nicht ausgeführt.");
    return { titel: p.titel || p.id, ok: p.status === "ok", text };
  });
  const gemessen = b?.db_vorher != null && b?.db_nachher != null;
  return { posten, geloescht: Number(b?.geloescht || 0),
    gesamt: `Gesamte Datenbank: vorher ${adGr(b?.db_vorher ?? null)} · jetzt ${gemessen ? adGr(b.db_nachher) : "noch nicht gemessen"}`,
    sicherung: Number(b?.sicherung_bytes) > 0 ? `Davon belegen die Sicherungen der gelben Posten ${adGr(b.sicherung_bytes)} – sie verfallen nach 30 Tagen von selbst.` : "" };
}
// Lage für die Kachel: ohne Daten nie „OK“
function aufrLage(d = AUFR.daten) {
  if (!d) return ["keine", "Listen, Protokolle, Sicherungen · antippen"];
  const n = aufrAllePosten(d).filter(aufrWaehlbar).length;
  return ["keine", n ? `${n} Posten zum Leeren · Datenbank ${adGr(d.db_bytes)}` : `nichts zu leeren · Datenbank ${adGr(d.db_bytes)}`];
}
async function aufrStart(frisch = false) {
  if (!ICH?.admin) return;
  if (!AUFR.daten) blattAuf("aufrBlatt", `<h3 style="margin:0">🧹 Aufräumen</h3><p class="hinweis">⏳ Listen, Protokolle und Sicherungen werden gezählt …</p>`);
  else aufrZeigen();
  if (AUFR.laedt || (AUFR.daten && !frisch)) return;
  AUFR.laedt = true;
  try { AUFR.daten = await api("aufraeumen_lage", {}, { warten: true }); aufrAuswahlPruefen(); aufrZeigen(); }
  catch (e) { if (!AUFR.daten) blattAuf("aufrBlatt", `<h3 style="margin:0">🧹 Aufräumen</h3><p class="hinweis">⚠️ Gerade nicht abrufbar: ${esc(fehlerText(e, "unbekannter Fehler"))}</p><div class="knoepfe"><button class="knopf haupt" onclick="aufrStart(true)">↻ Nochmal</button></div>`); else meldeFehler(e); }
  finally { AUFR.laedt = false; }
}
function aufrAuswahlPruefen() { const ok = new Set(aufrAllePosten(AUFR.daten).filter(aufrWaehlbar).map((p) => p.id)); for (const id of [...AUFR.auswahl]) if (!ok.has(id)) AUFR.auswahl.delete(id); }
function aufrBerichtHtml(b, titel) {
  if (!b?.posten) return "";
  const a = aufrAuswertung(b), wann = b.zeit ? " · " + new Intl.DateTimeFormat("de-DE", { timeZone: TZ, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(b.zeit)) : "";
  return `<div class="ps-schritt" id="aufrBericht"><b>📊 ${esc(titel)}${esc(wann)} · ${esc(aufrZahl(a.geloescht))} Einträge gelöscht</b>
    <ul style="margin:6px 0 0;padding-left:18px">${a.posten.map((p) => `<li style="overflow-wrap:anywhere">${p.ok ? "✅" : "➖"} ${esc(p.titel)}: ${esc(p.text)}</li>`).join("")}</ul>
    <p class="hinweis" style="margin:6px 0 0"><b>${esc(a.gesamt)}</b>${a.sicherung ? "<br>" + esc(a.sicherung) : ""}</p></div>`;
}
function aufrZeigen() {
  const d = AUFR.daten; if (!d) return;
  const alle = aufrAllePosten(d), s = aufrSumme(), g = d.gesperrt || {};
  const zeile = (p) => { const ok = aufrWaehlbar(p), farbe = AUFR_AMPEL[p.ampel] ? p.ampel : "grau";
    return `<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.25)">
      <input type="checkbox" style="width:20px;height:20px;margin:2px 0 0;flex:none" ${ok ? "" : "disabled"} ${ok && AUFR.auswahl.has(p.id) ? "checked" : ""} data-id="${esc(p.id)}" onchange="aufrHaken(this.dataset.id, this.checked)">
      <span style="flex:none;width:12px;height:12px;border-radius:50%;margin-top:6px;background:${AD_FARBE[farbe]}"></span>
      <span style="min-width:0;overflow-wrap:anywhere"><b>${esc(p.titel)}</b><br><small class="hinweis">${esc(aufrPostenText(p))}${p.hinweis ? "<br>" + esc(p.hinweis) : ""}</small>
      ${p.zurueckholbar ? `<br><button class="knopf" style="margin-top:4px" data-t="${esc(p.titel)}" onclick="event.preventDefault(); aufrZurueck(this.dataset.t, this)">↩️ Zurückholen</button>` : ""}</span></label>`; };
  const html = `<h3 style="margin:0">🧹 Aufräumen</h3>
    <p class="hinweis" style="margin:4px 0 0">Datenbank gesamt <b>${esc(adGr(d.db_bytes))}</b> · 🟢 gefahrlos · 🟡 einzeln bestätigen, mit Sicherung · ⚪ gesperrt</p>
    ${AUFR.bericht ? aufrBerichtHtml(AUFR.bericht, "Auswertung") : d.letzter_lauf ? aufrBerichtHtml(d.letzter_lauf, "Letzte Auswertung") : ""}
    <div class="knoepfe">${adKnopf("☑️ Alle Grünen", "aufrAlle()")}${adKnopf("⬜ Keine", "aufrKeine()")}${adKnopf("↻ Neu zählen", "aufrStart(true)")}</div>
    ${AUFR_GRUPPEN.map(([id, name]) => { const l = alle.filter((p) => p.gruppe === id); return l.length ? `<div class="ps-schritt"><b>${esc(name)}</b>${l.map(zeile).join("")}</div>` : ""; }).join("")}
    <details class="ps-schritt"><summary><b>🔒 Gesperrt: ${esc(aufrZahl(g.anzahl))} Tabellen · ${esc(adGr(g.bytes ?? null))}</b></summary>
      <p class="hinweis">Mitglieder, Nachrichten, Finanzen, Archiv, Dienstpläne und alles, was noch nicht eingestuft ist. Das kann hier nicht geleert werden. Die größten:</p>
      ${(g.groesste || []).map((t) => `<div style="overflow-wrap:anywhere">⚪ ${esc(t.name)} · ${esc(adGr(t.bytes))}</div>`).join("")}</details>
    <div class="knoepfe"><button class="knopf haupt" id="aufrLos" ${s.posten ? "" : "disabled"} onclick="aufrLos(this)">🧹 Aufräumen${s.posten ? ` · ${s.posten} Posten · ${esc(aufrZahl(s.eintraege))} Einträge` : ""}</button></div>`;
  const f = $("aufrBlatt"); if (f) f.querySelector(".blatt-innen").innerHTML = html; else blattAuf("aufrBlatt", html);
}
function aufrHaken(id, an) { if (an) AUFR.auswahl.add(id); else AUFR.auswahl.delete(id); aufrAuswahlPruefen(); aufrZeigen(); }
function aufrAlle() { AUFR.auswahl = new Set(aufrAlleGruenen(AUFR.daten)); aufrZeigen(); }
function aufrKeine() { AUFR.auswahl.clear(); aufrZeigen(); }
async function aufrLos(knopf) {
  const s = aufrSumme(); if (!s.posten) return;
  const was = `${s.posten} Posten mit ${aufrZahl(s.eintraege)} Einträgen werden gelöscht.`;
  if (s.gelb) {
    const wort = await eingabe(`Aufräumen mit ${s.gelb} gelben Posten?\n\n${was} Die gelben werden vorher 30 Tage gesichert.\n\nZum Bestätigen ${AUFR_WORT} eintippen:`, "");
    if (wort == null) return;
    if (String(wort).trim().toUpperCase() !== AUFR_WORT) return melde(`Nicht bestätigt – es wurde nichts gelöscht.`, true);
  } else if (!(await frage(`Jetzt aufräumen?\n\n${was} Es sind nur grüne Posten (reine Messwerte und alte Sicherungskopien).`, { ja: "🧹 Ja, löschen", nein: "Abbrechen", gefahr: true }))) return;
  await einmal(knopf, async () => {
    try {
      AUFR.bericht = await api("aufraeumen_ausfuehren", { ids: s.ids, gelb_ok: s.gelb > 0 }, { warten: true });
      AUFR.auswahl.clear();
      melde(`🧹 ${aufrZahl(AUFR.bericht.geloescht)} Einträge gelöscht`);
      try { AUFR.daten = await api("aufraeumen_lage", {}, { warten: true }); } catch { /* Auswertung trotzdem zeigen */ }
      aufrZeigen(); $("aufrBericht")?.scrollIntoView({ block: "start" });
      if (typeof adLaden === "function") adLaden(true);
    } catch (e) { meldeFehler(e); }
  });
}
async function aufrZurueck(tabelle, knopf) {
  if (!(await frage(`Sicherung zurückholen?\n\nDie gelöschten Einträge aus „${tabelle}“ kommen wieder in ihre Liste. Die Sicherung wird danach entfernt.`, { ja: "↩️ Ja, zurückholen", nein: "Abbrechen" }))) return;
  await einmal(knopf, async () => {
    try {
      const r = await api("aufraeumen_zurueckholen", { tabelle }, { warten: true });
      melde(`↩️ ${aufrZahl(r.eintraege)} Einträge zurückgeholt`);
      AUFR.bericht = null; AUFR.daten = await api("aufraeumen_lage", {}, { warten: true }); aufrAuswahlPruefen(); aufrZeigen();
    } catch (e) { meldeFehler(e); }
  });
}
