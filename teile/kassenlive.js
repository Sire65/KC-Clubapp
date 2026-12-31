// ---------- 4.8.0 KC-CLUB-KASSEN-LIVE (Wunsch Hansi 04.12.2026 „Buchungen der Kassen live in der Club-App – nur Clubleitung, Admin, Kassenwart, aber einzeln
// freigebbar, im Register Admin. Am wichtigsten: Überwachung, ob alles läuft – an den Buchungen Fehler sehen und eingreifen“). Register Admin → 🧾 Kassen live.
// Quelle: Server „kassen_live“ (Stand-Brücke des Mini-PCs, dieselben Ereignisse wie der Live-Monitor im PC-Manager – nur lesen). Erster Abruf: Tagessummen
// je Kasse + die letzten Ereignisse; danach nur, was neu dazukam (alle 20 s, solange das Fenster offen und die App sichtbar ist). Veraltete Daten sind
// sichtbar markiert, unbekannt ist nie grün (Regel 11). Der Admin schaltet unten einzelne Personen aus Clubleitung/Kassenwart frei.
const KL = { daten: null, liste: [], summe: {}, letzte: 0, tag: "", fehler: "", geholt: 0, uhr: 0, rechte: null, laedt: false,
  zeitraum: "heute", zr: null, kasse: "", tagWahl: false, // 4.13.0 KC-CLUB-KASSEN-FILTER: gewählter Zeitraum (an den Server), Kasse (nur in der App)
  arten: new Set(), auffArt: "", bediener: "", zahlweg: "", // 4.19.0 KC-CLUB-KASSEN-ARTFILTER (s. u.)
  abschl: undefined, abschlGeholt: 0, bargeld: undefined, wechselgeld: undefined }; // 4.36.0 KC-CLUB-KASSEN-WECHSELGELD: bestätigtes Wechselgeld je Tag und Kasse (undefined = älterer Server, null = unbekannt) // 4.30.0 KC-CLUB-KASSEN-BARGELD: Entnahmen/Trinkgeld je Tag und Kasse (undefined = älterer Server, null = unbekannt) // 4.29.0 KC-CLUB-KASSEN-ABSCHLUSS: fertige Tagesabschlüsse vom Server (undefined = älterer Server, null = unbekannt)
// 4.19.0 KC-CLUB-KASSEN-ARTFILTER: Art-Chips (leer = alle), Auffällig-Unterart, Bediener, Zahlweg (nur in der App)
const KL_TAKT_MS = 20000, KL_MAX = 600, KL_ABSCHLUSS_TAKT_MS = 60000; // 4.29.0: Abschlüsse höchstens jede Minute
const KL_ART = { sale: "Verkauf", staff: "Kommen/Gehen", sold_out_changed: "Ausverkauft", connection_lost: "Verbindung verloren", connection_regained: "Verbindung wieder da",
  kasse_start: "Kasse gestartet", abschluss_status: "Abschluss", screen_off: "Bildschirm aus", screen_on: "Bildschirm wieder an",
  // 4.43.0 KC-CLUB-KASSEN-WECHSELGELD-WEG: Weg des Wechselgelds (Mini-PC schickt → Fenster an der Kasse → ggf. „Später“ → bestätigt)
  wechselgeld_geschickt: "Wechselgeld geschickt", wechselgeld_angezeigt: "Wechselgeld-Fenster erschienen", wechselgeld_spaeter: "Wechselgeld auf „Später“",
  wechselgeld_bestaetigt: "Wechselgeld bestätigt",
  // 4.45.0 KC-KASSE-NACHRICHT: Nachricht vom Kassenwart an eine Kasse (PC-Manager → Kasse, mit „✓ Gelesen“)
  nachricht_gesendet: "Nachricht gesendet", nachricht_angezeigt: "Nachricht angezeigt", nachricht_bestaetigt: "Nachricht gelesen" };
// Zahlwege so, wie die Kasse sie meldet (4.9.0: vorher stand dort roh „cash-button-direct“)
const KL_ZAHLART = { bar: "bar", card: "Karte", account: "Konto", personal: "Personal", "cash-button-direct": "bar", "cash-button-change": "bar mit Rückgeld",
  "cash-button-payout": "bar ausgezahlt", "card-head": "Karte", "account-charge": "auf Konto", "internal-personal": "Personal", "internal-helfer": "Helfer",
  "complaint-refund": "Reklamation", "pfand-trinkgeld": "Pfand als Trinkgeld", "pfand-spende": "Pfand gespendet", "pfand-behalten": "Pfand behalten", "pfand-rab": "Pfand verrechnet" };
const klMin = (iso) => (iso ? (Date.now() - Date.parse(iso)) / 60000 : Infinity);
const klUhr = (iso) => (iso ? new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "–");
const klEuro = (x) => (typeof x === "number" ? x.toLocaleString("de-DE", { style: "currency", currency: "EUR" }) : "");
const KL_TAG_FMT = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const klTag = (iso) => (iso && !Number.isNaN(Date.parse(iso)) ? KL_TAG_FMT.format(new Date(iso)) : ""); // Tag nach deutscher Zeit (wie der Server)
// 4.9.0 (Fund Hansi: zweimal „Kasse 1“): nur die echten Kassen „KASSE-01“ … heißen „Kasse 1“ …; jedes andere Gerät behält seinen Namen in Anführungszeichen
const klKasseName = (k) => { const m = /^KASSE-0*(\d+)$/i.exec(String(k || "")); return m ? `Kasse ${Number(m[1])}` : k ? `Gerät „${k}“` : "Gerät ?"; };
// gleiche Regel wie der Server (klZaehlen in kc-club): Umsatz ohne Pfand, Verkäufe, Storno/Reklamation, Pfandrückgaben, letzte Buchung, Verbindungsabbrüche
function klZaehlen(summe, e) {
  const k = e.kasse || "?";
  if (!summe[k]) summe[k] = { umsatz: 0, verkaeufe: 0, storno: 0, pfand: 0, pfandSumme: 0, helfer: 0, helferSumme: 0, personal: 0, personalSumme: 0, weg: 0, wegZuletzt: null, letzte: null };
  const s = summe[k];
  if (e.art === "sale") {
    if (e.sorte === "pfand") { s.pfand++; s.pfandSumme = Math.round((s.pfandSumme + (e.betrag ?? 0)) * 100) / 100; }
    else { s.umsatz = Math.round((s.umsatz + (e.betrag ?? 0)) * 100) / 100; if (e.sorte === "storno" || e.sorte === "reklamation") s.storno++; else s.verkaeufe++; }
    // 4.19.0 KC-CLUB-KASSEN-ARTFILTER: Helfer und Personal zusätzlich mit eigener Summe (bleiben in Umsatz und Verkäufen wie bisher)
    if (e.sorte === "verkauf" && (e.typ === "helfer" || e.typ === "personal")) { const w = e.typ; s[w] = (s[w] || 0) + 1; s[w + "Summe"] = Math.round(((s[w + "Summe"] || 0) + (e.betrag ?? 0)) * 100) / 100; }
    if (e.zeit && (!s.letzte || String(e.zeit) > String(s.letzte))) s.letzte = e.zeit;
  } else if (e.art === "connection_lost") { s.weg++; if (e.zeit && (!s.wegZuletzt || String(e.zeit) > String(s.wegZuletzt))) s.wegZuletzt = e.zeit; }
  return summe;
}
// Auffällig = sollte man sich ansehen (Storno/Auszahlung, Verbindung weg, Abschluss fehlt, Fehlermeldung, unbekannte Art)
const klStorno = (e) => e.sorte === "storno" || e.sorte === "reklamation" || (!e.sorte && !!e.storno);
const klAuffaellig = (e) => !!e.meldung || klStorno(e) || e.art === "connection_lost" || (e.art === "abschluss_status" && e.status === "noch_nicht_gemacht") || !KL_ART[e.art];
// ---------- 4.19.0 KC-CLUB-KASSEN-ARTFILTER (Wunsch Hansi 06.12.2026 „weitere Filter … Helfer, Personal, Pseudonym, Pfand usw.“ – Helfer und Personal mit
// eigener Summe, Auffällig mit Unterarten). Konzept: KICC docs/KONZEPT-BUCHUNGSFILTER.md. Die Art einer Meldung wird nur hier bestimmt (klArtGruppe);
// Liste, Chips und gefilterte Summe nutzen dieselbe Funktion. Unbekanntes zählt nie als Verkauf (Regel 11). Gefiltert wird nur in der App – keine Extra-Abfrage.
const KL_GRUPPEN = [["verkauf", "🧾 Verkauf"], ["pfand", "♻️ Pfand"], ["helfer", "🤝 Helfer"], ["personal", "🧑‍🍳 Personal"], ["storno", "↩️ Storno"],
  ["abschluss", "📒 Abschluss"], ["wechselgeld", "💰 Wechselgeld"], ["nachricht", "💬 Nachricht"], ["staff", "🕒 Kommen/Gehen"], ["technik", "📡 Technik"], ["unbekannt", "❓ Unbekannt"]];
const KL_TECHNIK = new Set(["connection_lost", "connection_regained", "screen_off", "screen_on", "kasse_start", "abschluss_status", "sold_out_changed"]);
function klArtGruppe(e) {
  if (e?.art === "sale") {
    if (e.sorte === "pfand") return "pfand";
    if (klStorno(e)) return "storno";
    if (e.typ === "helfer" || e.methode === "internal-helfer") return "helfer";
    if (e.typ === "personal" || e.methode === "internal-personal") return "personal";
    return "verkauf";
  }
  if (e?.art === "staff") return "staff";
  if (String(e?.art || "").startsWith("wechselgeld_") && KL_ART[e.art]) return "wechselgeld"; // 4.43.0
  if (String(e?.art || "").startsWith("nachricht_") && KL_ART[e.art]) return "nachricht"; // 4.45.0
  if (e?.art === "abschluss_status" && e.status === "fertig") return "abschluss"; // 4.29.0 KC-CLUB-KASSEN-ABSCHLUSS (Meldung „noch nicht gemacht“ bleibt Technik)
  return KL_TECHNIK.has(e?.art) ? "technik" : "unbekannt";
}
// Schwellen für die neuen Auffällig-Unterarten an einer Stelle
const KL_WG_OFFEN_MIN = 30; // 4.43.0: so lange darf Wechselgeld „geschickt“ sein, ohne dass die Kasse es bestätigt hat
const KL_AUFF_GRENZEN = { betrag: 100, pfandAnzahl: 5, pfandMin: 10, internAnzahl: 3, internMin: 30 };
const KL_AUFF_ARTEN = [["storno", "↩️ Storno/Reklamation"], ["weg", "🔴 Verbindung weg"], ["abschluss", "📒 Abschluss fehlt"], ["meldung", "💬 Fehlermeldung"],
  ["unbekannt", "❓ Unbekannte Art"], ["betrag", `💶 Ab ${KL_AUFF_GRENZEN.betrag} €`], ["pfandviel", "♻️ Pfand gehäuft"], ["internviel", "🧑‍🍳 Helfer/Personal gehäuft"],
  ["wechselgeld", `💰 Wechselgeld nach ${KL_WG_OFFEN_MIN} min nicht bestätigt`]];
