// KC-CLUB-ORT (4.180.0, Wunsch Hansi 26.12.2026 „Geofencing in die Club App … Clubtreffen z. B. bei Anne, dann anwesend anzeigen in Clubabend und im Protokoll“):
// Regeln für „bin ich am Ort?“. Rein (ohne Datenbank/Netz) – tests/ort.test.mjs. Der Standort eines Mitglieds wird nie gespeichert oder protokolliert.
// Gleich halten mit ortMeterC/ortNahC in app.js (der Test rechnet beide gegeneinander).
import { dsMeter } from "./dienst-stempel.js";

export const ORT = { radiusM: 150, genauMax: 300, genauSetzenMax: 100, zugabeMax: 100, punkteMax: 30 };
const zahl = (x) => typeof x === "number" && Number.isFinite(x);
export const ortPosOk = (p) => !!p && zahl(p.lat) && zahl(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && !(p.lat === 0 && p.lon === 0);

// "ja" | "nein" | "ungenau" (Handy weiß es selbst nicht genau genug) | null (kein Standort / kein Punkt)
export function ortNah(pos, punkt) {
  if (!ortPosOk(pos) || !ortPosOk(punkt)) return null;
  const genau = zahl(pos.genau) && pos.genau >= 0 ? pos.genau : ORT.genauMax + 1; // ohne Angabe zählt es als ungenau
  if (genau > ORT.genauMax) return "ungenau";
  return dsMeter(pos, punkt) <= (punkt.radius || ORT.radiusM) + Math.min(genau, ORT.zugabeMax) ? "ja" : "nein";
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
