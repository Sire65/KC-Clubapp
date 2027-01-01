// KC-CLUB-STATUS-PLAN (Wunsch Hansi 1.1.2027: „Mein Status zeitgesteuert. Z. B. ab 17 Uhr verfügbar, von 8 bis 17 Uhr beschäftigt … tageweise, z. B.
// Montag als Samstag oder Wochenende, oder von–bis Urlaub oder krank oder Abwesenheit“ – „Ja, so bauen, andere sollen jeweils den Status sehen“).
// Rein (ohne Datenbank/Netz) – tests/status-plan.test.mjs. Der Plan liegt in kc_club_person_einstellung („status_plan“); der gültige Status wird in
// dem Moment ausgerechnet, in dem jemand nachschaut (statusMap in index.ts) – es läuft kein Zeitschalter, der ausfallen könnte.
// Alle Zeiten sind Wanduhr-Zeiten in Deutschland als Text „JJJJ-MM-TT HH:MM:SS“ (lassen sich als Text vergleichen).
// Reihenfolge: von Hand gesetzt (gilt bis zur nächsten Änderung im Plan; Urlaub/krank/abwesend mit „bis“ gilt bis zu diesem Tag)
//   → Zeitraum → Ausnahme-Tag („Montag wie Samstag“) / Feiertag wie Sonntag → Wochenplan → Grundstatus.
export const SP = { wocheMax: 12, zeitMax: 12, ausnMax: 20, hinweisMax: 120 };
export const SP_STATUS = ["verfuegbar", "beschaeftigt", "urlaub", "krank", "abwesend"];
const HM = /^([01]\d|2[0-3]):[0-5]\d$/, TAG = /^\d{4}-\d{2}-\d{2}$/;
const fmt = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
export const spWand = (d = new Date()) => fmt.format(d).replace(",", "");
const alsZeit = (wand) => Date.parse(wand.replace(" ", "T") + "Z"), alsWand = (ms) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");
const tagPlus = (tag, n) => alsWand(alsZeit(tag + " 12:00:00") + n * 86400000).slice(0, 10);
export const spWochentag = (tag) => new Date(tag + "T12:00:00Z").getUTCDay() || 7; // 1 = Mo … 7 = So
function ostern(j) { const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
  i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), t = ((h + l - 7 * m + 114) % 31) + 1;
  return `${j}-${String(mo).padStart(2, "0")}-${String(t).padStart(2, "0")}`; }