// Gründe je Meldung (Map Meldung → Liste der Unterarten). Häufungen: mindestens n Meldungen derselben Gruppe innerhalb von m Minuten.
function klAuffGruende(liste) {
  const g = new Map(), dazu = (e, w) => { const l = g.get(e) || []; if (!l.includes(w)) l.push(w); g.set(e, l); };
  for (const e of liste) {
    if (klStorno(e)) dazu(e, "storno");
    if (e.art === "connection_lost") dazu(e, "weg");
    if (e.art === "abschluss_status" && e.status === "noch_nicht_gemacht") dazu(e, "abschluss");
    if (e.meldung) dazu(e, "meldung");
    if (!KL_ART[e.art]) dazu(e, "unbekannt");
    if (e.art === "sale" && Math.abs(e.betrag ?? 0) >= KL_AUFF_GRENZEN.betrag) dazu(e, "betrag");
  }
  const haeufung = (wahl, schluessel, n, min, grund) => {
    const gruppen = {};
    for (const e of liste) if (wahl(e) && Number.isFinite(Date.parse(e.zeit))) { const s = schluessel(e); if (!gruppen[s]) gruppen[s] = []; gruppen[s].push(e); }
    for (const l of Object.values(gruppen)) {
      l.sort((a, b) => Date.parse(a.zeit) - Date.parse(b.zeit));
      for (let i = 0, j = 0; j < l.length; j++) {
        while (Date.parse(l[j].zeit) - Date.parse(l[i].zeit) > min * 60000) i++;
        if (j - i + 1 >= n) for (let x = i; x <= j; x++) dazu(l[x], grund);
      }
    }
  };
  // 4.43.0: Wechselgeld an eine Kasse geschickt, nach 30 min noch keine Bestätigung dieser Kasse (für dieselbe Übergabe) → auffällig
  for (const e of liste) if (e.art === "wechselgeld_geschickt" && klMin(e.zeit) > KL_WG_OFFEN_MIN && !klWgBestaetigt(liste, e)) dazu(e, "wechselgeld");
  haeufung((e) => klArtGruppe(e) === "pfand", (e) => e.kasse || "?", KL_AUFF_GRENZEN.pfandAnzahl, KL_AUFF_GRENZEN.pfandMin, "pfandviel");
  haeufung((e) => ["helfer", "personal"].includes(klArtGruppe(e)), (e) => e.bediener || e.kasse || "?", KL_AUFF_GRENZEN.internAnzahl, KL_AUFF_GRENZEN.internMin, "internviel");
  return g;
}
// Bestätigt = Meldung „bestätigt“ derselben Kasse zur selben Übergabe – oder (falls die Meldung fehlt) die Bestätigungsliste des Mini-PCs
// (KL.wechselgeld, 4.36.0) zeigt für diese Kasse und diesen Tag eine Bestätigung nach dem Schicken.
function klWgBestaetigt(liste, e) {
  if (liste.some((x) => x.art === "wechselgeld_bestaetigt" && x.kasse === e.kasse && (!e.uebergabe || !x.uebergabe || x.uebergabe === e.uebergabe))) return true;
  const wg = typeof KL !== "undefined" && KL.wechselgeld ? KL.wechselgeld[klTag(e.zeit)]?.[String(e.kasse || "").toUpperCase()] : null;
  return !!(wg && wg.anzahl > 0 && wg.zuletzt && String(wg.zuletzt) >= String(e.zeit));
}
const klZahlweg = (e) => (e?.methode ? KL_ZAHLART[e.methode] || e.methode : "");
// Art-Chips (ODER untereinander, „auff“ = Auffällig, optional mit Unterart) – zusammen mit Bediener und Zahlweg (UND)
function klArtFilter(liste, f, gruende) {
  return liste.filter((e) => (!f.bediener || e.bediener === f.bediener) && (!f.zahlweg || klZahlweg(e) === f.zahlweg)
    && (!f.arten.size || f.arten.has(klArtGruppe(e)) || (f.arten.has("auff") && (gruende.get(e) || []).some((w) => !f.auffArt || w === f.auffArt))));
}
// Summe der gezeigten Buchungen (für Filter, die die Kassen-Summen nicht kennen: Art, Bediener, Zahlweg)
function klListenSumme(liste) {
  const r2 = (x) => Math.round(x * 100) / 100;
  return liste.reduce((a, e) => (e.art === "sale" ? { n: a.n + 1, b: r2(a.b + (e.betrag ?? 0)) } : a), { n: 0, b: 0 });
}
// 4.13.0 KC-CLUB-KASSEN-FILTER (Wunsch Hansi 05.12.2026 „nach Datum filtern, nach Kasse filtern. Aber nicht zu viel Platz verschwenden. Die Beträge müssen nach
// Filter anzeigen“): Zeitraum kommt vom Server (gleiche Regel wie dort: klZeitraum), die Kasse filtert Kacheln, Gesamt, Auffällig und Liste in der App.
const klTagPlus = (tag, n) => new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7) - 1, +tag.slice(8, 10) + n)).toISOString().slice(0, 10);
const klDatum = (tag) => (tag ? tag.split("-").reverse().join(".") : "");
const KL_WT = new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", weekday: "short" });
const klWochentag = (tag) => KL_WT.format(new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7) - 1, +tag.slice(8, 10)))).replace(".", "");
const klImZeitraum = (zr, e) => { const t = klTag(e?.zeit); return !!t && (!zr?.von || t >= zr.von) && (!zr?.bis || t <= zr.bis); };
const klNurHeute = (zr, heute) => !!zr && zr.von === heute && zr.bis === heute;
function klZeitraumText(zr, heute) {
  if (!zr || klNurHeute(zr, heute)) return `Heute (${klDatum(heute)})`;
  if (zr.von === zr.bis) return `${zr.von === klTagPlus(heute, -1) ? "Gestern" : klWochentag(zr.von)} (${klDatum(zr.von)})`;
  if (!zr.von) return `Alle Tage (bis ${klDatum(zr.bis)})`;
  return `${klDatum(zr.von).slice(0, 6)}–${klDatum(zr.bis)}`;
}
// Summen nach Kassen-Filter: Kacheln je Kasse mit Buchungen, Gesamt über die gezeigten Kassen
function klSummenSicht(summe, kasse) {
  const kassen = Object.keys(summe).filter((k) => { const x = summe[k]; return x.verkaeufe + x.storno + (x.pfand || 0) > 0; }).filter((k) => !kasse || k === kasse).sort();
  const r2 = (x) => Math.round(x * 100) / 100;
  const ges = kassen.reduce((a, k) => ({ u: r2(a.u + summe[k].umsatz), v: a.v + summe[k].verkaeufe, s: a.s + summe[k].storno, p: a.p + (summe[k].pfand || 0), ps: r2(a.ps + (summe[k].pfandSumme || 0)),
    h: a.h + (summe[k].helfer || 0), hs: r2(a.hs + (summe[k].helferSumme || 0)), pe: a.pe + (summe[k].personal || 0), pes: r2(a.pes + (summe[k].personalSumme || 0)) }), { u: 0, v: 0, s: 0, p: 0, ps: 0, h: 0, hs: 0, pe: 0, pes: 0 });
  return { kassen, ges };
}
function klFilterHtml(heute) {
  const opt = (v, t) => `<option value="${esc(v)}"${KL.zeitraum === v ? " selected" : ""}>${esc(t)}</option>`;
  const tage = [2, 3, 4, 5, 6].map((n) => klTagPlus(heute, -n));
  const eigen = /^\d{4}-\d{2}-\d{2}$/.test(KL.zeitraum) && !tage.includes(KL.zeitraum) ? opt(KL.zeitraum, `${klWochentag(KL.zeitraum)} ${klDatum(KL.zeitraum)}`) : "";
  const zeit = `<select data-klzeit aria-label="Zeitraum">${opt("heute", "📅 Heute")}${opt("gestern", "Gestern")}${tage.map((t) => opt(t, `${klWochentag(t)} ${klDatum(t).slice(0, 6)}`)).join("")}${eigen}
    ${opt("7", "Letzte 7 Tage")}${opt("30", "Letzte 30 Tage")}${opt("alle", "Alle Tage")}<option value="wahl">Anderer Tag …</option></select>`;
  const namen = [...new Set([...Object.keys(KL.summe), ...(KL.daten?.kassen || []).map((k) => k.kasse), ...KL.liste.map((e) => e.kasse), KL.kasse].filter(Boolean))]
    .sort((a, b) => klKasseName(a).localeCompare(klKasseName(b), "de", { numeric: true }));
  const kasse = `<select data-klkasse aria-label="Kasse"><option value="">🧾 Alle Kassen</option>${namen.map((k) => `<option value="${esc(k)}"${KL.kasse === k ? " selected" : ""}>${esc(klKasseName(k))}</option>`).join("")}</select>`;
  // 4.19.0 KC-CLUB-KASSEN-ARTFILTER: Bediener (Pseudonym) und Zahlweg – erkannt aus den geladenen Meldungen, keine feste Liste
  const wahl = (werte, aktuell, attr, alle, label) => { const l = [...new Set([...werte, aktuell].filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
    return l.length ? `<select ${attr} aria-label="${label}"><option value="">${alle}</option>${l.map((v) => `<option value="${esc(v)}"${aktuell === v ? " selected" : ""}>${esc(v)}</option>`).join("")}</select>` : ""; };
  const bed = wahl(KL.liste.map((e) => e.bediener), KL.bediener, "data-klbed", "👤 Alle Bediener", "Bediener");
  const zw = wahl(KL.liste.map(klZahlweg), KL.zahlweg, "data-klzw", "💳 Alle Zahlwege", "Zahlweg");
  return `<div class="kl-filter">${zeit}${kasse}${KL.tagWahl ? `<input type="date" data-kltag max="${esc(heute)}" aria-label="Tag wählen">` : ""}${bed}${zw}</div>`;
}
// 4.10.0 KC-CLUB-KASSEN-AKKU (Anlass 04.12.: Kasse 1 ging um 17:43 aus, vermutlich Akku leer): Akkustand je Kasse aus dem Lebenszeichen.
// Lädt das Tablet nicht: unter 30 % gelb, unter 15 % rot. Unbekannt ist nie grün und steht ausdrücklich da; ein Wert älter als 3 Min. ist als veraltet markiert.
const KL_AKKU_ALT_MIN = 3;
const KL_AKKU_GRUND = { nicht_unterstuetzt: "der Browser des Tablets gibt ihn nicht heraus (z. B. iPad)", keine_sichere_seite: "der Tablet-Browser gibt ihn über http nicht heraus",
  nicht_verfuegbar: "Abfrage verweigert", noch_nicht_gemessen: "noch nicht gemessen", wert_ungueltig: "ungültiger Wert", kasse_meldet_nicht: "Kasse meldet ihn noch nicht (ältere Kasse)",
  keine_meldung: "noch kein Lebenszeichen", mini_pc_meldet_nicht: "Mini-PC meldet ihn noch nicht (älterer Stand)" };
function klAkku(a) {
  if (!a || a.unbekannt || typeof a.stand !== "number") return { st: null, t: `🔋 Akku unbekannt${a && KL_AKKU_GRUND[a.grund] ? ` (${KL_AKKU_GRUND[a.grund]})` : ""}` };
  const st = a.laedt ? null : a.stand < 15 ? "fehlt" : a.stand < 30 ? "warn" : null, alt = klMin(a.zeit) > KL_AKKU_ALT_MIN;
  return { st, t: `${a.laedt ? "⚡" : "🔋"} Akku ${a.stand} %${a.laedt ? " · lädt" : st === "fehlt" ? " · sofort laden!" : st ? " · bald laden" : " · lädt nicht"}${alt ? ` · ⚠️ Stand ${klUhr(a.zeit)}, veraltet` : ""}` };
}
// 4.13.0 KC-CLUB-KASSEN-STANDBY (Fund Hansi 05.12.2026 Weihnachtsmarkt: „Warum sind die Kassen gelb, die Buchungen laufen doch?“ – Kasse 1 und 2 standen
// den ganzen Tag gelb, weil heute irgendwann einmal „Verbindung verloren“ war; die Abbrüche kamen vom Bildschirm-Timeout der Tablets):
// - „Verbindung weg“ macht eine sonst grüne Kasse nur noch gelb, wenn der letzte Abbruch höchstens KL_WEG_FRISCH_MIN her ist; die Zahl für heute bleibt stehen.
// - Bildschirm aus (screen_off, neue Kasse/Mini-PC): Kasse grau „Standby“ statt gelb/rot, bis sie sich wieder meldet.
// - „heute nicht im Einsatz“ (KC-CLUB-KASSEN-RUHEND, Server kassen_live_ruhend): Kasse grau statt rot, solange sie sich nicht meldet.
// Grau (info) ist nie „OK“ (Regel 11): Symbol ℹ️, Text sagt, was los ist.
const KL_WEG_FRISCH_MIN = 15;
const KL_VERBINDUNG = new Set(["screen_off", "screen_on", "connection_lost", "connection_regained", "sale", "staff", "kasse_start"]);
// Steht eine Kasse gerade im Standby? Letztes Verbindungs-Ereignis ist „Bildschirm aus“ und danach kein Lebenszeichen (1 Min. Spielraum: das Abmelden selbst zählt mit)
function klStandby(liste, k, aktiv) {
  for (let i = (liste || []).length - 1; i >= 0; i--) {
    const e = liste[i];
    if (e.kasse !== k || !KL_VERBINDUNG.has(e.art)) continue;
    if (e.art !== "screen_off" || !e.zeit) return null;
    return !aktiv || Date.parse(aktiv) <= Date.parse(e.zeit) + 60000 ? e.zeit : null;
  }
  return null;
}
const KL_RANG = { ok: 0, info: 0, warn: 1, fehlt: 2 };
const klSchlechter = (a, b) => (b && KL_RANG[b] > KL_RANG[a] ? b : a);
// 4.33.0 KC-CLUB-KASSEN-RUHEND-ENDET (Fund Hansi 08.12.2026 „Kasse 1 ist im Einsatz“): „heute nicht im Einsatz“ endet, sobald sich die Kasse nach der
// Markierung meldet (so steht es in der Hilfe). Ohne Zeitpunkt (älterer Server) gilt die Markierung wie bisher.
function klRuhendGilt(d, k, aktivIso) {
  if (!(d?.ruhend || []).includes(k)) return false;
  const seit = d?.ruhend_seit?.[k];
  if (!seit || !aktivIso || Number.isNaN(Date.parse(seit)) || Number.isNaN(Date.parse(aktivIso))) return true;
  return Date.parse(aktivIso) <= Date.parse(seit);
}
// KC-CLUB-KASSEN-BEDIENUNG (Festlegung Hansi 31.12.2026 „nur kurz als Ampel“): reagiert das Tablet flott? Der Server bewertet die letzten 15 Minuten
// (Warengruppe wechseln, Bon speichern, Hänger). Ohne Messung grau, nie grün. Älterer Server ohne das Feld: keine Zeile.
const KL_BEDIEN_TEXT = { ok: "läuft flott", warn: "manchmal langsam", fehlt: "hängt, bitte nachsehen" };
function klBedienZeile(d, k) {
  if (d?.bedienung === undefined) return [];
  const st = d.bedienung?.[k], text = Object.hasOwn(KL_BEDIEN_TEXT, st) ? KL_BEDIEN_TEXT[st] : "";
  return [[`${klKasseName(k)} · Bedienung`, text ? st : "info", text ? `${text} (letzte 15 Min.)` : "keine Messung"]];
}
// Ampel oben: ok (grün), warn (gelb), fehlt (rot), info (grau). Daten älter als 2 Takte → alles höchstens gelb („veraltet“)
function klAmpel(d, summe, alterMs = 0, liste = []) {
  const z = [], s = d?.stand, veraltet = alterMs > 2 * KL_TAKT_MS + 5000;
  if (!s) return [["Mini-PC am Stand", "fehlt", "hat sich noch nie gemeldet – Stand-Brücke eingerichtet?"]];
  const m = klMin(s.zuletzt);
  z.push(["Mini-PC meldet sich", m <= 1.5 ? "ok" : m <= 5 ? "warn" : "fehlt", s.zuletzt ? `zuletzt ${klUhr(s.zuletzt)}${m > 1.5 ? ` (vor ${Math.round(m)} Min.)` : ""}` : "noch keine Meldung"]);
  // 4.54.0 KC-CLUB-KASSEN-RUECKSTAND-VERALTET (Fund Hansi 12.12.2026: Mini-PC seit 17:51 still, „Meldungen warten“ stand trotzdem ✅ grün):
  // die Zahl stammt aus der letzten Meldung des Mini-PCs – meldet er sich nicht mehr (> 5 Min.), ist sie veraltet und nie grün (Regel 11).
  if (s.rueckstand) { const rAlt = m > 5;
    z.push(["Meldungen warten auf dem Mini-PC", s.rueckstand > 50 || rAlt ? "warn" : "ok", `${s.rueckstand} noch nicht hochgeladen${rAlt ? ` · ⚠️ Stand ${s.zuletzt ? klUhr(s.zuletzt).slice(0, 5) : "unbekannt"}, veraltet` : ""}`]); }
  const namen = [...new Set([...(d.kassen || []).map((k) => k.kasse), ...Object.keys(s.aktiv || {})])].filter(Boolean).sort();
  for (const k of namen) {
    const kv = (d.kassen || []).find((x) => x.kasse === k), a = klMin(s.aktiv?.[k]), su = summe[k];
    const getrennt = !!kv && !kv.gekoppelt, standby = getrennt ? null : klStandby(liste, k, s.aktiv?.[k]), gilt = klRuhendGilt(d, k, s.aktiv?.[k]), ruht = !getrennt && a > 2 && gilt;
    const wegFrisch = !!su?.weg && klMin(su.wegZuletzt) <= KL_WEG_FRISCH_MIN;
    let st = getrennt ? "fehlt" : a <= 2 ? "ok" : a <= 10 ? "warn" : "fehlt";
    if (st === "ok" && wegFrisch) st = "warn";
    if (st !== "ok" && (standby || ruht)) st = "info";
    const akku = kv ? klAkku(kv.akku) : null;
    const teile = [ruht ? "💤 heute nicht im Einsatz" : "", standby ? `🌙 Bildschirm aus seit ${klUhr(standby).slice(0, 5)} (Standby)` : "",
      kv ? (kv.gekoppelt ? "gekoppelt" : "nicht gekoppelt") : "", s.aktiv?.[k] ? `Lebenszeichen ${klUhr(s.aktiv[k])}` : "kein Lebenszeichen", akku?.t || "",
      su?.weg ? `${su.weg}× Verbindung weg heute${su.wegZuletzt ? `, zuletzt ${klUhr(su.wegZuletzt).slice(0, 5)}` : ""}` : ""].filter(Boolean);
    // 4.32.0 KC-CLUB-KASSEN-RUHEND-KNOPF (Fund Hansi 08.12.2026 „Kasse 2 ist aber im Einsatz“): Knopf „heute nicht im Einsatz“ nur, wenn die Markierung
    // überhaupt wirkt – gekoppelt und seit über 2 Min. still. Eine Kasse, die sich gerade meldet (nur gelb wegen Abbruch/Akku), bekommt ihn nicht.
    // 4.33.0 KC-CLUB-KASSEN-RUHEND-ENDET: eine Markierung, die nicht mehr gilt (Kasse meldet sich seitdem), zeigt keinen Knopf „Doch im Einsatz“
    const markiert = ruht || (gilt && !getrennt && a > 2), ruhenMoeglich = !markiert && !getrennt && a > 2;
    z.push([klKasseName(k), klSchlechter(st, akku?.st), teile.join(" · "), k, markiert, ruhenMoeglich], ...klBedienZeile(d, k));
  }
  if (!namen.length) z.push(["Kassen", "fehlt", "keine Kasse gemeldet"]);
  return veraltet ? z.map(([t, st, u, ...r]) => [t, st === "ok" ? "warn" : st, u + " · ⚠️ Anzeige veraltet", ...r]) : z;
}
const KL_WG_TEXT = { wechselgeld_geschickt: "📤 Wechselgeld an die Kasse geschickt", wechselgeld_angezeigt: "📥 Wechselgeld-Fenster an der Kasse erschienen",
  wechselgeld_spaeter: "⏸ Wechselgeld auf „Später“ gesetzt", wechselgeld_bestaetigt: "✅ <b>Wechselgeld bestätigt</b>" };
const KL_NACHR_TEXT = { nachricht_gesendet: "💬 Nachricht gesendet", nachricht_angezeigt: "👀 Nachricht an der Kasse angezeigt", nachricht_bestaetigt: "✅ <b>Nachricht gelesen</b>" };
function klZeileHtml(e, mitTag, gruende) { // 4.13.0: mitTag = Zeitraum über mehrere Tage → Datum über der Uhrzeit
  // 4.19.0: Kasse und Bediener antippen setzt den Filter; neue Auffällig-Unterarten stehen klein darunter
  const k = e.kasse ? `<span class="kl-tipp" role="button" tabindex="0" data-klsetkasse="${esc(e.kasse)}">${esc(klKasseName(e.kasse))}</span>` : esc(klKasseName(e.kasse));
  const wer = e.bediener ? ` · <span class="kl-tipp" role="button" tabindex="0" data-klsetbed="${esc(e.bediener)}">${esc(e.bediener)}</span>` : "";
  const neu = (gruende || []).filter((w) => ["betrag", "pfandviel", "internviel", "wechselgeld"].includes(w)).map((w) => KL_AUFF_ARTEN.find((x) => x[0] === w)[1]);
  let t;
  if (e.art === "sale") t = `${e.sorte === "pfand" ? "♻️ Pfandrückgabe" : e.sorte === "reklamation" ? "↩️ <b>Reklamation</b>" : klStorno(e) ? "↩️ <b>Storno (Gegenbon)</b>" : e.typ === "personal" ? "🧑‍🍳 Personal" : e.typ === "helfer" ? "🤝 Helfer" : "🧾 Verkauf"} <b>${esc(klEuro(e.betrag))}</b>${e.methode ? ` · ${esc(KL_ZAHLART[e.methode] || e.methode)}` : ""}${e.anzahl ? ` · ${e.anzahl} Pos.` : ""}${e.bon ? ` · Bon ${esc(e.bon)}` : ""}`;
  else if (e.art === "staff") t = `${e.kommen ? "🟢 Kommen" : "⚪ Gehen"}${e.grund ? ` · ${esc(e.grund)}` : ""}`;
  else if (e.art === "sold_out_changed") t = `${e.aus ? "🚫 Ausverkauft" : "✅ Wieder da"}: ${esc(e.artikel || "")}`;
  else if (e.art === "connection_lost") t = "🔴 <b>Verbindung verloren</b>";
  else if (e.art === "connection_regained") t = "🟢 Verbindung wieder da";
  else if (e.art === "screen_off") t = "🌙 Bildschirm aus (Standby)";
  else if (e.art === "screen_on") t = "☀️ Bildschirm wieder an";
  else if (e.art === "kasse_start") t = `▶️ Kasse gestartet${e.freigabe ? ` (${esc(e.freigabe)})` : ""}`;
  else if (e.art === "abschluss_status") t = e.status === "noch_nicht_gemacht" ? "⚠️ <b>Abschluss noch nicht gemacht</b>" : e.status === "fertig" ? "📒 <b>Tagesabschluss gemacht</b>" : `📒 Abschluss: ${esc(e.status || "")}`;
  else if (KL_NACHR_TEXT[e.art]) t = `${KL_NACHR_TEXT[e.art]}${e.text ? `: „${esc(e.text)}“` : ""}${e.persoenlich ? (e.fuer ? ` · für ${esc(e.fuer)}` : e.empfaenger ? ` · persönlich an ${e.empfaenger === "alle" ? "alle, die sich anmelden" : esc(e.empfaenger) + " Mitglied(er)"}` : " · persönlich") : ""}`; // 4.49.0
  else if (KL_WG_TEXT[e.art]) t = `${KL_WG_TEXT[e.art]}${typeof e.betrag === "number" ? ` <b>${esc(klEuro(e.betrag))}</b>` : ""}${e.wgArt === "topup" ? " · Nachschub" : ""}`;
  else t = `ℹ️ ${esc(e.art)}`;
  return `<div class="kl-z${klAuffaellig(e) || neu.length ? " kl-auff" : ""}"><time>${mitTag ? `${esc(klDatum(klTag(e.zeit)).slice(0, 6))}<br>` : ""}${esc(klUhr(e.zeit))}</time><span><small>${k}${wer}</small><div>${t}</div>${e.meldung ? `<small class="kl-meld">⚠️ ${esc(e.meldung)}</small>` : ""}${neu.length ? `<small class="kl-meld">⚠️ ${esc(neu.join(" · "))}</small>` : ""}</span></div>`;
}
// ---------- 4.29.0 KC-CLUB-KASSEN-ABSCHLUSS (Wunsch Hansi 07.12.2026 „Tagesabschluss an Kasse 1 usw. durchgeführt – in der Auflistung anzeigen“). Quelle: Server
// „abschluesse“ (Spiegel /abschluesse/liste der Stand-Brücke) – je Abschluss nur Kasse, Markttag, Uhrzeit, Bediener. Zugeordnet wird nach dem Markttag des Abschlusses,
// nicht nach der Uhrzeit (ein Abschluss nach Mitternacht gehört zum Vortag). Fehlt der Spiegel: „unbekannt“, nie „nicht gemacht“ (Regel 11).
const klAbschlImZeitraum = (zr, a) => !!a?.tag && (!zr?.von || a.tag >= zr.von) && (!zr?.bis || a.tag <= zr.bis);
function klAbschlussZeilen(abschl, zr, kasse) { // als Meldung in der Liste – gleiche Form wie die Meldung „abschluss_status“ der Kasse
  return (Array.isArray(abschl) ? abschl : []).filter((a) => klAbschlImZeitraum(zr, a) && (!kasse || a.kasse === kasse))
    .map((a) => ({ id: `abschluss:${a.kasse}:${a.um}`, art: "abschluss_status", status: "fertig", kasse: a.kasse, zeit: a.um, bediener: a.bediener || null, tag: a.tag }));
}
// Abschlüsse nach Uhrzeit einsortieren, ohne die Reihenfolge der übrigen Meldungen zu ändern
function klMitAbschluessen(liste, extra) {
  if (!extra.length) return liste;
  const aus = liste.slice();
  for (const x of extra.slice().sort((a, b) => (a.zeit < b.zeit ? -1 : a.zeit > b.zeit ? 1 : 0))) {
    let i = aus.length; while (i > 0 && String(aus[i - 1].zeit || "") > x.zeit) i--;
    aus.splice(i, 0, x);
  }
  return aus;
}
function klAbschlussText(abschl, zr, kasse) {
  if (abschl === undefined) return ""; // älterer Server: nichts behaupten
  if (!Array.isArray(abschl)) return "📒 Tagesabschluss: unbekannt";
  const l = abschl.filter((a) => a.kasse === kasse && klAbschlImZeitraum(zr, a)); // neueste zuerst (Server)
  if (zr?.von && zr.von === zr.bis) return l.length ? `📒 Tagesabschluss ✓ ${klUhr(l[0].um).slice(0, 5)}${l[0].bediener ? ` (${l[0].bediener})` : ""}${l.length > 1 ? ` · ${l.length}×` : ""}`
    : "📒 Tagesabschluss noch nicht gemacht";
  return `📒 ${l.length} Tagesabschl${l.length === 1 ? "uss" : "üsse"}`;
}
function klAbschlussGesamt(abschl, zr, kassen) {
  if (!Array.isArray(abschl) || !(zr?.von && zr.von === zr.bis) || !kassen.length) return abschl === null ? "📒 Tagesabschluss: unbekannt" : "";
  const fertig = kassen.filter((k) => abschl.some((a) => a.kasse === k && klAbschlImZeitraum(zr, a))).length;
  return `📒 ${fertig} von ${kassen.length} Kassen abgeschlossen`;
}
// ---------- 4.30.0 KC-CLUB-KASSEN-BARGELD (Wunsch Hansi 07.12.2026 „Entnahme, Trinkgeld etc. auch anzeigen, dann brauche ich nicht auf den Tagesabschluss
// warten“). Quelle: Server „bargeld“ (Spiegel /bargeld/tagesstand, Mini-PC) – Summen je Markttag und Kasse, höchstens 14 Tage. Fehlt der Spiegel: „unbekannt“ (Regel 11).
function klBargeldSumme(bargeld, zr, kasse) {
  const s = { e: 0, ne: 0, t: 0, nt: 0 };
  for (const [tag, kassen] of Object.entries(bargeld || {})) {
    if (!klAbschlImZeitraum(zr, { tag }) || !kassen || typeof kassen !== "object") continue;
    for (const [k, w] of Object.entries(kassen)) {
      if (kasse && k.toUpperCase() !== String(kasse).toUpperCase()) continue;
      s.e += Number(w?.entnahmen) || 0; s.ne += Number(w?.entnahmenAnzahl) || 0; s.t += Number(w?.trinkgeld) || 0; s.nt += Number(w?.trinkgeldAnzahl) || 0;
    }
  }
  return s;
}
function klBargeldText(bargeld, zr, kasse) {
  if (bargeld === undefined) return ""; // älterer Server: nichts behaupten
  if (!bargeld || typeof bargeld !== "object") return "💶 Entnahmen/Trinkgeld: unbekannt";
  const s = klBargeldSumme(bargeld, zr, kasse);
  const lang = !zr?.von || (Date.parse(KL.tag || zr?.bis || "") - Date.parse(zr.von)) / 86400000 > 13; // Spiegel reicht 14 Tage zurück
  return `💶 Entnahmen ${s.ne ? `${klEuro(s.e)} (${s.ne}×)` : "keine"} · Trinkgeld ${s.nt ? klEuro(s.t) : "keins"}${lang ? " · nur letzte 14 Tage" : ""}`;
}
// ---------- 4.36.0 KC-CLUB-KASSEN-WECHSELGELD (Wunsch Hansi 09.12.2026 „In der Auflistung in Club App steht noch nix von Wechselgeld“). Quelle: Server „wechselgeld“
// (Spiegel /cash-transfer-confirmations, Mini-PC) – an der Kasse bestätigte Übergaben je Markttag und Kasse. Fehlt der Spiegel: „unbekannt“ (Regel 11).
function klWechselgeldSumme(wg, zr, kasse) {
  const s = { summe: 0, anzahl: 0, zuletzt: "" };
  for (const [tag, kassen] of Object.entries(wg || {})) {
    if (!klAbschlImZeitraum(zr, { tag }) || !kassen || typeof kassen !== "object") continue;
    for (const [k, w] of Object.entries(kassen)) {
      if (kasse && k.toUpperCase() !== String(kasse).toUpperCase()) continue;
      s.summe += Number(w?.summe) || 0; s.anzahl += Number(w?.anzahl) || 0;
      if (typeof w?.zuletzt === "string" && w.zuletzt > s.zuletzt) s.zuletzt = w.zuletzt;
    }
  }
  s.summe = Math.round(s.summe * 100) / 100;
  return s;
}
function klWechselgeldText(wg, zr, kasse) {
  if (wg === undefined) return ""; // älterer Server: nichts behaupten
  if (!wg || typeof wg !== "object") return "💰 Wechselgeld: unbekannt";
  const s = klWechselgeldSumme(wg, zr, kasse), einTag = !!(zr?.von && zr.von === zr.bis);
  if (!s.anzahl) return einTag ? "💰 Wechselgeld noch nicht bestätigt" : "💰 Wechselgeld: keins bestätigt";
  const uhr = s.zuletzt && einTag ? klUhr(s.zuletzt).slice(0, 5) : "";
  const lang = !zr?.von || (Date.parse(KL.tag || zr?.bis || "") - Date.parse(zr.von)) / 86400000 > 13;
  return `💰 Wechselgeld ✓ ${klEuro(s.summe)}${s.anzahl > 1 ? ` (${s.anzahl}×${uhr ? `, zuletzt ${uhr}` : ""})` : uhr ? ` (${uhr})` : ""}${lang ? " · nur letzte 14 Tage" : ""}`;
}
function klHtml() {
  const d = KL.daten;
  if (!d) return KL.fehler ? `<p class="hinweis">⚠️ ${esc(KL.fehler)}</p>` : '<p class="hinweis">⏳ Wird geladen …</p>';
  // 4.13.0: Ampel zeigt immer den Zustand jetzt; „Verbindung weg heute“ nur aus Summen, die genau heute sind
  const zr = KL.zr || { schluessel: "heute", von: KL.tag, bis: KL.tag }, nurHeute = klNurHeute(zr, KL.tag), bisHeute = zr.bis === KL.tag;
  const alter = Date.now() - KL.geholt, ampel = klAmpel(d, nurHeute ? KL.summe : {}, alter, nurHeute ? KL.liste : []), schlecht = ampel.filter((x) => x[1] === "fehlt").length, gelb = ampel.filter((x) => x[1] === "warn").length, grau = ampel.filter((x) => x[1] === "info").length;
  const { kassen, ges } = klSummenSicht(KL.summe, KL.kasse);
  const liste = klMitAbschluessen(KL.liste.filter((e) => klImZeitraum(zr, e) && (!KL.kasse || e.kasse === KL.kasse)), klAbschlussZeilen(KL.abschl, zr, KL.kasse)); // 4.29.0: mit Tagesabschlüssen
  // 4.19.0 KC-CLUB-KASSEN-ARTFILTER: Bediener/Zahlweg UND Art-Chips (ODER); Zahlen in den Chips folgen Zeitraum, Kasse, Bediener und Zahlweg
  const gruende = klAuffGruende(liste);
  const basis = klArtFilter(liste, { ...KL, arten: new Set() }, gruende), auff = basis.filter((e) => gruende.has(e));
  const gefiltert = klArtFilter(liste, KL, gruende), sicht = gefiltert.slice(-150).reverse();
  const anz = {}; for (const e of basis) { const g = klArtGruppe(e); anz[g] = (anz[g] || 0) + 1; }
  const chip = (f, t, an, attr = "data-klfilter") => `<button type="button" class="knopf klein${an ? " haupt" : ""}" aria-pressed="${an}" ${attr}="${f}">${t}</button>`;
  const filter = chip("alle", "Alle", !KL.arten.size) + KL_GRUPPEN.filter(([g]) => anz[g] || KL.arten.has(g)).map(([g, t]) => chip(g, `${t} ${anz[g] || 0}`, KL.arten.has(g))).join("")
    + chip("auff", `⚠️ Auffällig (${auff.length})`, KL.arten.has("auff"));
  const auffZahl = {}; for (const e of auff) for (const w of gruende.get(e)) auffZahl[w] = (auffZahl[w] || 0) + 1;
  const unter = KL.arten.has("auff") ? chip("", "Alle Gründe", !KL.auffArt, "data-klauff") + KL_AUFF_ARTEN.filter(([w]) => auffZahl[w] || KL.auffArt === w)
    .map(([w, t]) => chip(w, `${t} ${auffZahl[w] || 0}`, KL.auffArt === w, "data-klauff")).join("") : "";
  const aktiv = KL.arten.size || KL.bediener || KL.zahlweg, ls = klListenSumme(gefiltert);
  return `<p class="hinweis" style="margin:0 0 8px">${schlecht ? `❌ <b>${schlecht} Problem${schlecht === 1 ? "" : "e"}</b> – bitte ansehen.` : gelb ? `⚠️ <b>Läuft – ${gelb}× aufpassen.</b>` : "✅ <b>Alles läuft.</b>"}${grau ? ` <small>ℹ️ ${grau}× grau (Standby, heute nicht im Einsatz oder keine Messung)</small>` : ""}
      <br><small>${KL.fehler ? `⚠️ Letzter Abruf fehlgeschlagen (${esc(KL.fehler)}) – ` : ""}Stand ${esc(klUhr(new Date(KL.geholt).toISOString()))} · ${d.stand?.name ? esc(d.stand.name) + " · " : ""}neu alle 20 Sekunden</small></p>
    <div class="kl-ampel">${ampel.map(([t, st, u, k, ruht, ruhenMoeglich]) => `<div class="kl-a kl-${st}"><span aria-hidden="true">${{ ok: "✅", warn: "⚠️", fehlt: "❌", info: "ℹ️" }[st]}</span><span><b>${esc(t)}</b><small>${esc(u)}</small>${!k ? ""
      : ruht ? `<button type="button" class="knopf klein" data-klruhend="${esc(k)}" data-an="0">↩️ Doch im Einsatz</button>`
      : ruhenMoeglich && (st === "warn" || st === "fehlt") ? `<button type="button" class="knopf klein" data-klruhend="${esc(k)}" data-an="1">💤 Als „heute nicht im Einsatz“ markieren</button>` : ""}</span></div>`).join("")}</div>
    ${klNachrichtHtml(d)}
    ${klFilterHtml(KL.tag)}
    <h4 class="kl-h">💶 ${esc(klZeitraumText(zr, KL.tag))}${KL.kasse ? ` · ${esc(klKasseName(KL.kasse))}` : ""}</h4>
    ${d.summe_voll === false ? '<p class="hinweis" style="margin:0 0 4px"><small>⚠️ <b>Summen unvollständig</b> – zu viele Buchungen in diesem Zeitraum. Bitte einen kürzeren Zeitraum wählen.</small></p>' : ""}
    <div class="kl-summen">${kassen.map((k) => { const s = KL.summe[k], ruhe = bisHeute ? klMin(s.letzte) : 0, ab = klAbschlussText(KL.abschl, zr, k);
      const letzte = s.letzte ? (nurHeute ? klUhr(s.letzte).slice(0, 5) : `${klDatum(klTag(s.letzte)).slice(0, 6)} ${klUhr(s.letzte).slice(0, 5)}`) : "";
      return `<div class="${ruhe > 30 ? "kl-ruhig" : ""}"><b>${esc(klKasseName(k))}</b><span>${esc(klEuro(s.umsatz))}</span><small>${s.verkaeufe} Verkäufe${s.storno ? ` · ${s.storno} Storno` : ""}</small>${s.helfer ? `<small>🤝 davon ${s.helfer}× Helfer ${esc(klEuro(s.helferSumme))}</small>` : ""}${s.personal ? `<small>🧑‍🍳 davon ${s.personal}× Personal ${esc(klEuro(s.personalSumme))}</small>` : ""}${s.pfand ? `<small>♻️ ${s.pfand}× Pfand ${esc(klEuro(s.pfandSumme))}</small>` : ""}<small>${letzte ? `letzte Buchung ${esc(letzte)}${ruhe > 30 ? ` · seit ${Math.round(ruhe)} Min. nichts` : ""}` : ""}</small>${ab ? `<small class="kl-abschl">${esc(ab)}</small>` : ""}${klBargeldText(KL.bargeld, zr, k) ? `<small class="kl-bargeld">${esc(klBargeldText(KL.bargeld, zr, k))}</small>` : ""}${klWechselgeldText(KL.wechselgeld, zr, k) ? `<small class="kl-bargeld">${esc(klWechselgeldText(KL.wechselgeld, zr, k))}</small>` : ""}</div>`; }).join("")}
      ${KL.kasse && kassen.length ? "" : `<div class="kl-ges"><b>Gesamt</b><span>${esc(klEuro(ges.u))}</span><small>${ges.v} Verkäufe${ges.s ? ` · ${ges.s} Storno` : ""}</small>${ges.h ? `<small>🤝 davon ${ges.h}× Helfer ${esc(klEuro(ges.hs))}</small>` : ""}${ges.pe ? `<small>🧑‍🍳 davon ${ges.pe}× Personal ${esc(klEuro(ges.pes))}</small>` : ""}${ges.p ? `<small>♻️ ${ges.p}× Pfand ${esc(klEuro(ges.ps))}</small>` : ""}${klAbschlussGesamt(KL.abschl, zr, kassen) ? `<small class="kl-abschl">${esc(klAbschlussGesamt(KL.abschl, zr, kassen))}</small>` : ""}${kassen.length && klBargeldText(KL.bargeld, zr, null) ? `<small class="kl-bargeld">${esc(klBargeldText(KL.bargeld, zr, null))}</small>` : ""}${kassen.length && klWechselgeldText(KL.wechselgeld, zr, null) ? `<small class="kl-bargeld">${esc(klWechselgeldText(KL.wechselgeld, zr, null))}</small>` : ""}</div>`}</div>
    ${kassen.length ? "" : `<p class="hinweis">${nurHeute ? "Heute noch keine Buchung" : "Keine Buchung in diesem Zeitraum"}${KL.kasse ? ` an ${esc(klKasseName(KL.kasse))}` : ""}.</p>`}
    <h4 class="kl-h">📜 Buchungen und Meldungen</h4>
    <div class="kl-chips">${filter}</div>${unter ? `<div class="kl-chips">${unter}</div>` : ""}
    ${aktiv ? `<p class="hinweis" style="margin:0 0 6px"><small>Σ gezeigt: <b>${ls.n} Buchung${ls.n === 1 ? "" : "en"} · ${esc(klEuro(ls.b))}</b>${d.liste_voll === false || liste.length > KL_MAX - 1 ? " (aus den geladenen, neuesten Meldungen)" : ""}</small>
      <button type="button" class="knopf klein" data-klreset>✕ Filter zurücksetzen</button></p>` : ""}
    <div class="kl-liste">${sicht.length ? sicht.map((e) => klZeileHtml(e, zr.von !== zr.bis, gruende.get(e))).join("") : `<p class="hinweis">Nichts für diesen Filter.${aktiv ? ' <button type="button" class="knopf klein" data-klreset>✕ Filter zurücksetzen</button>' : ""}</p>`}</div>
    ${d.liste_voll === false || liste.length > 150 ? '<p class="hinweis"><small>Die Liste zeigt die neuesten Meldungen des Zeitraums – die Beträge oben zählen alle Buchungen.</small></p>' : ""}
    ${auff.length && !KL.arten.has("auff") ? `<p class="hinweis"><small>⚠️ ${auff.length} auffällige Meldung${auff.length === 1 ? "" : "en"} ${nurHeute ? "heute" : "im Zeitraum"} – Filter „Auffällig“.</small></p>` : ""}
    <p class="hinweis"><small>🌙 Standby = Bildschirm des Tablets ist aus, die Verbindung ist nicht weg. Gelb wegen „Verbindung weg“ nur, wenn der letzte Abbruch höchstens ${KL_WEG_FRISCH_MIN} Min. her ist.
      Steht eine Kasse heute gar nicht am Stand und meldet sich nicht: Knopf „💤 Als ‚heute nicht im Einsatz‘ markieren“ – gilt nur für heute und hört auf, sobald sie sich meldet.</small></p>
    <p class="hinweis"><small>👆 Bedienung = wie schnell das Tablet auf Antippen reagiert: grün unter 1 Sekunde, gelb ab 1 Sekunde, rot ab 3 Sekunden oder bei 5 Hängern in 15 Minuten.
      Rot → am Stand nachfragen, ob die Kasse hängt.</small></p>
    <p class="hinweis"><small>Eingreifen: Kasse rot → am Stand anrufen (Tablet an? WLAN? Kassen-Symbol grün?). Mini-PC rot → Router und Mini-PC prüfen lassen
      („ALLES BEREIT“ im schwarzen Fenster). Am Stand wird auch ohne Internet normal weiter kassiert – die Buchungen kommen nach.</small></p>
    ${ICH?.admin || ICH?.vorstand ? '<div class="knoepfe"><button class="knopf" onclick="acStart()">🧰 Stand-Check ›</button></div>' : ""}
    ${ICH?.admin ? klRechteHtml() : ""}
    <div class="knoepfe" style="margin-top:10px"><button class="knopf" onclick="klLaden(true)">↻ Neu laden</button><button class="knopf" onclick="$('klBlatt').remove()">Schließen</button></div>
    <style>#klBlatt #klInhalt{min-width:0;max-width:100%}#klBlatt .kl-h{margin:12px 0 4px;color:var(--textRot,#741521)}#klBlatt .kl-ampel,#klBlatt .kl-liste{display:grid;gap:4px}
      #klBlatt .kl-a,#klBlatt .kl-z{display:flex;gap:10px;align-items:flex-start;padding:7px 8px;border-radius:10px;background:var(--karte2,#efe5d6);color:var(--text,#2b1a1c)}
      #klBlatt .kl-a span,#klBlatt .kl-z span{display:flex;flex-direction:column;min-width:0}#klBlatt small{opacity:.85}
      #klBlatt .kl-fehlt{outline:2px solid var(--textNotruf,#c0392b)}#klBlatt .kl-warn{outline:2px dashed var(--textOrange,#8a5200)}
      #klBlatt .kl-z time{font-variant-numeric:tabular-nums;flex:none;opacity:.8}#klBlatt .kl-auff{outline:2px dashed var(--textOrange,#8a5200)}
      #klBlatt .kl-meld{color:var(--textNotruf,#c0392b);opacity:1}
      #klBlatt .kl-filter{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}#klBlatt .kl-filter select,#klBlatt .kl-filter input{flex:1 1 0;min-width:0;padding:6px 8px;border-radius:10px;font:inherit;font-size:.95rem}
      #klBlatt .kl-chips{display:flex;gap:6px;overflow-x:auto;flex-wrap:nowrap;margin:0 0 6px;padding-bottom:2px}#klBlatt .kl-chips .knopf{flex:none;white-space:nowrap}
      #klBlatt .kl-z span.kl-tipp{display:inline;text-decoration:underline dotted;cursor:pointer}#klBlatt .kl-filter select{flex:1 1 40%}
      #klBlatt .kl-summen{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
      #klBlatt .kl-summen>div{display:flex;flex-direction:column;padding:8px;border-radius:10px;background:var(--karte2,#efe5d6)}#klBlatt .kl-summen span{font-size:1.15rem;font-weight:700}
      #klBlatt .kl-ges{outline:2px solid var(--textRot,#741521)}#klBlatt .kl-abschl{font-weight:700}#klBlatt .kl-bargeld{font-weight:700;color:var(--blau,#1f5f99)}#klBlatt .kl-ruhig{outline:2px dashed var(--textOrange,#8a5200)}#klBlatt .kl-recht{display:flex;gap:10px;align-items:center;padding:6px 8px}
      #klBlatt .kl-a .knopf{align-self:flex-start;margin-top:6px;width:auto;min-height:40px;padding:6px 12px;flex-direction:row;font-size:.9rem;font-weight:600;background:var(--karte,#fff);color:var(--text,#2b1a1c);border:1.5px solid var(--rand,#bfb3a3);border-radius:10px;box-shadow:0 1px 2px rgba(0,0,0,.12)}#klBlatt .kl-a small{overflow-wrap:anywhere}#klBlatt .kl-info{outline:1px solid var(--rand,#bfb3a3)}#klBlatt .kl-recht input{width:22px;height:22px;flex:none}#klBlatt .kl-recht span{display:flex;flex-direction:column}</style>`;
}
function klRechteHtml() {
  const r = KL.rechte;
  const inhalt = !r ? '<p class="hinweis"><button class="knopf klein" onclick="klRechteLaden()">👥 Freigaben anzeigen</button></p>'
    : r.fehler ? `<p class="hinweis">⚠️ ${esc(r.fehler)}</p>`
    : !r.liste.length ? '<p class="hinweis">Niemand aus Clubleitung/Kassenwart gefunden.</p>'
    : r.liste.map((x) => `<label class="kl-recht"><input type="checkbox" data-klrecht="${esc(x.person_id)}" ${x.frei ? "checked" : ""}><span><b>${esc(x.name)}</b><small>${esc([x.clubleitung ? "Clubleitung" : "", ...x.aemter].filter(Boolean).join(" · "))}</small></span></label>`).join("");
  return `<h4 class="kl-h">👥 Wer darf „Kassen live“ sehen?</h4><p class="hinweis" style="margin:0 0 4px"><small>Du als Admin immer. Jede Person aus Clubleitung und Kassenwart einzeln freischalten – sie sieht dann im Register Admin nur diese Kachel.</small></p>${inhalt}`;
}
function klZeichnen() {
  const f = $("klInhalt"); if (!f) { clearInterval(KL.uhr); KL.uhr = 0; return; }
  const oben = f.closest(".blatt-innen")?.scrollTop || 0;
  const schreibt = document.activeElement?.matches?.("[data-klntext]") ? document.activeElement.selectionStart : null; // 4.45.0: Neuzeichnen alle 20 s unterbricht das Tippen nicht
  f.innerHTML = klReiterHtml() + (KL.reiter === "statistik" ? kstHtml() : klHtml()); // 4.14.0 KC-CLUB-KASSEN-STATISTIK: Reiter Live / Statistik
  f.querySelectorAll("[data-klreiter]").forEach((b) => b.addEventListener("click", () => klReiterWechseln(b.dataset.klreiter)));
  if (KL.reiter === "statistik") kstBinden(f);
  // 4.19.0 KC-CLUB-KASSEN-ARTFILTER: Chips umschalten (Mehrfachauswahl), „Alle“ leert; Unterart nur mit „Auffällig“
  f.querySelectorAll("[data-klfilter]").forEach((b) => b.addEventListener("click", () => { const g = b.dataset.klfilter;
    if (g === "alle") KL.arten.clear(); else if (KL.arten.has(g)) KL.arten.delete(g); else KL.arten.add(g);
    if (!KL.arten.has("auff")) KL.auffArt = ""; klZeichnen(); }));
  f.querySelectorAll("[data-klauff]").forEach((b) => b.addEventListener("click", () => { KL.auffArt = b.dataset.klauff; klZeichnen(); }));
  f.querySelector("[data-klbed]")?.addEventListener("change", (ev) => { KL.bediener = ev.target.value; klZeichnen(); });
  f.querySelector("[data-klzw]")?.addEventListener("change", (ev) => { KL.zahlweg = ev.target.value; klZeichnen(); });
  f.querySelectorAll("[data-klreset]").forEach((b) => b.addEventListener("click", () => { KL.arten.clear(); KL.auffArt = ""; KL.bediener = ""; KL.zahlweg = ""; klZeichnen(); }));
  const tipp = (sel, fn) => f.querySelectorAll(sel).forEach((x) => { x.addEventListener("click", () => fn(x)); x.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); fn(x); } }); });
  tipp("[data-klsetkasse]", (x) => { KL.kasse = x.dataset.klsetkasse; klZeichnen(); });
  tipp("[data-klsetbed]", (x) => { KL.bediener = x.dataset.klsetbed; klZeichnen(); });
  f.querySelector("[data-klkasse]")?.addEventListener("change", (ev) => { KL.kasse = ev.target.value; klZeichnen(); });
  f.querySelector("[data-klzeit]")?.addEventListener("change", (ev) => { const v = ev.target.value; if (v === "wahl") { KL.tagWahl = true; klZeichnen(); f.querySelector("[data-kltag]")?.focus(); return; } klZeitraumSetzen(v); });
  f.querySelector("[data-kltag]")?.addEventListener("change", (ev) => { if (/^\d{4}-\d{2}-\d{2}$/.test(ev.target.value)) klZeitraumSetzen(ev.target.value); });
  f.querySelectorAll("[data-klruhend]").forEach((b) => b.addEventListener("click", () => klRuhendSetzen(b.dataset.klruhend, b.dataset.an === "1", b)));
  f.querySelector(".kl-nachr")?.addEventListener("toggle", (ev) => { KL.nachrOffen = ev.target.open; });
  f.querySelectorAll("[data-klnvorlage]").forEach((b) => b.addEventListener("click", () => { KL.nachrText = b.dataset.klnvorlage; const t = f.querySelector("[data-klntext]"); if (t) t.value = KL.nachrText; }));
  f.querySelector("[data-klntext]")?.addEventListener("input", (ev) => { KL.nachrText = ev.target.value; });
  f.querySelector("[data-klnkasse]")?.addEventListener("change", (ev) => { KL.nachrKasse = ev.target.value; });
  f.querySelector("[data-klnsenden]")?.addEventListener("click", (ev) => klNachrichtSenden(ev.currentTarget));
  klNachrBinden(f); // 4.49.0 KC-KASSE-MITGLIEDER-NACHRICHT
  f.querySelectorAll("[data-klrecht]").forEach((c) => c.addEventListener("change", () => klRechtSetzen(c.dataset.klrecht, c.checked, c)));
  if (schreibt !== null) { const t = f.querySelector("[data-klntext]"); if (t) { t.focus(); try { t.setSelectionRange(schreibt, schreibt); } catch (e) { /* egal */ } } }
  const innen = f.closest(".blatt-innen"); if (innen) innen.scrollTop = oben;
}
// ---------- 4.45.0 KC-KASSE-NACHRICHT: Nachricht an die Kassen (nur Admin + Kassenwart; der Server prüft und baut den Befehl selbst)
const KL_NACHR_VORLAGEN = ["Bitte ans Abmelden denken (Zeiterfassung)", "Bitte heute Abend den PC herunterfahren", "Bitte Tagesabschluss machen",
  "Bitte das Wechselgeld übernehmen", "Bitte kurz beim Kassenwart melden"];
