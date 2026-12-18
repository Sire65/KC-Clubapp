import { seite, launch, lage } from './basis.mjs';
import { ANTWORTEN, jetzt } from './demo.mjs';
import fs from 'fs';
// Bilder für Teil 23 (V11) nach bild-orig/; danach mit klein.mjs auf 62 % als JPEG verkleinern. Nur erfundene Demodaten (demo.mjs).
const B = process.env.S + "/anl/bild-orig/";
fs.mkdirSync(B, { recursive: true });
const b = await launch();
const ruhe = (p) => p.evaluate(() => {
  document.querySelectorAll('body > .meldung, #hsBlase').forEach((x) => x.remove());
  document.querySelectorAll('.blatt:not(.versteckt)').forEach((x) => { try { fensterZu(x); } catch { x.remove(); } });
});
const nurMeldungWeg = (p) => p.evaluate(() => document.querySelectorAll('body > .meldung').forEach((x) => x.remove()));
const tag = (n, h, m = 0) => { const d = jetzt(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d; };
const wt = (d) => d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
const antworten = {
  init: { ...ANTWORTEN.init, freigaben: { dienst_tausch: 'alle', ist_rueckfrage: 'alle', dienst_stempel: 'alle' } },
  // Tauschbörse: ein Dienst wird gesucht, ein eigenes Angebot, ein eigener kommender Dienst
  dienst_tausch_liste: { ok: true, aktiv: true, planer: false, admin: false,
    angebote: [
      { id: 'A1', status: 'offen', von: 'P2', vonName: 'Erika Beispiel', text: `${wt(tag(3, 16))} · 16:00–20:00 Uhr · Ausschank`, nachricht: 'Termin dazwischengekommen', kannUebernehmen: true, teilVon: ['16:00', '20:00'] },
      { id: 'A2', status: 'offen', von: 'P1', vonName: 'Max Mustermann', text: `${wt(tag(5, 11))} · 11:00–15:00 Uhr · Küche` },
      { id: 'A3', status: 'uebernommen', von: 'P5', vonName: 'Otto Muster', an: 'P1', anName: 'Max Mustermann', text: `${wt(tag(6, 17))} · 17:00–21:00 Uhr · Kasse` },
    ],
    meine: [{ ref: 'D1', text: `${wt(tag(5, 11))} · 11:00–15:00 Uhr · Küche`, angeboten: true }, { ref: 'D2', text: `${wt(tag(8, 16))} · 16:00–20:00 Uhr · Ausschank`, kannAnbieten: true }] },
};
const p = await seite(b, { ansicht: 'erweitert', antworten });
// 1) Startseite erweitert: Register mit Symbolen
await ruhe(p); await p.waitForTimeout(800); await nurMeldungWeg(p);
await p.evaluate(() => { const r = document.getElementById('register'); if (r) { r.scrollIntoView({ block: 'center' }); } }); await p.waitForTimeout(500);
await p.screenshot({ path: B + 'neu11-register.png' });
// Nummern im Bild: die drei Register (in marken.json einmischen)
{ const mf = process.env.S + '/anl/marken.json', M = JSON.parse(fs.readFileSync(mf, 'utf8')); M['neu11-register'] = [];
  for (const i of [1, 2, 3]) M['neu11-register'].push(await lage(p, `#register button:nth-of-type(${i})`));
  fs.writeFileSync(mf, JSON.stringify(M)); }
// 2) Tauschbörse
await p.evaluate(() => { window.scrollTo(0, 0); dtOeffnen(); }); await p.waitForTimeout(1800); await nurMeldungWeg(p);
await p.screenshot({ path: B + 'neu11-tausch.png' });
await ruhe(p);
// 3) Mein Dienst: Wunschplan, Sollplan, Istplan, Tauschbörse
await p.evaluate(() => { window.scrollTo(0, 0); mdStart(); }); await p.waitForTimeout(2200); await nurMeldungWeg(p);
await p.screenshot({ path: B + 'neu11-dienst.png' });
await ruhe(p);
// 4) Erstattung beantragen
await p.evaluate(() => { zeige('erstattung'); window.scrollTo(0, 0); }); await p.waitForTimeout(2000); await nurMeldungWeg(p);
await p.screenshot({ path: B + 'neu11-erstattung.png' });
console.log(JSON.stringify(p.fehler)); await b.close();