// gesetzliche Feiertage in NRW – gleiche Liste wie feiertageNRW() in app.js
export function spFeiertag(tag) {
  const j = Number(tag.slice(0, 4)), o = ostern(j);
  return [`${j}-01-01`, tagPlus(o, -2), tagPlus(o, 1), `${j}-05-01`, tagPlus(o, 39), tagPlus(o, 50), tagPlus(o, 60), `${j}-10-03`, `${j}-11-01`, `${j}-12-25`, `${j}-12-26`].includes(tag);
}
const text = (x) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, SP.hinweisMax);
// Eingabe prüfen und in die gespeicherte Form bringen; wirft Error mit einem Satz für das Mitglied. heute = „JJJJ-MM-TT“ (Abgelaufenes fällt weg).
export function spPruefen(w, heute, jetztWand) {
  if (!w || typeof w !== "object") throw new Error("Der Zeitplan ist unvollständig.");
  const status = (s, nur = SP_STATUS) => { if (!nur.includes(s)) throw new Error("Unbekannter Status im Zeitplan."); return s; };
  const woche = (Array.isArray(w.woche) ? w.woche : []).map((x) => {
    const tage = [...new Set((Array.isArray(x?.tage) ? x.tage : []).map(Number).filter((t) => Number.isInteger(t) && t >= 1 && t <= 7))].sort();
    if (!tage.length) throw new Error("Bitte mindestens einen Wochentag wählen.");
    const ganz = x.ganz === true;
    if (!ganz && (!HM.test(String(x.von)) || !HM.test(String(x.bis)) || !(x.von < x.bis))) throw new Error("Bitte eine gültige Zeit wählen – „von“ muss vor „bis“ liegen.");
    return { tage, ganz, von: ganz ? null : x.von, bis: ganz ? null : x.bis, status: status(x.status), hinweis: text(x.hinweis) || null };
  });
  const zeit = (Array.isArray(w.zeit) ? w.zeit : []).map((x) => {
    if (!TAG.test(String(x?.von)) || !TAG.test(String(x?.bis)) || x.von > x.bis) throw new Error("Bitte ein gültiges Datum wählen – „von“ darf nicht nach „bis“ liegen.");
    return { von: x.von, bis: x.bis, status: status(x.status, ["urlaub", "krank", "abwesend", "beschaeftigt"]), hinweis: text(x.hinweis) || null };
  }).filter((x) => x.bis >= heute).sort((a, b) => (a.von < b.von ? -1 : 1));
  const ausn = (Array.isArray(w.ausn) ? w.ausn : []).map((x) => {
    const wie = Number(x?.wie); if (!TAG.test(String(x?.datum)) || !Number.isInteger(wie) || wie < 1 || wie > 7) throw new Error("Bitte für die Ausnahme ein Datum und einen Wochentag wählen.");
    return { datum: x.datum, wie };
  }).filter((x) => x.datum >= heute).sort((a, b) => (a.datum < b.datum ? -1 : 1));
  if (woche.length > SP.wocheMax || zeit.length > SP.zeitMax || ausn.length > SP.ausnMax) throw new Error("Das sind zu viele Einträge im Zeitplan.");
  if (new Set(ausn.map((x) => x.datum)).size !== ausn.length) throw new Error("Für einen Tag gibt es schon eine Ausnahme.");
  return { an: w.an === true, grund: status(w.grund || "verfuegbar", ["verfuegbar", "beschaeftigt"]), feiertag: w.feiertag === true, woche, zeit, ausn, seit: jetztWand };
}
// Was sagt der Plan zu diesem Zeitpunkt? null = keine Zeile trifft (dann Grundstatus)
export function spLage(plan, wand) {
  const tag = wand.slice(0, 10), hm = wand.slice(11, 16);
  const z = (plan.zeit || []).find((x) => x.von <= tag && tag <= x.bis);
  if (z) return { art: "zeit", status: z.status, hinweis: z.hinweis, bis: z.bis, uhr: null, k: `z:${z.von}:${z.bis}:${z.status}` };
  const a = (plan.ausn || []).find((x) => x.datum === tag), w = a ? a.wie : plan.feiertag && spFeiertag(tag) ? 7 : spWochentag(tag);
  const i = (plan.woche || []).findIndex((x) => x.tage.includes(w) && (x.ganz || (x.von <= hm && hm < x.bis)));
  if (i < 0) return null;
  const l = plan.woche[i];
  return { art: "woche", status: l.status, hinweis: l.hinweis, bis: null, uhr: l.ganz ? null : l.bis, k: `w:${i}` };
}
// Wann hat der Plan zuletzt etwas geändert? (jüngste Stelle ≤ jetzt, an der vorher etwas anderes galt; sonst der Zeitpunkt des Speicherns)
export function spGrenze(plan, wand) {
  const k = (w) => spLage(plan, w)?.k || "-", tag = wand.slice(0, 10), kand = new Set();
  for (let n = 0; n <= 8; n++) { const t = tagPlus(tag, -n); kand.add(t + " 00:00:00");
    for (const l of plan.woche || []) if (!l.ganz) { kand.add(`${t} ${l.von}:00`); kand.add(`${t} ${l.bis}:00`); } }
  for (const z of plan.zeit || []) { kand.add(z.von + " 00:00:00"); kand.add(tagPlus(z.bis, 1) + " 00:00:00"); }
  const seit = plan.seit || "";
  for (const c of [...kand].filter((c) => c <= wand && c > seit).sort().reverse()) if (k(c) !== k(alsWand(alsZeit(c) - 60000))) return c;
  return seit;
}
// Wann ändert der Plan das nächste Mal etwas? (für die eigene Anzeige: dann lädt die App den Status neu) – null = in den nächsten 8 Tagen nichts
export function spNaechste(plan, wand) {
  const k = (w) => spLage(plan, w)?.k || "-", tag = wand.slice(0, 10), kand = new Set();
  for (let n = 0; n <= 8; n++) { const t = tagPlus(tag, n); kand.add(t + " 00:00:00");
    for (const l of plan.woche || []) if (!l.ganz) { kand.add(`${t} ${l.von}:00`); kand.add(`${t} ${l.bis}:00`); } }
  for (const z of plan.zeit || []) { kand.add(z.von + " 00:00:00"); kand.add(tagPlus(z.bis, 1) + " 00:00:00"); }
  for (const c of [...kand].filter((c) => c > wand).sort()) if (k(c) !== k(alsWand(alsZeit(c) - 60000))) return c;
  return null;
}
// hand: { status, hinweis, bis, wand } (Zeile „von Hand“, wand = wann gesetzt) oder null · null zurück = die Hand-Zeile gilt wie bisher
export function spWirksam(plan, hand, wand) {
  if (!plan?.an) return null;
  const heute = wand.slice(0, 10), h = hand && !(hand.bis && hand.bis < heute) ? hand : null;
  if (h && h.bis && ["urlaub", "krank", "abwesend"].includes(h.status)) return null; // von Hand mit Enddatum = wie ein Zeitraum
  if (h && h.wand > spGrenze(plan, wand)) return null; // von Hand umgestellt – gilt bis zur nächsten Änderung im Plan
  const l = spLage(plan, wand);
  return l ? { status: l.status, hinweis: l.hinweis, bis: l.bis, uhr: l.uhr, plan: l.art } : { status: plan.grund || "verfuegbar", hinweis: null, bis: null, plan: "grund" };
}