// 4.49.0 KC-KASSE-MITGLIEDER-NACHRICHT (Wunsch Hansi 11.12.2026 „Mitgliedern eine Nachricht senden, wenn sie sich an der Kasse anmelden – einzeln, alle,
// Gruppen“): Wahl „An die Kasse – sofort“ (wie bisher) oder „An Mitglieder – beim Anmelden an der Kasse“. Empfänger wie beim Chat: Alle, Ämter, Clubleitung,
// eigene Gruppe, heute im Dienst (ganz/Bereich), einzelne Personen. Der Server löst sie in Mitgliedsnummern auf – nur die gehen zur Kasse, nie Namen.
const KL_NACHR_TAGE = [[0, "nur heute"], [1, "1 Tag"], [3, "3 Tage"], [7, "7 Tage"], [14, "14 Tage"]];
function klNachrAn() { if (!KL.nachrAn) KL.nachrAn = { alle: false, personen: [], aemter: [], vorstand: false, gruppe: "", dienst: "" }; return KL.nachrAn; }
function klNachrAnLeer(an) { return !(an.alle || an.vorstand || an.gruppe || an.dienst || an.aemter.length || an.personen.length); }
function klNachrMitgliederHtml() {
  const an = klNachrAn(), leute = (typeof MITGLIEDER !== "undefined" && MITGLIEDER) || [], aemter = (typeof AEMTER !== "undefined" && AEMTER) || [];
  const gruppen = (typeof INFO_DATEN !== "undefined" && INFO_DATEN?.zentrale?.r?.unterhaltungen || []).filter((u) => u && u.gruppe);
  const chip = (aktiv, attr, inhalt) => `<button type="button" class="chip${aktiv ? " an" : ""}" ${attr}>${inhalt}</button>`;
  const q = String(KL.nachrSuche || "").toLowerCase();
  const name = (m) => String(m.display_name || m.name || m.person_id || "");
  const liste = leute.filter((m) => !q || name(m).toLowerCase().includes(q)).sort((x, y) => name(x).localeCompare(name(y), "de"));
  return `<div class="kl-nachr-an" style="margin-top:6px">
    <div style="display:flex;flex-wrap:wrap;gap:4px">${chip(an.alle, 'data-klnan="alle"', "👥 Alle, die sich anmelden")}${chip(an.vorstand, 'data-klnan="vorstand"', "🏛️ Clubleitung")}
      ${aemter.map((a) => chip(an.aemter.includes(a), `data-klnamt="${esc(a)}"`, `🎖️ ${esc(a)}`)).join("")}
      ${chip(an.dienst === "heute", 'data-klnan="dienst"', "📅 Heute im Dienst")}
      ${gruppen.map((g) => chip(an.gruppe === g.id, `data-klngruppe="${esc(g.id)}"`, `${esc(g.gruppe.symbol || "👥")} ${esc(g.gruppe.name || "")}`)).join("")}</div>
    ${an.alle ? `<p class="hinweis" style="margin:4px 0">Jeder, der sich an einer Kasse anmeldet, sieht sie einmal.</p>` : `
    <input type="search" data-klnsuche placeholder="Name suchen" value="${esc(KL.nachrSuche || "")}" style="width:100%;margin-top:6px">
    <div style="max-height:180px;overflow-y:auto;margin-top:4px">${liste.map((m) => `<label style="display:flex;gap:6px;align-items:center;padding:2px 0">
      <input type="checkbox" data-klnperson="${esc(m.person_id)}"${an.personen.includes(m.person_id) ? " checked" : ""}> ${esc(name(m))}</label>`).join("") || '<p class="hinweis">Mitgliederliste wird geladen …</p>'}</div>`}
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px"><label>Wartet <select data-klntage>${KL_NACHR_TAGE.map(([v, t]) => `<option value="${v}"${(KL.nachrTage ?? 7) === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <span class="hinweis">danach verschwindet sie still.</span></div>
    <p class="hinweis" style="margin:4px 0;color:#b45309">Erscheint groß am Kassenbildschirm – bitte nichts Vertrauliches. An der Kasse steht nur das Pseudonym.</p></div>`;
}
function klNachrichtHtml(d) {
  if (!d?.nachricht_darf) return "";
  const kassen = [...new Set((d.kassen || []).filter((k) => k?.gekoppelt && k.kasse).map((k) => k.kasse))];
  const mitgl = KL.nachrArt === "mitglieder";
  return `<details class="kl-nachr"${KL.nachrOffen ? " open" : ""}><summary>💬 <b>Nachricht an die Kassen und an Mitglieder</b></summary>
    <p class="hinweis" style="margin:4px 0">Erscheint an der Kasse, sobald dort gerade nicht kassiert wird – mit „✓ Gelesen“. Wer gelesen hat, steht unten in der Liste.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin:4px 0"><label><input type="radio" name="klnart" data-klnart="kasse"${mitgl ? "" : " checked"}> 🖥️ An die Kasse – sofort</label>
      <label><input type="radio" name="klnart" data-klnart="mitglieder"${mitgl ? " checked" : ""}> 👤 An Mitglieder – beim Anmelden an der Kasse</label></div>
    <div style="display:flex;flex-wrap:wrap;gap:4px">${KL_NACHR_VORLAGEN.map((t) => `<button type="button" class="knopf klein" data-klnvorlage="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <textarea data-klntext maxlength="200" rows="2" style="width:100%;margin-top:6px" placeholder="Eigener Text (höchstens 200 Zeichen)">${esc(KL.nachrText || "")}</textarea>
    ${mitgl ? klNachrMitgliederHtml() : ""}
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px">${mitgl ? "" : `<select data-klnkasse><option value="">an alle Kassen</option>${kassen.map((k) => `<option value="${esc(k)}"${KL.nachrKasse === k ? " selected" : ""}>${esc(klKasseName(k))}</option>`).join("")}</select>`}
    <button type="button" class="knopf klein haupt" data-klnsenden>💬 Senden</button></div></details>`;
}
// Bedienelemente der Mitglieder-Wahl (aus klZeichnen aufgerufen)
function klNachrBinden(f) {
  const an = klNachrAn();
  const neu = () => klZeichnen();
  f.querySelectorAll("[data-klnart]").forEach((r) => r.addEventListener("change", () => { KL.nachrArt = r.dataset.klnart;
    if (KL.nachrArt === "mitglieder" && typeof MITGLIEDER !== "undefined" && !MITGLIEDER && typeof mitgliederHolen === "function") mitgliederHolen().then(neu, () => {});
    neu(); }));
  f.querySelectorAll("[data-klnan]").forEach((b) => b.addEventListener("click", () => { const w = b.dataset.klnan;
    if (w === "alle") an.alle = !an.alle; else if (w === "vorstand") an.vorstand = !an.vorstand; else if (w === "dienst") an.dienst = an.dienst ? "" : "heute"; neu(); }));
  f.querySelectorAll("[data-klnamt]").forEach((b) => b.addEventListener("click", () => { const a = b.dataset.klnamt; an.aemter = an.aemter.includes(a) ? an.aemter.filter((x) => x !== a) : [...an.aemter, a]; neu(); }));
  f.querySelectorAll("[data-klngruppe]").forEach((b) => b.addEventListener("click", () => { an.gruppe = an.gruppe === b.dataset.klngruppe ? "" : b.dataset.klngruppe; neu(); }));
  f.querySelectorAll("[data-klnperson]").forEach((c) => c.addEventListener("change", () => { const id = c.dataset.klnperson; an.personen = c.checked ? [...new Set([...an.personen, id])] : an.personen.filter((x) => x !== id); }));
  f.querySelector("[data-klnsuche]")?.addEventListener("input", (ev) => { KL.nachrSuche = ev.target.value; neu(); const s = f.querySelector("[data-klnsuche]"); if (s) { s.focus(); try { s.setSelectionRange(s.value.length, s.value.length); } catch (e) { /* egal */ } } });
  f.querySelector("[data-klntage]")?.addEventListener("change", (ev) => { KL.nachrTage = Number(ev.target.value); });
}
async function klNachrichtSenden(knopf) {
  const text = String(KL.nachrText || "").replace(/\s+/g, " ").trim();
  if (!text) return melde("Bitte einen Text eingeben oder eine Vorlage antippen.");
  const mitgl = KL.nachrArt === "mitglieder", an = klNachrAn();
  if (mitgl && klNachrAnLeer(an)) return melde("Bitte „Alle“, eine Gruppe oder einzelne Mitglieder auswählen.");
  if (knopf) knopf.disabled = true;
  try {
    const r = await api("kassen_nachricht", mitgl ? { text, an: { ...an, tage: KL.nachrTage ?? 7 } } : { text, kasse: KL.nachrKasse || "" });
    KL.nachrText = "";
    if (mitgl) { melde(`💬 Gesendet – ${r.alle ? "alle, die sich anmelden" : `${r.anzahl} Mitglied${r.anzahl === 1 ? "" : "er"}`} sehen sie beim Anmelden an der Kasse${r.ohne_nummer ? ` (${r.ohne_nummer} ohne Mitgliedsnummer nicht erreichbar)` : ""}`); KL.nachrAn = null; }
    else melde(`💬 Gesendet an ${(r.kassen || []).map(klKasseName).join(", ")}`);
  }
  catch (e) { meldeFehler(e); }
  klZeichnen();
}
// Abruf: ohne Stand (oder neuer Tag / „Neu laden“) alles, sonst nur Neues seit KL.letzte
async function klLaden(neu) {
  if (KL.laedt) return; KL.laedt = true;
  try {
    const voll = neu || !KL.daten || !KL.letzte;
    // 4.29.0 KC-CLUB-KASSEN-ABSCHLUSS: Abschlüsse beim ersten Abruf immer, danach höchstens jede Minute mitholen
    const r = await api("kassen_live", voll ? (KL.zeitraum === "heute" ? {} : { zeitraum: KL.zeitraum })
      : { nach: KL.letzte, ...(Date.now() - KL.abschlGeholt >= KL_ABSCHLUSS_TAKT_MS ? { abschluss: 1 } : {}) }, { warten: voll, still: !voll });
    if (r && Object.prototype.hasOwnProperty.call(r, "abschluesse")) { KL.abschl = Array.isArray(r.abschluesse) ? r.abschluesse : null; KL.abschlGeholt = Date.now(); }
    if (r && Object.prototype.hasOwnProperty.call(r, "bargeld")) KL.bargeld = r.bargeld && typeof r.bargeld === "object" ? r.bargeld : null; // 4.30.0 KC-CLUB-KASSEN-BARGELD
    if (r && Object.prototype.hasOwnProperty.call(r, "wechselgeld")) KL.wechselgeld = r.wechselgeld && typeof r.wechselgeld === "object" ? r.wechselgeld : null; // 4.36.0 KC-CLUB-KASSEN-WECHSELGELD
    if (!voll && r.tag !== KL.tag) { KL.laedt = false; return klLaden(true); } // Mitternacht: Tagessummen neu
    if (voll) { KL.liste = r.ereignisse || []; KL.summe = r.summe || {}; }
    else {
      for (const e of r.ereignisse || []) if (klImZeitraum(KL.zr, e)) { KL.liste.push(e); klZaehlen(KL.summe, e); } // 4.13.0: nur, was in den gewählten Zeitraum fällt
      if (KL.liste.length > KL_MAX) KL.liste = KL.liste.slice(-KL_MAX);
    }
    KL.daten = { ...(KL.daten || {}), ...r, kassen: r.kassen || KL.daten?.kassen || [] };
    KL.tag = r.tag; KL.letzte = r.letzte || KL.letzte; KL.geholt = Date.now(); KL.fehler = "";
    // was der Server wirklich geliefert hat (älterer Server ohne Zeitraum → heute; nie eine Wahl anzeigen, die nicht gilt – Regel 11)
    if (voll) { KL.zr = r.zeitraum || { schluessel: "heute", von: r.tag, bis: r.tag }; KL.zeitraum = KL.zr.schluessel; }
    if (r.mehr) { KL.laedt = false; return klLaden(false); } // viel auf einmal (z. B. nach Netzausfall): gleich weiterholen
  } catch (e) { KL.fehler = e?.message || "Kassen gerade nicht abrufbar."; }
  finally { KL.laedt = false; }
  if (KL.nochmal) { KL.nochmal = false; return klLaden(true); }
  klZeichnen();
}
// Zeitraum gewechselt: neu vom Server holen; läuft gerade ein Abruf, danach (sonst stünde die Wahl da, aber die alten Zahlen)
function klZeitraumSetzen(v) { KL.zeitraum = v; KL.tagWahl = false; if (KL.laedt) KL.nochmal = true; else klLaden(true); }
// 4.13.0 KC-CLUB-KASSEN-RUHEND: Kasse für heute „nicht im Einsatz“ (grau statt rot) oder wieder normal überwachen
async function klRuhendSetzen(kasse, an, knopf) {
  if (knopf) knopf.disabled = true;
  try { const r = await api("kassen_live_ruhend", { kasse, an }); if (KL.daten) { KL.daten.ruhend = r.ruhend || []; if (r.ruhend_seit) KL.daten.ruhend_seit = r.ruhend_seit; } melde(an ? `💤 ${klKasseName(kasse)}: heute nicht im Einsatz` : `${klKasseName(kasse)} wird wieder überwacht`); }
  catch (e) { meldeFehler(e); }
  klZeichnen();
}
async function klRechteLaden() {
  try { KL.rechte = { liste: (await api("kassen_live_rechte", {}, { warten: true })).liste || [] }; } catch (e) { KL.rechte = { fehler: e?.message || "Freigaben gerade nicht abrufbar." }; }
  klZeichnen();
}
async function klRechtSetzen(person_id, an, feld) {
  try { await api("kassen_live_freigabe", { person_id, an }); const x = KL.rechte?.liste?.find((y) => y.person_id === person_id); if (x) x.frei = an; melde(an ? "🧾 Freigeschaltet" : "🧾 Freigabe entzogen"); }
  catch (e) { if (feld) feld.checked = !an; meldeFehler(e); }
}
async function klStart() {
  blattAuf("klBlatt", `<div class="kopf2" style="margin:0 0 6px"><h3 style="margin:0;flex:1">🧾 Kassen live</h3><button class="knopf klein" onclick="$('klBlatt').remove()" aria-label="Schließen" title="Schließen">✕</button></div><div id="klInhalt"></div>`);
  KL.daten = null; KL.letzte = 0; KL.arten = new Set(); KL.auffArt = ""; KL.bediener = ""; KL.zahlweg = ""; KL.rechte = null; KL.zeitraum = "heute"; KL.zr = null; KL.kasse = ""; KL.tagWahl = false; KL.reiter = "live"; klZeichnen();
  clearInterval(KL.uhr); KL.uhr = setInterval(() => { if (!$("klInhalt")) { clearInterval(KL.uhr); KL.uhr = 0; return; }
    // 4.14.0: im Reiter Statistik keine Live-Abrufe (spart Abfragen); die Statistik selbst ändert sich nur alle 5 Min.
    if (KL.reiter === "statistik") { if (!document.hidden && !ruht() && Date.now() - KST.geholt > KST_TAKT_MS) kstLaden(); return; }
    if (!document.hidden && !ruht()) klLaden(false); else klZeichnen(); }, KL_TAKT_MS);
  await klLaden(true);
}
// ==== 4.14.0 KC-CLUB-KASSEN-STATISTIK (Weihnachtsmarkt 05.12.2026, Festlegung Hansi: Sicht wie Kassen live, Fenster 90 Tage / Tage ganze Saison, Akku ja, gelb ≥ 1 s, rot ≥ 3 s) ====
// Reiter „📈 Statistik“: technische Verbindungsstatistik je Kasse aus den 5-Minuten-Fenstern des Mini-PCs (Server kassen_statistik). Selbst gezeichnetes SVG, keine Bibliothek.
// Je Kasse eine eigene Zeile (kleine Mehrfachdiagramme): die Kasse steht als Text da, Farben bedeuten nur den Zustand (grün verbunden, grau Standby, rot weg,
// leer = keine Daten) – mit Legende und Tabelle, nie Farbe allein. Unbekannt ist nie gut (Regel 11): fehlende Werte stehen als „–“ bzw. „keine Daten“ da.
const KST = { tag: "", daten: null, fehler: "", geholt: 0, laedt: false };
const KST_TAKT_MS = 5 * 60000, KST_FENSTER_MS = 5 * 60000;
const KST_FARBE = { verbunden: "#0aac23", standby: "#9a9a9a", weg: "#dc3c3d", gelb: "#b86e00", gut: "#0a8a20" };
const KST_UHR_FMT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const kstUhr = (ms) => KST_UHR_FMT.format(new Date(ms));
const kstDauer = (sek) => { const m = Math.round((sek || 0) / 60); return m < 60 ? `${m} Min.` : `${Math.floor(m / 60)} Std. ${String(m % 60).padStart(2, "0")} Min.`; };
const kstMs = (ms) => (typeof ms !== "number" ? "–" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 })} s`);
// Antwortzeit bewerten: ok / warn (gelb ab 1 s) / fehlt (rot ab 3 s) / null (unbekannt – nie grün)
function kstAntwortStufe(ms, sw = { gelbMs: 1000, rotMs: 3000 }) { return typeof ms !== "number" ? null : ms >= sw.rotMs ? "fehlt" : ms >= sw.gelbMs ? "warn" : "ok"; }
// Verfügbarkeit: verbunden + Standby zählen als erreichbar (Bildschirm aus ist kein Ausfall), weg nicht; ohne Messzeit unbekannt (null), nie 100 %
function kstVerfuegbar(s) { const n = (s?.sek_verbunden || 0) + (s?.sek_standby || 0), g = n + (s?.sek_weg || 0); return g > 0 ? Math.round((n / g) * 1000) / 10 : null; }
// Fenster je Kasse summieren (wie die Tagessumme des Mini-PCs) – für die Tabelle und die Balken
function kstSumme(fenster) {
  const s = {};
  for (const f of fenster || []) {
    const k = f.kasse || "?", x = s[k] || (s[k] = { kasse: k, fenster: 0, lebenszeichen: 0, sek_verbunden: 0, sek_standby: 0, sek_weg: 0, abbrueche: 0, standby_wechsel: 0, antwort_ms_max: null, akku_min: null, typisch: [] });
    x.fenster++; x.lebenszeichen += f.lebenszeichen || 0; x.sek_verbunden += f.sek_verbunden || 0; x.sek_standby += f.sek_standby || 0; x.sek_weg += f.sek_weg || 0;
    x.abbrueche += f.abbrueche || 0; x.standby_wechsel += f.standby_wechsel || 0;
    if (typeof f.antwort_ms_max === "number") x.antwort_ms_max = x.antwort_ms_max === null ? f.antwort_ms_max : Math.max(x.antwort_ms_max, f.antwort_ms_max);
    if (typeof f.antwort_ms_typisch === "number") x.typisch.push(f.antwort_ms_typisch);
    if (typeof f.akku_min === "number") x.akku_min = x.akku_min === null ? f.akku_min : Math.min(x.akku_min, f.akku_min);
  }
  for (const x of Object.values(s)) { const t = x.typisch.sort((a, b) => a - b), m = t.length >> 1; x.antwort_ms_typisch = t.length ? (t.length % 2 ? t[m] : Math.round((t[m - 1] + t[m]) / 2)) : null; delete x.typisch; }
  return s;
}
// Zeitachse des Tages: von der ersten bis zur letzten gemessenen Stunde (Buchungen eingeschlossen)
function kstAchse(fenster, buchungen) {
  const z = [...(fenster || []).map((f) => Date.parse(f.fenster_start)), ...(fenster || []).map((f) => Date.parse(f.fenster_start) + KST_FENSTER_MS),
    ...Object.values(buchungen || {}).flat().map((t) => Date.parse(t))].filter((x) => Number.isFinite(x));
  if (!z.length) return null;
  const h = 3600000; return { von: Math.floor(Math.min(...z) / h) * h, bis: Math.ceil(Math.max(...z) / h) * h };
}
const KST_B = 400, KST_L = 36, KST_R = 6; // Zeichenbreite (viewBox), Rand links für die Skala
const kstX = (ms, a) => KST_L + ((ms - a.von) / Math.max(1, a.bis - a.von)) * (KST_B - KST_L - KST_R);
function kstStundenAchse(a, y, hoehe) { // Stundenlinien und -zahlen (zurückhaltend)
  let t = ""; const schritt = a.bis - a.von > 10 * 3600000 ? 2 : 1;
  for (let ms = a.von, i = 0; ms <= a.bis; ms += 3600000, i++) {
    const x = kstX(ms, a).toFixed(1);
    t += `<line x1="${x}" x2="${x}" y1="${y}" y2="${y + hoehe}" stroke="currentColor" stroke-opacity=".12"/>`;
    if (i % schritt === 0) t += `<text x="${x}" y="${y + hoehe + 12}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".8">${kstUhr(ms).slice(0, 2)}</text>`;
  }
  return t;
}
// 1) Tagesleiste je Kasse: jedes Fenster anteilig grün/grau/rot, Rest „keine Daten“; darüber je Buchung ein Strich
function kstLeisteSvg(fenster, buchungen, a) {
  const H = 34; let t = `<svg viewBox="0 0 ${KST_B} ${H + 16}" class="ks-svg" role="img" aria-label="Tagesleiste: verbunden, Standby, weg und Buchungen">`;
  t += kstStundenAchse(a, 0, H);
  t += `<rect x="${KST_L}" y="12" width="${KST_B - KST_L - KST_R}" height="${H - 14}" rx="4" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 3"/>`;
  for (const f of fenster) {
    const s0 = Date.parse(f.fenster_start), x0 = kstX(s0, a), w = kstX(s0 + KST_FENSTER_MS, a) - x0; let x = x0;
    const tip = `${kstUhr(s0)}–${kstUhr(s0 + KST_FENSTER_MS)} · verbunden ${kstDauer(f.sek_verbunden)} · Standby ${kstDauer(f.sek_standby)} · weg ${kstDauer(f.sek_weg)}${f.abbrueche ? ` · ${f.abbrueche}× Abbruch` : ""}`;
    for (const art of ["verbunden", "standby", "weg"]) {
      const b = (w * (f["sek_" + art] || 0)) / 300; if (b <= 0) continue;
      t += `<rect x="${x.toFixed(2)}" y="12" width="${b.toFixed(2)}" height="${H - 14}" fill="${KST_FARBE[art]}"><title>${esc(tip)}</title></rect>`; x += b;
    }
  }
  for (const b of buchungen || []) { const x = kstX(Date.parse(b), a).toFixed(1); t += `<line x1="${x}" x2="${x}" y1="2" y2="10" stroke="currentColor" stroke-opacity=".7"/>`; }
  return t + "</svg>";
}
// 2) Antwortzeit je Kasse (logarithmisch 20 ms–10 s): Linie = typisch, Punkte = langsamste; Hilfslinien 200 ms / 1 s / 3 s
const KST_LOG = { min: 20, max: 10000 };
const kstY = (ms, oben, h) => { const v = Math.min(KST_LOG.max, Math.max(KST_LOG.min, ms)); return oben + h - ((Math.log10(v) - Math.log10(KST_LOG.min)) / (Math.log10(KST_LOG.max) - Math.log10(KST_LOG.min))) * h; };
function kstAntwortSvg(fenster, a, sw, bMax) {
  const O = 4, H = 80; let t = `<svg viewBox="0 0 ${KST_B} ${O + H + 16}" class="ks-svg" role="img" aria-label="Antwortzeit typisch und langsamste, Balken Buchungen je 5 Minuten">`;
  t += kstStundenAchse(a, O, H);
  t += kstBuchungsBalken(fenster, a, O, H, bMax);
  for (const [ms, farbe, text] of [[sw.gutMs, KST_FARBE.gut, "200 ms"], [sw.gelbMs, KST_FARBE.gelb, "1 s"], [sw.rotMs, KST_FARBE.weg, "3 s"]]) {
    const y = kstY(ms, O, H).toFixed(1);
    t += `<line x1="${KST_L}" x2="${KST_B - KST_R}" y1="${y}" y2="${y}" stroke="${farbe}" stroke-dasharray="4 3" stroke-opacity=".9"/><text x="${KST_L - 4}" y="${Number(y) + 3}" text-anchor="end" font-size="10" fill="currentColor">${text}</text>`;
  }
  let pfad = "", vorher = null;
  for (const f of fenster) {
    const s0 = Date.parse(f.fenster_start), x = kstX(s0 + KST_FENSTER_MS / 2, a);
    if (typeof f.antwort_ms_typisch !== "number") { vorher = null; continue; } // Lücke bleibt Lücke – nichts dazuerfinden
    const y = kstY(f.antwort_ms_typisch, O, H); pfad += `${vorher !== null && s0 - vorher <= KST_FENSTER_MS ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; vorher = s0;
    if (typeof f.antwort_ms_max === "number") {
      const st = kstAntwortStufe(f.antwort_ms_max, sw);
      t += `<circle cx="${x.toFixed(1)}" cy="${kstY(f.antwort_ms_max, O, H).toFixed(1)}" r="4" fill="${st === "fehlt" ? KST_FARBE.weg : st === "warn" ? KST_FARBE.gelb : "currentColor"}" fill-opacity="${st === "ok" ? ".35" : ".9"}" stroke="var(--karte2,#efe5d6)" stroke-width="1"><title>${esc(`${kstUhr(s0)}–${kstUhr(s0 + KST_FENSTER_MS)} · typisch ${kstMs(f.antwort_ms_typisch)} · langsamste ${kstMs(f.antwort_ms_max)} · ${f.antwort_anzahl || 0} Messungen${kstBuchZahl(f) === null ? "" : ` · ${kstBuchZahl(f)} Buchungen`}`)}</title></circle>`;
    }
  }
  if (pfad) t += `<path d="${pfad}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
  else t += `<text x="${(KST_B + KST_L) / 2}" y="${O + H / 2}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".8">keine Antwortzeit gemessen</text>`;
  return t + "</svg>";
}
// 6) Akku je Kasse (0–100 %, Hilfslinien 30 % / 15 % wie in der Ampel). Nur gemeldete Werte – fehlt der Akku, steht das da.
function kstAkkuSvg(fenster, a) {
  const O = 4, H = 50, y = (p) => O + H - (p / 100) * H; let t = `<svg viewBox="0 0 ${KST_B} ${O + H + 16}" class="ks-svg" role="img" aria-label="Akku niedrigster Stand je 5 Minuten">`;
  t += kstStundenAchse(a, O, H);
  for (const [p, f] of [[30, KST_FARBE.gelb], [15, KST_FARBE.weg]]) t += `<line x1="${KST_L}" x2="${KST_B - KST_R}" y1="${y(p)}" y2="${y(p)}" stroke="${f}" stroke-dasharray="4 3"/><text x="${KST_L - 4}" y="${y(p) + 3}" text-anchor="end" font-size="10" fill="currentColor">${p} %</text>`;
  t += `<text x="${KST_L - 4}" y="${y(100) + 8}" text-anchor="end" font-size="10" fill="currentColor">100 %</text>`;
  let pfad = "", vorher = null;
  for (const f of fenster) {
    const s0 = Date.parse(f.fenster_start); if (typeof f.akku_min !== "number") { vorher = null; continue; }
    const x = kstX(s0 + KST_FENSTER_MS / 2, a); pfad += `${vorher !== null && s0 - vorher <= KST_FENSTER_MS ? "L" : "M"}${x.toFixed(1)} ${y(f.akku_min).toFixed(1)}`; vorher = s0;
    t += `<circle cx="${x.toFixed(1)}" cy="${y(f.akku_min).toFixed(1)}" r="6" fill="transparent"><title>${esc(`${kstUhr(s0)}: Akku ${f.akku_min} %`)}</title></circle>`;
  }
  t += pfad ? `<path d="${pfad}" fill="none" stroke="currentColor" stroke-width="2"/>` : `<text x="${(KST_B + KST_L) / 2}" y="${O + H / 2 + 4}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".75">Akku unbekannt – das Tablet meldet ihn nicht</text>`;
  return t + "</svg>";
}
// 3) „Verbindung weg“ gegen „Bildschirm dunkel“ je Kasse: Dauer als Balken, Anzahl als Text (eine Achse: Minuten)
function kstBalkenHtml(summen) {
  const l = Object.values(summen), max = Math.max(1, ...l.map((s) => Math.max(s.sek_weg, s.sek_standby)));
  const balken = (sek, farbe) => `<span class="ks-bk"><span style="width:${Math.max(sek > 0 ? 2 : 0, (sek / max) * 100).toFixed(1)}%;background:${farbe}"></span></span>`;
  return `<div class="ks-balken">${l.map((s) => `<div><b>${esc(klKasseName(s.kasse))}</b>
    <span class="ks-bz">🔴 weg ${balken(s.sek_weg, KST_FARBE.weg)}<small>${s.abbrueche}× · ${kstDauer(s.sek_weg)}</small></span>
    <span class="ks-bz">🌙 dunkel ${balken(s.sek_standby, KST_FARBE.standby)}<small>${s.standby_wechsel}× · ${kstDauer(s.sek_standby)}</small></span></div>`).join("")}</div>`;
}
// 4) + Tabelle: Kennzahlen je Kasse (zugleich die Tabellenansicht aller Grafiken)
function kstTabelleHtml(summen, sw) {
  const sym = { ok: "✅", warn: "⚠️", fehlt: "❌" };
  return `<div class="ks-tab"><table><thead><tr><th>Kasse</th><th>Verfügbar</th><th>verbunden</th><th>Standby</th><th>weg</th><th>Antwort typisch / langsamste</th><th>Akku min.</th></tr></thead><tbody>
    ${Object.values(summen).map((s) => { const v = kstVerfuegbar(s), st = kstAntwortStufe(s.antwort_ms_typisch, sw), stm = kstAntwortStufe(s.antwort_ms_max, sw);
      return `<tr><td><b>${esc(klKasseName(s.kasse))}</b></td><td>${v === null ? "– (keine Daten)" : `${v >= 99 ? "✅" : v >= 95 ? "⚠️" : "❌"} ${v.toLocaleString("de-DE")} %`}</td>
        <td>${kstDauer(s.sek_verbunden)}</td><td>${kstDauer(s.sek_standby)} (${s.standby_wechsel}×)</td><td>${kstDauer(s.sek_weg)} (${s.abbrueche}×)</td>
        <td>${st ? sym[st] : "❔"} ${kstMs(s.antwort_ms_typisch)} / ${stm ? sym[stm] : ""} ${kstMs(s.antwort_ms_max)}</td><td>${typeof s.akku_min === "number" ? `${s.akku_min < 15 ? "❌" : s.akku_min < 30 ? "⚠️" : "🔋"} ${s.akku_min} %` : "unbekannt"}</td></tr>`; }).join("")}
  </tbody></table></div>`;
}
// 5) Markttage im Vergleich (Tagessummen der ganzen Saison): je Tag und Kasse Verfügbarkeit als kleiner Balken, Abbrüche, Antwortzeit
function kstTageHtml(tage, sw) {
  const nachTag = {}; for (const t of tage || []) (nachTag[t.tag] || (nachTag[t.tag] = [])).push(t);
  const liste = Object.keys(nachTag).sort().reverse().slice(0, 30);
  if (!liste.length) return '<p class="hinweis">Noch keine Markttage gespeichert.</p>';
  return `<div class="ks-tab"><table><thead><tr><th>Tag</th><th>Kasse</th><th>Verfügbar</th><th>Abbrüche</th><th>Standby</th><th>Antwort typ. / max.</th><th>Akku min.</th></tr></thead><tbody>
    ${liste.map((tag) => nachTag[tag].sort((a, b) => String(a.kasse).localeCompare(String(b.kasse))).map((s, i) => { const v = kstVerfuegbar(s);
      return `<tr${i ? "" : ' class="ks-neu"'}><td>${i ? "" : esc(klDatum(tag))}</td><td>${esc(klKasseName(s.kasse))}</td>
        <td>${v === null ? "–" : `<span class="ks-mini"><span style="width:${v}%;background:${v >= 99 ? KST_FARBE.verbunden : v >= 95 ? KST_FARBE.gelb : KST_FARBE.weg}"></span></span> ${v.toLocaleString("de-DE")} %`}</td>
        <td>${s.abbrueche || 0}× · ${kstDauer(s.sek_weg)}</td><td>${s.standby_wechsel || 0}× · ${kstDauer(s.sek_standby)}</td>
        <td>${kstMs(s.antwort_ms_typisch)} / ${kstMs(s.antwort_ms_max)}${kstAntwortStufe(s.antwort_ms_max, sw) === "fehlt" ? " ❌" : kstAntwortStufe(s.antwort_ms_max, sw) === "warn" ? " ⚠️" : ""}</td>
        <td>${typeof s.akku_min === "number" ? `${s.akku_min} %` : "unbekannt"}</td></tr>`; }).join("")).join("")}
  </tbody></table></div>`;
}
// ==== KICC-F-118 KC-CLUB-KASSEN-AUSLASTUNG (12.12.2026, Wunsch Hansi nach dem 11.12.: Spitzen 90 s um 12 Uhr und 105 s um 17 Uhr, im Hauptbetrieb 18–19 Uhr unter 2,2 s) ====
// Auslastung neben der Antwortzeit: Buchungen je 5-Minuten-Fenster (nur die Anzahl, vom Mini-PC gezählt, Spalte buchungen), langsame Momente, Tages-Fazit.
// null = Buchungszahl unbekannt (Mini-PC noch ohne Zählung) – nie 0, nie grün (Regel 11).
const kstBuchZahl = (f) => (typeof f?.buchungen === "number" && Number.isFinite(f.buchungen) ? f.buchungen : null);
const kstBuchMax = (fenster) => { const l = (fenster || []).map(kstBuchZahl).filter((x) => x !== null); return l.length ? Math.max(...l) : null; };
// „Viel Betrieb“ misst sich am eigenen Tag: mindestens halb so viele Buchungen wie das stärkste Fenster (alle Kassen), mindestens 3 je 5 Min.
const KST_VIEL = { anteil: 0.5, mindestens: 3 };
function kstVielGrenze(fenster) { const m = kstBuchMax(fenster); return m === null ? null : Math.max(KST_VIEL.mindestens, Math.ceil(m * KST_VIEL.anteil)); }
// Langsamer Moment: Spitzen-Antwortzeit ab Rot (3 s) oder Zeit „weg“ im Fenster
const kstLangsam = (f, sw) => kstAntwortStufe(f.antwort_ms_max, sw) === "fehlt" || (f.sek_weg || 0) > 0;
// Balken im Antwortzeit-Diagramm: Höhe = Buchungen im Verhältnis zum stärksten Fenster des Tages (bMax, alle Kassen gleich skaliert)
function kstBuchungsBalken(fenster, a, O, H, bMax) {
  const max = typeof bMax === "number" && bMax > 0 ? bMax : kstBuchMax(fenster) || 0; let t = "", bekannt = 0;
  for (const f of fenster) {
    const n = kstBuchZahl(f); if (n === null) continue; bekannt++; if (!n || !max) continue;
    const s0 = Date.parse(f.fenster_start), x0 = kstX(s0, a), w = kstX(s0 + KST_FENSTER_MS, a) - x0, h = (n / max) * H * 0.9;
    t += `<rect x="${(x0 + w * 0.1).toFixed(2)}" y="${(O + H - h).toFixed(1)}" width="${(w * 0.8).toFixed(2)}" height="${h.toFixed(1)}" fill="currentColor" fill-opacity=".16"><title>${esc(`${kstUhr(s0)}–${kstUhr(s0 + KST_FENSTER_MS)} · ${n} Buchungen`)}</title></rect>`;
  }
  if (!fenster.length) return t;
  const text = !bekannt ? "Buchungszahl unbekannt" : max ? `▮ Buchungen je 5 Min. (höchstens ${max})` : "▮ keine Buchungen";
  return t + `<text x="${KST_L + 3}" y="${O + 9}" font-size="9" fill="currentColor" fill-opacity=".7">${text}</text>`;
}
// Liste „Langsame Momente“: jedes Fenster mit Spitze ab 3 s oder Zeit „weg“ – Uhrzeit, Kasse, Spitze, weg, Buchungen, Betrieb
function kstLangsamHtml(fenster, sw) {
  const grenze = kstVielGrenze(fenster);
  const l = (fenster || []).filter((f) => kstLangsam(f, sw)).sort((x, y) => String(x.fenster_start).localeCompare(String(y.fenster_start)) || String(x.kasse).localeCompare(String(y.kasse)));
  if (!l.length) return `<p class="hinweis ks-hinweis">Keine langsamen Momente gemessen (keine Spitze ab ${kstMs(sw.rotMs)}, keine Zeit „weg“).</p>`;
  return `<div class="ks-tab"><table data-kslangsam="${l.length}"><thead><tr><th>Uhrzeit</th><th>Kasse</th><th>Spitze</th><th>weg</th><th>Buchungen</th><th>Betrieb</th></tr></thead><tbody>
    ${l.map((f) => { const s0 = Date.parse(f.fenster_start), n = kstBuchZahl(f), st = kstAntwortStufe(f.antwort_ms_max, sw);
      return `<tr><td>${kstUhr(s0)}–${kstUhr(s0 + KST_FENSTER_MS)}</td><td>${esc(klKasseName(f.kasse))}</td><td>${st === "fehlt" ? "❌" : st === "warn" ? "⚠️" : ""} ${kstMs(f.antwort_ms_max)}</td>
        <td>${f.sek_weg ? `🔴 ${kstDauer(f.sek_weg)}${f.abbrueche ? ` (${f.abbrueche}×)` : ""}` : "–"}</td><td>${n === null ? "unbekannt" : n}</td>
        <td>${n === null || grenze === null ? "❔ unbekannt" : n >= grenze ? "viel" : "wenig"}</td></tr>`; }).join("")}
  </tbody></table></div>`;
}
// Tages-Fazit als Ampel. gut (grün) = schnell; last (gelb) = langsam nur bei viel Betrieb → Auslastung;
// technik (rot) = langsam auch ohne viel Betrieb → WLAN oder Mini-PC prüfen; unbekannt (grau) – nie grün ohne Messung und Buchungszahl.
const KST_FAZIT = { gut: ["🟢", "#0aac23"], last: ["🟡", "#b86e00"], technik: ["🔴", "#dc3c3d"], unbekannt: ["⚪", "#9a9a9a"] };
function kstFazit(fenster, sw) {
  const fz = (stufe, text, detail = "") => ({ stufe, text, detail });
  const l = fenster || [];
  if (!l.length) return fz("unbekannt", "keine Werte – keine Aussage");
  const grenze = kstVielGrenze(l), langsam = l.filter((f) => kstLangsam(f, sw));
  if (grenze === null) return fz("unbekannt", "Buchungszahl unbekannt – keine Aussage", "Der Mini-PC hat für diesen Tag keine Buchungen je 5 Min. gezählt (Update fehlt oder Tag vor dem Update).");
  const zahl = (n, e, m) => `${n} ${n === 1 ? e : m}`;
  if (!langsam.length) {
    const gemessen = l.filter((f) => typeof f.antwort_ms_max === "number");
    if (!gemessen.length) return fz("unbekannt", "keine Antwortzeit gemessen – keine Aussage");
    const spitze = Math.max(...gemessen.map((f) => f.antwort_ms_max)), viel = gemessen.filter((f) => (kstBuchZahl(f) ?? -1) >= grenze);
    return viel.length ? fz("gut", "schnell auch bei Stoßbetrieb", `Spitze höchstens ${kstMs(spitze)}, auch bei bis zu ${Math.max(...viel.map(kstBuchZahl))} Buchungen je 5 Min. und Kasse.`)
      : fz("gut", "schnell – an diesem Tag ohne Stoßbetrieb", `Spitze höchstens ${kstMs(spitze)}; kein Fenster mit ${grenze} oder mehr Buchungen.`);
  }
  const ruhig = langsam.filter((f) => kstBuchZahl(f) !== null && kstBuchZahl(f) < grenze), voll = langsam.filter((f) => (kstBuchZahl(f) ?? -1) >= grenze), offen = langsam.length - ruhig.length - voll.length;
  const teile = [ruhig.length ? `${zahl(ruhig.length, "langsamer Moment", "langsame Momente")} bei wenig Betrieb` : "", voll.length ? `${voll.length} bei viel Betrieb` : "", offen ? `${offen} ohne Buchungszahl` : ""].filter(Boolean);
  const detail = `${teile.join(", ")} (viel Betrieb = ab ${grenze} Buchungen je 5 Min.).`;
  if (ruhig.length) return fz("technik", "langsam ohne viel Betrieb → WLAN oder Mini-PC prüfen", detail);
  if (voll.length) return fz("last", "langsam bei viel Betrieb → Auslastung", detail);
  return fz("unbekannt", "langsam, Buchungszahl unbekannt – keine Aussage zur Ursache", detail);
}
function kstFazitHtml(fz) {
  const [sym, farbe] = KST_FAZIT[fz.stufe] || KST_FAZIT.unbekannt;
  return `<p class="ks-fazit" data-ksfazit="${fz.stufe}" style="margin:0 0 8px;padding:6px 10px;border-left:6px solid ${farbe};border-radius:8px;background:var(--karte2,#efe5d6)">${sym} <b>Tages-Fazit: ${esc(fz.text)}</b>${fz.detail ? `<br><small>${esc(fz.detail)}</small>` : ""}</p>`;
}
// ==== Ende KC-CLUB-KASSEN-AUSLASTUNG-Block (geteilt mit dem PC-Manager) ====
function kstHtml() {
  const d = KST.daten;
  const tagWahl = `<div class="ks-tagwahl"><button type="button" class="knopf klein" data-kstag="-1" aria-label="Vortag">‹</button>
    <input type="date" data-ksdatum value="${esc(KST.tag || "")}" max="${esc(d?.heute || KL.tag || "")}" aria-label="Tag">
    <button type="button" class="knopf klein" data-kstag="1" aria-label="Folgetag" ${d && KST.tag >= d.heute ? "disabled" : ""}>›</button>
    <button type="button" class="knopf klein" data-ksneu="1">↻</button></div>`;
  if (!d) return tagWahl + (KST.fehler ? `<p class="hinweis">⚠️ ${esc(KST.fehler)}</p>` : '<p class="hinweis">⏳ Statistik wird geladen …</p>');
  const sw = d.schwellen || { gutMs: 200, gelbMs: 1000, rotMs: 3000 };
  const kassen = [...new Set([...(d.fenster || []).map((f) => f.kasse), ...Object.entries(d.buchungen || {}).filter(([, l]) => l?.length).map(([k]) => k)])].filter(Boolean).sort();
  const summen = kstSumme(d.fenster), a = kstAchse(d.fenster, d.buchungen);
  const alt = d.tag === d.heute && d.stand_zeit && klMin(d.stand_zeit) > 15; // Brücke lädt alle 5 Min. hoch
  const kopf = `<p class="hinweis" style="margin:0 0 6px"><small>${KST.fehler ? `⚠️ Letzter Abruf fehlgeschlagen (${esc(KST.fehler)}) · ` : ""}${d.stand?.name ? esc(d.stand.name) + " · " : ""}5-Minuten-Werte vom Mini-PC${d.stand_zeit ? ` · Stand ${esc(klUhr(d.stand_zeit).slice(0, 5))}` : ""}${alt ? " · ⚠️ <b>veraltet</b>" : ""} · nur Technik, keine Beträge</small></p>`;
  if (d.fehlt) return tagWahl + kopf + '<p class="hinweis">ℹ️ Die Statistik ist auf dem Server noch nicht eingerichtet (Datenbank-Erweiterung aus dem Kassen-Update fehlt). Bis dahin gibt es keine Werte – das ist kein Fehler am Stand.</p>';
  const legende = `<p class="ks-leg"><span><i style="background:${KST_FARBE.verbunden}"></i>verbunden</span><span><i style="background:${KST_FARBE.standby}"></i>🌙 Standby (Bildschirm aus)</span><span><i style="background:${KST_FARBE.weg}"></i>🔴 Verbindung weg</span><span><i class="ks-leer"></i>keine Daten</span><span>│ Strich oben = Buchung</span></p>`;
  const zeilen = (titel, zeichne) => kassen.map((k) => `<div class="ks-zeile"><b>${esc(klKasseName(k))}</b>${zeichne(k)}</div>`).join("");
  const nur = (k) => (d.fenster || []).filter((f) => f.kasse === k);
  const bMax = kstBuchMax(d.fenster);
  return tagWahl + kopf + (!a ? '<p class="hinweis">Für diesen Tag gibt es keine Werte vom Mini-PC.</p>' : `
    ${kstFazitHtml(kstFazit(d.fenster, sw))}
    <h4 class="kl-h">📊 Überblick ${esc(klDatum(d.tag))}</h4>${kstTabelleHtml(summen, sw)}
    <p class="hinweis" style="margin:2px 0 0"><small>Verfügbar = verbunden + Standby im Verhältnis zur gemessenen Zeit (Standby ist kein Ausfall). Antwortzeit: bis ${kstMs(sw.gutMs)} gut, ⚠️ ab ${kstMs(sw.gelbMs)}, ❌ ab ${kstMs(sw.rotMs)}.</small></p>
    <h4 class="kl-h">🕒 Tagesleiste</h4>${legende}${zeilen("leiste", (k) => kstLeisteSvg(nur(k), (d.buchungen || {})[k], a))}
    <h4 class="kl-h">⏱️ Antwortzeit (Linie typisch, Punkte langsamste) und Buchungen (Balken je 5 Min.)</h4>${zeilen("antwort", (k) => kstAntwortSvg(nur(k), a, sw, bMax))}
    <h4 class="kl-h">🐢 Langsame Momente (Spitze ab ${kstMs(sw.rotMs)} oder Zeit „weg“)</h4>${kstLangsamHtml(d.fenster, sw)}
    <h4 class="kl-h">🔴 Verbindung weg ↔ 🌙 Bildschirm dunkel</h4>${kstBalkenHtml(summen)}
    <h4 class="kl-h">🔋 Akku (niedrigster Stand je 5 Min.)</h4>${zeilen("akku", (k) => kstAkkuSvg(nur(k), a))}
    ${d.voll?.buchungen ? '<p class="hinweis"><small>⚠️ Sehr viele Buchungen – nicht alle Striche gezeichnet.</small></p>' : ""}`) + `
    <h4 class="kl-h">📅 Markttage im Vergleich</h4>${kstTageHtml(d.tage, sw)}
    <p class="hinweis"><small>Die Tablets messen die Antwortzeit des Mini-PCs auf ihr Lebenszeichen (WLAN-Stärke kann ein Browser nicht lesen). Länger als 30 Min. „weg“ oder 4 Std. Standby zählt nicht mehr (Feierabend) – dann steht „keine Daten“. Werte der 5-Min.-Fenster 90 Tage, Tagessummen die ganze Saison.</small></p>
    <style>#klBlatt .ks-svg{width:100%;height:auto;display:block;color:var(--text,#2b1a1c)}#klBlatt .ks-zeile{padding:4px 6px;margin:0 0 4px;border-radius:10px;background:var(--karte2,#efe5d6)}
      #klBlatt .ks-leg{display:flex;flex-wrap:wrap;gap:4px 12px;margin:0 0 4px;font-size:.85rem}#klBlatt .ks-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}
      #klBlatt .ks-leer{outline:1px dashed currentColor}#klBlatt .ks-tab{overflow-x:auto}#klBlatt .ks-tab table{border-collapse:collapse;font-size:.85rem;width:100%}
      #klBlatt .ks-tab th,#klBlatt .ks-tab td{padding:4px 6px;text-align:left;white-space:nowrap;border-bottom:1px solid var(--rand,#bfb3a3)}#klBlatt .ks-neu td{border-top:2px solid var(--rand,#bfb3a3)}
      #klBlatt .ks-mini,#klBlatt .ks-bk{display:inline-block;width:60px;height:8px;border-radius:4px;background:var(--rand,#d8cbb8);vertical-align:middle;overflow:hidden}#klBlatt .ks-mini span,#klBlatt .ks-bk span{display:block;height:100%;border-radius:4px}
      #klBlatt .ks-bk{width:120px}#klBlatt .ks-balken{display:grid;gap:6px}#klBlatt .ks-balken>div{display:flex;flex-direction:column;gap:2px;padding:6px 8px;border-radius:10px;background:var(--karte2,#efe5d6)}
      #klBlatt .ks-bz{display:flex;gap:6px;align-items:center}#klBlatt .ks-tagwahl{display:flex;gap:6px;align-items:center;margin:0 0 6px}</style>`;
}
const kstTagPlus = (tag, n) => { const [y, m, d] = tag.split("-").map(Number); const x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };
async function kstLaden(tag) {
  if (KST.laedt) return; KST.laedt = true;
  if (tag) { KST.tag = tag; KST.daten = null; }
  try { const r = await api("kassen_statistik", KST.tag ? { tag: KST.tag } : {}, { warten: !KST.daten }); KST.daten = r; KST.tag = r.tag; KST.geholt = Date.now(); KST.fehler = ""; }
  catch (e) { KST.fehler = e?.message || "Statistik gerade nicht abrufbar."; }
  finally { KST.laedt = false; }
  klZeichnen();
}
function kstBinden(f) {
  f.querySelectorAll("[data-kstag]").forEach((b) => b.addEventListener("click", () => { if (KST.tag) kstLaden(kstTagPlus(KST.tag, Number(b.dataset.kstag))); }));
  f.querySelector("[data-ksdatum]")?.addEventListener("change", (ev) => { if (/^\d{4}-\d{2}-\d{2}$/.test(ev.target.value)) kstLaden(ev.target.value); });
  f.querySelector("[data-ksneu]")?.addEventListener("click", () => kstLaden());
}
const klReiterHtml = () => `<div class="knoepfe kl-reiter" role="tablist" style="margin:0 0 8px">${[["live", "🧾 Live"], ["statistik", "📈 Statistik"]]
  .map(([r, t]) => `<button type="button" role="tab" class="knopf klein${KL.reiter === r ? " haupt" : ""}" aria-selected="${KL.reiter === r}" data-klreiter="${r}">${t}</button>`).join("")}</div>`;
function klReiterWechseln(r) { KL.reiter = r; klZeichnen(); if (r === "statistik" && (!KST.daten || Date.now() - KST.geholt > KST_TAKT_MS)) kstLaden(KST.tag || ""); }
// ==== Ende KC-CLUB-KASSEN-STATISTIK ====
