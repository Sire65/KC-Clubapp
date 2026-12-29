// KC-CLUB-ORT (4.180.0, Wunsch Hansi 26.12.2026 „Geofencing in die Club App … Clubtreffen z. B. bei Anne, dann anwesend anzeigen in Clubabend und im Protokoll“):
// Regeln für „bin ich am Ort?“. Rein (ohne Datenbank/Netz) – tests/ort.test.mjs. Der Standort eines Mitglieds wird nie gespeichert oder protokolliert.
// Gleich halten mit ortMeterC/ortNahC in app.js (der Test rechnet beide gegeneinander).
import { dsMeter } from "./dienst-stempel.js";

export const ORT = { radiusMin: 30, radiusM: 150, genauMax: 300, genauSetzenMax: 100, zugabeMax: 100, punkteMax: 30 };
const zahl = (x) => typeof x === "number" && Number.isFinite(x);
export const ortPosOk = (p) => !!p && zahl(p.lat) && zahl(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && !(p.lat === 0 && p.lon === 0);

// "ja" | "nein" | "ungenau" (Handy weiß es selbst nicht genau genug) | null (kein Standort / kein Punkt)
export function ortNah(pos, punkt) {
  if (!ortPosOk(pos) || !ortPosOk(punkt)) return null;
  const genau = zahl(pos.genau) && pos.genau >= 0 ? pos.genau : ORT.genauMax + 1; // ohne Angabe zählt es als ungenau
  if (genau > ORT.genauMax) return "ungenau";
  // KC-CLUB-ORT-GENAU (Fund Hansi 28.12.2026: am Roggenmarkt, 101 m vom Stand, galt er als „am Stand“): bei einem klein gestellten Umkreis (unter 100 m) ist
  // die Zugabe für ungenaues GPS höchstens der halbe Umkreis; ab 100 m bleibt es bei höchstens ORT.zugabeMax.
  const r = punkt.radius || ORT.radiusM;
  return dsMeter(pos, punkt) <= r + Math.min(genau, r < 100 ? r / 2 : ORT.zugabeMax) ? "ja" : "nein";
}

// Unter welchem Schlüssel wird der Treffpunkt gemerkt? Steht ein Ort am Termin, gilt der Ort – sonst der Gastgeber („bei Anne“) – sonst nur dieser Termin.
export function ortSchluessel(t) {
  const ort = String(t?.ort || "").toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim().slice(0, 120);
  return ort ? "o:" + ort : t?.gastgeber_person_id ? "p:" + t.gastgeber_person_id : "t:" + t?.id;
}
// Punkte: { [schluessel]: { lat, lon, am } } – höchstens punkteMax, die ältesten fallen weg
export function ortPunkteSetzen(alt, schluessel, punkt) {
  const l = Object.entries(alt || {}).filter(([k, v]) => k !== schluessel && ortPosOk(v));
  if (punkt) l.push([schluessel, punkt]);
  return Object.fromEntries(l.sort((a, b) => String(a[1].am || "").localeCompare(String(b[1].am || ""))).slice(-ORT.punkteMax));
}
// Protokoll speichern, während jemand am Ort eincheckt: wer seit dem Öffnen des Formulars dazukam (nicht in „bekannt“), bleibt drin.
// Ohne „bekannt“ (alte App) gilt wie bisher genau die gesendete Liste.
export function ortAnwesendMischen(gesendet, bekannt, gespeichert) {
  if (!Array.isArray(bekannt)) return [...gesendet];
  const b = new Set(bekannt.map(String));
  return [...new Set([...gesendet, ...(gespeichert || []).filter((id) => !b.has(id))])];
}

// ---------- 4.181.0 KC-CLUB-ORTE-TABELLE (Wunsch Hansi 26.12.2026 „bestimmte Orte vorher in einer Tabelle festlegen, dort auch die Koordinaten“) ----------
// Eine Tabelle für alle Orte (kc_club_konfig „dienst_orte“); die Art bestimmt, was die App dort anbietet. Zeilen ohne Art (vor 4.181.0) sind Dienst-Orte.
// Ohne Koordinaten bleibt eine Zeile stehen („fehlen noch“), wirkt aber nirgends. dienst und kochen zählen beim Stempeln als „vor Ort“.
export const ORT_ARTEN = { dienst: 300, kochen: 300, einkauf: 200, treffen: 150 }; // Art → üblicher Umkreis in m
export const ORT_TABELLE_MAX = 30;
const text = (x, n) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const rund = (x) => Math.round(x * 1e5) / 1e5;
export function ortZeile(neu, alt, id) {
  const art = Object.hasOwn(ORT_ARTEN, neu?.art) ? neu.art : alt?.art || "dienst", hat = (k) => neu?.[k] !== undefined;
  const pos = hat("lat") || hat("lon") ? { lat: neu.lat, lon: neu.lon } : { lat: alt?.lat, lon: alt?.lon };
  const z = { id: alt?.id || id, name: text(hat("name") ? neu.name : alt?.name, 40) || "Ort", art,
    radius: Math.max(ORT.radiusMin, Math.min(1000, Math.round(Number(neu?.radius) || alt?.radius || ORT_ARTEN[art]))), aktiv: hat("aktiv") ? neu.aktiv !== false : alt?.aktiv !== false };
  if (ortPosOk(pos)) Object.assign(z, { lat: rund(pos.lat), lon: rund(pos.lon) });
  const wort = art === "treffen" ? text(hat("wort") ? neu.wort : alt?.wort, 40) : ""; if (wort) z.wort = wort;
  return z;
}
export const ortZeilen = (roh) => (Array.isArray(roh) ? roh : []).filter((o) => o && typeof o === "object").map((o, i) => ortZeile({}, o, "o" + i + "-" + text(o.name, 40)));
export const ortWirksam = (orte, ...arten) => orte.filter((o) => o.aktiv && arten.includes(o.art) && ortPosOk(o));
// Clubtreffen → Zeile der Tabelle: das Erkennungswort (sonst der Name) steht als ganzes Wort im Ort des Termins, z. B. „Anne“ in „Hütte bei Anne“
const worte = (x) => " " + String(x || "").toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim() + " ";
export function ortFuerTreffen(orte, t) {
  const ziel = worte(t?.ort); if (ziel === "  ") return null;
  return ortWirksam(orte, "treffen").filter((o) => { const w = worte(o.wort || o.name); return w !== "  " && ziel.includes(w); })
    .sort((a, b) => worte(b.wort || b.name).length - worte(a.wort || a.name).length)[0] || null;
}
