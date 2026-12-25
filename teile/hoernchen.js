// KC-CLUB-HOERNCHEN „🐿️ Streifenhörnchen“ (Konzept docs/KONZEPT_STREIFENHOERNCHEN.md, Entscheidungen Hansi 11.12.2026):
// Für je 30 Tage dabei, besondere Taten und Geschenke der Clubleitung gibt es 3 Walnüsse. Frage „Möchtest du damit ein Streifenhörnchen füttern?“ →
// nach 5–20 s läuft das Hörnchen durchs Kopfbild und bleibt stehen; antippen öffnet die Bühne (Busch, Baumstumpf, Nüsse): es dreht sich um,
// streckt die Hände aus, fragt „Hast du was zu essen für mich?“ – antippen, die Nüsse fliegen in seine Hand, es knabbert (Ton nur mit Ton an).
// Bild: Hansis Vorlage bilder/streifenhoernchen.webp (418 × 440, 41 KB); Busch, Baumstumpf, Nüsse als SVG. Nichts aus dem Netz.
// Sparsam: kein eigener Start-Aufruf – die Zahlen kommen mit garten_tag (einmal am Tag, Zwischenspeicher kc_club_hoernchen, siehe app.js).
// Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const HOE = { lauf: 0, kopf: null, essen: false, vorschau: false };
// Vorschau aus ⚙️ → ✨ Effekte: Spiel-Zahlen, kein Server-Aufruf, keine Nüsse verbraucht
const HOE_PROBE = { nuesse: 3, gefuettert: 0, tage: 30, naechste: 60, geschenkt: 0 };
const HOE_BILD = "bilder/streifenhoernchen.webp";
const hoeRuhig = () => !fxAn() || matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const hoeWarte = (ms) => new Promise((ok) => setTimeout(ok, hoeRuhig() ? Math.min(ms, 150) : ms));
const hoeNuss = (x, y, id = "") => `<use href="#hoeNuss" x="${x}" y="${y}"${id ? ` id="${id}"` : ""}/>`;
const HOE_VORRAT = [[312, 222], [332, 226], [322, 208]];

function hoeStil() {
  if (document.getElementById("hoeStil")) return;
  const s = document.createElement("style"); s.id = "hoeStil";
  s.textContent = `.hoe-karte{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9000;width:min(94vw,520px);background:var(--karte,#fff);color:inherit;border-left:5px solid #a86d3b;border-radius:14px;padding:10px 12px;box-shadow:0 6px 22px #0004;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.hoe-karte span{flex:1 1 220px;font-size:1.02em}.hoe-karte .knopf{min-height:44px}
.hoe-kopf{position:fixed;left:0;top:0;z-index:9050;width:96px;height:101px;cursor:pointer;pointer-events:auto;will-change:transform}
.hoe-kopf img,.hoe-stage image{user-select:none;-webkit-user-drag:none}.hoe-kopf img{width:100%;height:100%;display:block;transition:transform .16s ease-in}
.hoe-sprech{position:fixed;z-index:9051;background:#fff;color:#2e1f14;font-weight:700;padding:7px 11px;border-radius:14px;box-shadow:0 3px 10px rgb(0 0 0/.25);max-width:180px;font-size:.95em;pointer-events:none}
.hoe-stage{position:relative;border-radius:16px;overflow:hidden;background:#f6cf9a;margin:6px 0 10px}.hoe-stage svg{display:block;width:100%;height:auto}
.hoe-blase{position:absolute;left:3%;top:12%;max-width:36%;background:#fff;color:#2e1f14;font-weight:800;padding:8px 12px;border-radius:16px;box-shadow:0 3px 12px rgb(0 0 0/.2);
opacity:0;transform:scale(.6);transform-origin:right bottom;transition:.3s cubic-bezier(.3,1.6,.5,1);pointer-events:none}
.hoe-blase::after{content:"";position:absolute;right:-13px;bottom:12px;border:9px solid transparent;border-left:15px solid #fff;border-right:0}.hoe-blase.an{opacity:1;transform:scale(1)}
#hoeTier{cursor:pointer}#hoeDreh{transform-box:fill-box;transform-origin:center bottom;transition:transform .16s ease-in}
#hoeAtem{transform-box:fill-box;transform-origin:center bottom;animation:hoeAtem 2.6s ease-in-out infinite}@keyframes hoeAtem{50%{transform:scale(1.015,.985)}}
.hoe-mampf #hoeAtem{animation:hoeMampf .18s 10 alternate}@keyframes hoeMampf{to{transform:scale(1.03,.96)}}
.hoe-raschel{transform-box:fill-box;transform-origin:center bottom;animation:hoeRaschel .14s 8 alternate}@keyframes hoeRaschel{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.hoe-herz{animation:hoeHerz 1.6s ease-out forwards;transform-box:fill-box}@keyframes hoeHerz{from{opacity:1;transform:translateY(0) scale(.6)}to{opacity:0;transform:translateY(-60px) scale(1.2)}}
.hoe-info{margin:0 0 10px}.hoe-nuesse{font-size:1.4em;letter-spacing:2px}
.hoe-liste{max-height:40vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin:8px 0}.hoe-liste button{text-align:left}
@media (prefers-reduced-motion:reduce){#hoeAtem,.hoe-mampf #hoeAtem,.hoe-raschel,.hoe-herz{animation:none}}`;
  document.head.appendChild(s);
}

// ---------- Daten (aus dem Zwischenspeicher; nur wenn heute noch nicht geholt: garten_tag) ----------
async function hoeDaten(frisch = false) {
  const c = hoernchenSpeicher();
  if (!frisch && c?.tag === heuteIso() && c.h) return c.h;
  const r = await api("garten_tag"); if ("hoernchen" in r) hoernchenMerken(r.hoernchen); return r.hoernchen || null;
}
const hoeGemeldet = (n) => { const c = hoernchenSpeicher() || {}; try { localStorage.setItem("kc_club_hoernchen", JSON.stringify({ ...c, gemeldet: n })); } catch (e) { stillFehler(e); } };

// ---------- Beim Start (aus app.js hoernchenPruefen): neue Nüsse → EINE Karte mit der Frage ----------
async function hoernchenTag() {
  const h = await hoeDaten().catch(() => null); if (!h) return;
  const c = hoernchenSpeicher() || {};
  if (h.nuesse < 3 || h.nuesse <= (Number(c.gemeldet) || 0)) return;
  hoeKarte(h);
}
function hoeKarte(h, versuch = 0) {
  // nie über ein offenes Fenster und nur auf der Startseite: bis zu 10 × alle 6 s nochmal schauen, sonst morgen
  if (document.querySelector(FENSTER_OFFEN + ", .dlg, #rgSchicht, #gtHinweis") || aktuelleAnsicht !== "start" || document.hidden) { if (versuch < 10) setTimeout(() => hoeKarte(h, versuch + 1), 6000); return; }
  hoeStil(); document.getElementById("hoeKarte")?.remove();
  const d = document.createElement("div"); d.id = "hoeKarte"; d.className = "hoe-karte"; d.setAttribute("role", "status");
  d.innerHTML = `<span>🎁 Für dich gibt es <b>${h.nuesse === 3 ? "3 Walnüsse" : h.nuesse + " Walnüsse"}</b> 🌰 – als Dankeschön fürs Dabeisein. Möchtest du damit ein <b>Streifenhörnchen</b> füttern?</span>
    <button type="button" class="knopf klein haupt">🐿️ Ja, gerne</button><button type="button" class="knopf klein">Später</button>`;
  const [ja, spaeter] = d.querySelectorAll("button");
  ja.onclick = () => { d.remove(); hoeRuft(); };
  spaeter.onclick = () => { d.remove(); melde("🌰 Die Nüsse liegen in deinem Vorrat – unter Meins → 🐿️ Streifenhörnchen kannst du es jederzeit rufen."); };
  document.body.appendChild(d); hoeGemeldet(h.nuesse);
}

// ---------- „Irgendwann“: nach 5–20 s läuft es durchs Kopfbild und bleibt stehen ----------
function hoeRuft() {
  const warten = 5000 + Math.random() * 15000;
  setTimeout(() => hoeImKopf(0), hoeRuhig() ? 1500 : warten);
}
function hoernchenVorschau() {
  if (!fxAn()) return fxAusHinweis(() => hoernchenVorschau());
  hoeImKopf(0, true);
}
function hoeImKopf(versuch, vorschau = false) {
  const held = vorschau ? null : document.querySelector("#v-start .hero");
  if (hoeRuhig() || (!held && !vorschau)) return hoernchenBuehne(true, vorschau); // ohne Bewegung: gleich die Bühne
  if (!vorschau && (document.querySelector(FENSTER_OFFEN) || aktuelleAnsicht !== "start" || document.hidden || held.getBoundingClientRect().bottom < 60)) {
    if (versuch < 20) setTimeout(() => hoeImKopf(versuch + 1), 3000); else hoeVorratHinweis(); return;
  }
  hoeStil(); HOE.kopf?.weg?.();
  const r = held ? held.getBoundingClientRect() : { left: 0, width: innerWidth, bottom: Math.min(240, innerHeight * 0.35) }, W = 96, H = 101;
  const el = document.createElement("div"); el.className = "hoe-kopf"; el.setAttribute("role", "button"); el.setAttribute("aria-label", "Streifenhörnchen – antippen zum Füttern");
  el.innerHTML = `<img src="${HOE_BILD}" alt="">`; document.body.appendChild(el);
  const img = el.querySelector("img"), y = Math.max(4, r.bottom - H - 6), mitte = r.left + r.width / 2 - W / 2;
  let x = innerWidth + 10, ende = false, blase = null, t0 = 0, phase = "hin", ruh = 0;
  img.style.transform = "scaleX(-1)"; // läuft nach links (die Vorlage schaut nach rechts)
  const setze = (px, hop) => { el.style.transform = `translate(${px.toFixed(1)}px,${(y + hop).toFixed(1)}px)`; };
  const weg = () => { ende = true; el.remove(); blase?.remove(); HOE.kopf = null; };
  HOE.kopf = { weg };
  el.onclick = (e) => { e.stopPropagation(); weg(); hoernchenBuehne(true, vorschau); };
  const lauf = (jetzt) => {
    if (ende) return; if (!t0) t0 = jetzt; const t = jetzt - t0;
    if (!vorschau && (document.querySelector(FENSTER_OFFEN) || aktuelleAnsicht !== "start" || document.hidden)) { // ein Fenster geht auf (z. B. Einladung) → verschwinden und danach wiederkommen
      weg(); if (versuch < 20) setTimeout(() => hoeImKopf(versuch + 1), 3000); else hoeVorratHinweis(); return; }
    if (phase === "hin") {
      const p = Math.min(1, t / 2600); x = innerWidth + 10 + (mitte - innerWidth - 10) * (1 - (1 - p) * (1 - p));
      setze(x, -Math.abs(Math.sin(p * Math.PI * 5)) * 12 * (1 - p));
      if (p >= 1) { phase = "steht"; ruh = t; img.style.transform = "scaleX(0)"; setTimeout(() => { if (!ende) img.style.transform = "scaleX(1)"; }, 170); // dreht sich zum Mitglied
        blase = document.createElement("div"); blase.className = "hoe-sprech"; blase.textContent = "Hast du was zu essen für mich?";
        document.body.appendChild(blase); const bw = Math.min(180, blase.offsetWidth || 180);
        blase.style.left = Math.max(6, Math.min(innerWidth - bw - 6, mitte - bw - 4)) + "px"; blase.style.top = Math.max(6, y - 4) + "px"; }
    } else if (phase === "steht") {
      setze(x, Math.sin((t - ruh) / 420) * 1.5);
      if (t - ruh > 45000) { phase = "fort"; ruh = t; blase?.remove(); img.style.transform = "scaleX(-1)"; } // niemand hat getippt → läuft weiter
    } else {
      const p = Math.min(1, (t - ruh) / 2200); setze(mitte + (-W - 20 - mitte) * p, -Math.abs(Math.sin(p * Math.PI * 4)) * 12);
      if (p >= 1) { weg(); if (!vorschau) hoeVorratHinweis(); return; }
    }
    requestAnimationFrame(lauf);
  };
  setze(x, 0); requestAnimationFrame(lauf);
  setTimeout(() => { if (!ende && phase !== "steht") weg(); }, 60000); // Sicherheitsnetz (Tab im Hintergrund)
}
const hoeVorratHinweis = () => melde("🐿️ Das Streifenhörnchen wartet auf dich – unter Meins → 🐿️ Streifenhörnchen.");

// ---------- Die Bühne ----------
function hoeBuehneSvg(n) {
  return `<svg viewBox="0 0 400 260" role="img" aria-label="Waldlichtung mit Baumstumpf und Streifenhörnchen">
<defs><linearGradient id="hoeHimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3b8"/><stop offset="1" stop-color="#f6cf9a"/></linearGradient>
<linearGradient id="hoeBoden" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7a052"/><stop offset="1" stop-color="#8f7a3a"/></linearGradient>
<g id="hoeNuss"><ellipse rx="9" ry="10.5" fill="#a86d3b"/><path d="M0-10.5V10.5" stroke="#6e4220" stroke-width="1.4"/><path d="M-5-6q3 3 0 6t0 6M5-6q-3 3 0 6t0 6" stroke="#7f4e27" stroke-width="1.1" fill="none"/><ellipse cx="-3.5" cy="-5" rx="2" ry="3" fill="#c98c55" opacity=".7"/></g></defs>
<rect width="400" height="260" fill="url(#hoeHimmel)"/><circle cx="320" cy="58" r="26" fill="#fff4d6" opacity=".8"/>
<path d="M0 170 L30 90 L60 170Z M40 170 L78 70 L116 170Z M300 170 L338 80 L376 170Z M350 170 L384 100 L418 170Z" fill="#9cb98a" opacity=".55"/>
<path d="M-10 185 L22 110 L54 185Z M330 185 L362 105 L394 185Z" fill="#6f8f5c" opacity=".7"/>
<rect y="178" width="400" height="82" fill="url(#hoeBoden)"/>
<g><ellipse cx="60" cy="236" rx="6" ry="3" fill="#d9792b" transform="rotate(20 60 236)"/><ellipse cx="350" cy="246" rx="6" ry="3" fill="#c0392b"/><ellipse cx="130" cy="250" rx="6" ry="3" fill="#e6a521" transform="rotate(50 130 250)"/><ellipse cx="250" cy="252" rx="6" ry="3" fill="#c0392b"/></g>
<g id="hoeBusch"><ellipse cx="368" cy="186" rx="44" ry="30" fill="#5d7f43"/><ellipse cx="340" cy="178" rx="26" ry="22" fill="#6c9150"/><ellipse cx="390" cy="172" rx="22" ry="20" fill="#6c9150"/><circle cx="352" cy="170" r="3" fill="#c0392b"/><circle cx="378" cy="180" r="3" fill="#c0392b"/></g>
<ellipse cx="200" cy="226" rx="56" ry="10" fill="#6b4a2a" opacity=".35"/><path d="M156 186 L156 222 Q200 236 244 222 L244 186Z" fill="#8a5a32"/>
<path d="M170 192v28M190 194v32M212 194v32M232 192v28" stroke="#6e4524" stroke-width="2"/><ellipse cx="200" cy="186" rx="44" ry="11" fill="#e2b77f"/>
<ellipse cx="200" cy="186" rx="30" ry="7" fill="none" stroke="#c49255" stroke-width="1.5"/><ellipse cx="200" cy="186" rx="15" ry="3.5" fill="none" stroke="#c49255" stroke-width="1.5"/>
<g>${HOE_VORRAT.slice(0, n).map(([x, y], i) => hoeNuss(x, y, "hoeN" + i)).join("")}</g>
<g id="hoeTier" transform="translate(200 196)" role="button" tabindex="0" aria-label="Streifenhörnchen – antippen zum Füttern" style="display:none">
<g id="hoeDreh"><g id="hoeAtem"><image href="${HOE_BILD}" x="-76" y="-160" width="152" height="160"/></g></g>${hoeNuss(64, -84, "hoeHand").replace("/>", ' style="display:none"/>')}</g>
<g id="hoeFx"></g></svg>`;
}
const hoeEl = (id) => document.getElementById(id);
const hoePos = (px, py = 0) => hoeEl("hoeTier")?.setAttribute("transform", `translate(${px.toFixed(1)} ${(196 + py).toFixed(1)})`);
function hoeLaufen(von, bis, dauer, nr) {
  if (hoeRuhig()) { hoePos(bis); return Promise.resolve(); }
  return new Promise((ok) => { const t0 = performance.now(); const f = (t) => { if (nr !== HOE.lauf) return ok(); const u = Math.min(1, (t - t0) / dauer);
    hoePos(von + (bis - von) * u, -Math.abs(Math.sin(u * Math.PI * 4)) * 14); u < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
}
function hoeFliegen(el, sx, sy, zx, zy, d, bogen, nr) {
  if (hoeRuhig()) { el.setAttribute("x", zx); el.setAttribute("y", zy); return Promise.resolve(); }
  return new Promise((ok) => { const t0 = performance.now(); const f = (t) => { if (nr !== HOE.lauf) return ok(); const u = Math.min(1, (t - t0) / d);
    el.setAttribute("x", sx + (zx - sx) * u); el.setAttribute("y", sy + (zy - sy) * u - Math.sin(u * Math.PI) * bogen); u < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
}
const hoeDreh = (w) => { const d = hoeEl("hoeDreh"); if (d) d.style.transform = w; };
const hoeBlase = (text) => { const b = hoeEl("hoeBlase"); if (!b) return; b.classList.toggle("an", !!text); if (text) b.textContent = text; };
function hoeInfo(html) { const i = hoeEl("hoeInfo"); if (i) i.innerHTML = html; }

async function hoernchenBuehne(schonDa = false, vorschau = false) {
  hoeStil(); HOE.kopf?.weg?.(); const nr = ++HOE.lauf; HOE.essen = false; HOE.vorschau = vorschau === true;
  let h = null; if (HOE.vorschau) h = { ...HOE_PROBE }; else try { h = await hoeDaten(); } catch (e) { return meldeFehler(e); }
  if (!h) return melde("🐿️ Das Streifenhörnchen ist gleich da – bitte später noch einmal.", true);
  const leitung = !HOE.vorschau && (!!ICH?.vorstand || !!ICH?.admin), voll = h.nuesse >= 3;
  const b = blattAuf("hoeBlatt", `<h3 style="margin:0">🐿️ Streifenhörnchen${HOE.vorschau ? " · Vorschau" : ""}</h3>
    <div class="hoe-stage">${hoeBuehneSvg(voll ? 3 : 0)}<div class="hoe-blase" id="hoeBlase"></div></div>
    <div class="hoe-info" id="hoeInfo"></div>
    <div class="knoepfe" style="flex-wrap:wrap">${voll ? `<button type="button" class="knopf haupt" id="hoeGeben" disabled>🌰 Nüsse geben</button>` : ""}
      ${leitung ? `<button type="button" class="knopf" onclick="hoernchenSchenken()">🎁 Nüsse verschenken</button>` : ""}
      <button type="button" class="knopf" onclick="fensterZu(document.getElementById('hoeBlatt'))">Schließen</button></div>`);
  b._zu = () => { HOE.lauf++; b.remove(); };
  const tier = hoeEl("hoeTier"), geben = hoeEl("hoeGeben");
  tier.onclick = () => hoeFuettern(nr); tier.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hoeFuettern(nr); } };
  if (geben) geben.onclick = () => hoeFuettern(nr);
  const stand = HOE.vorschau ? `<p class="hinweis" style="margin:6px 0 0">👀 Nur eine Vorschau – es werden keine Nüsse verbraucht.</p>` : `<p class="hinweis" style="margin:6px 0 0">Bisher hast du dem Hörnchen <b>${h.gefuettert}</b> Walnüsse geschenkt. Die nächsten 3 gibt es nach ${h.naechste} Tagen dabei (jetzt ${h.tage}).</p>`;
  if (!voll) { // nichts im Vorrat: es sitzt da und freut sich auf das nächste Mal
    tier.style.display = ""; hoePos(200);
    hoeInfo(`<p style="margin:0">Gerade sind keine Walnüsse im Vorrat. ${h.naechste - h.tage === 1 ? "Morgen" : `In ${h.naechste - h.tage} Tagen`} gibt es wieder 3 – dann kommt das Hörnchen und holt sie sich.</p>${stand}`);
    setTimeout(() => nr === HOE.lauf && hoeBlase("Bis bald!"), 400); return;
  }
  hoeInfo(`<p style="margin:0"><span class="hoe-nuesse">${"🌰".repeat(Math.min(h.nuesse, 9))}</span> ${h.nuesse} Walnüsse im Vorrat</p>${stand}`);
  if (!schonDa) { // es raschelt im Busch, dann hüpft es auf den Baumstumpf
    hoeInfo(`<p style="margin:0"><b>Psst … hörst du das?</b> Im Busch raschelt es.</p>${stand}`);
    await hoeWarte(800); if (nr !== HOE.lauf) return;
    const busch = hoeEl("hoeBusch"); busch?.classList.add("hoe-raschel"); await hoeWarte(1300); if (nr !== HOE.lauf) return;
    hoeDreh("scaleX(-1)"); tier.style.display = ""; await hoeLaufen(380, 200, 1700, nr); await hoeWarte(400); if (nr !== HOE.lauf) return;
    hoeDreh("scaleX(0)"); await hoeWarte(170); hoeDreh("scaleX(1)"); await hoeWarte(250);
  } else { tier.style.display = ""; hoePos(200); }
  if (nr !== HOE.lauf) return;
  hoeBlase("Hast du was zu essen für mich?");
  hoeInfo(`<p style="margin:0"><b>Es streckt die Hände aus.</b> Tippe das Hörnchen an oder gib ihm die Nüsse.</p>${stand}`);
  if (geben) geben.disabled = false;
}
async function hoeFuettern(nr) {
  if (HOE.essen || nr !== HOE.lauf || !hoeEl("hoeN0")) return;
  const geben = hoeEl("hoeGeben"); if (!geben || geben.disabled) return;
  HOE.essen = true; geben.disabled = true; hoeBlase("");
  let r;
  if (HOE.vorschau) r = { hoernchen: { ...HOE_PROBE, nuesse: 0, gefuettert: 3 } }; // Vorschau: nichts an den Server, nichts gemerkt
  else { try { r = await api("hoernchen_fuettern"); } catch (e) { HOE.essen = false; geben.disabled = false; hoeBlase("Hast du was zu essen für mich?"); return meldeFehler(e); }
    hoernchenMerken(r.hoernchen); hoeGemeldet(r.hoernchen?.nuesse || 0); }
  const hand = hoeEl("hoeHand"), tier = hoeEl("hoeTier");
  for (let i = 0; i < 3; i++) {
    const n = hoeEl("hoeN" + i); if (!n || nr !== HOE.lauf) return;
    await hoeFliegen(n, +n.getAttribute("x"), +n.getAttribute("y"), 264, 112, 600, 60, nr); n.style.display = "none";
    hand.setAttribute("x", 64); hand.setAttribute("y", -84); hand.style.display = ""; await hoeWarte(250);
    await hoeFliegen(hand, 64, -84, 38, -96, 300, 8, nr); hand.style.display = "none"; hoeKruemel(); hoeKnabbern();
    tier.classList.add("hoe-mampf"); await hoeWarte(700); tier.classList.remove("hoe-mampf");
  }
  if (nr !== HOE.lauf) return;
  hoeHerzen(); hoeBlase("Mmmh, danke! Bis bald!");
  const h = r.hoernchen || {};
  if (HOE.vorschau) hoeInfo(`<p style="margin:0"><b>Satt und glücklich!</b> So sieht es aus, wenn du echte Walnüsse hast.</p><p class="hinweis" style="margin:6px 0 0">👀 Vorschau – dein Vorrat bleibt, wie er ist.</p>`);
  else hoeInfo(`<p style="margin:0"><b>Satt und glücklich!</b> Du hast dem Hörnchen 3 Walnüsse geschenkt.${h.nuesse >= 3 ? ` Im Vorrat sind noch ${h.nuesse} – es kommt gern wieder.` : ` Die nächsten 3 gibt es nach ${h.naechste} Tagen dabei.`}</p>
    <p class="hinweis" style="margin:6px 0 0">Insgesamt hat es schon <b>${h.gefuettert}</b> Walnüsse von dir bekommen.</p>`);
  hoeEl("hoeGeben")?.remove();
  await hoeWarte(2600); if (nr !== HOE.lauf) return;
  hoeBlase(""); hoeDreh("scaleX(-1)"); await hoeWarte(250); await hoeLaufen(200, -90, 1300, nr);
  if (tier && nr === HOE.lauf) tier.style.display = "none";
  HOE.essen = false;
}
function hoeKruemel() {
  if (hoeRuhig()) return;
  for (let i = 0; i < 6; i++) {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"), dx = (Math.random() - .5) * 30, t0 = performance.now();
    c.setAttribute("cx", 238 + Math.random() * 10); c.setAttribute("cy", 104); c.setAttribute("r", 1.6 + Math.random()); c.setAttribute("fill", "#a86d3b"); hoeEl("hoeFx")?.appendChild(c);
    const f = (t) => { const u = (t - t0) / 700; c.setAttribute("transform", `translate(${dx * u} ${u * u * 60})`); c.setAttribute("opacity", Math.max(0, 1 - u)); u < 1 ? requestAnimationFrame(f) : c.remove(); };
    requestAnimationFrame(f);
  }
}
function hoeHerzen() {
  if (hoeRuhig()) return;
  [[160, 70], [260, 70], [178, 40], [246, 40], [212, 22]].forEach(([x, y], i) => {
    const h = document.createElementNS("http://www.w3.org/2000/svg", "path"); h.setAttribute("d", `M${x} ${y}c-4-6-12-2-8 4l8 7 8-7c4-6-4-10-8-4z`);
    h.setAttribute("fill", ["#e2557f", "#f08a8a", "#c62845"][i % 3]); h.setAttribute("class", "hoe-herz"); h.style.animationDelay = i * .18 + "s";
    hoeEl("hoeFx")?.appendChild(h); setTimeout(() => h.remove(), 2800);
  });
}
// Knabbern: ein paar kurze, gefilterte Rausch-Knackser – im Browser erzeugt, keine Datei; nur wenn der Ton in der App an ist
function hoeKnabbern() {
  if (!einst("ton", true)) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = hoeKnabbern.c || (hoeKnabbern.c = new C()); c.resume?.();
    for (let k = 0; k < 5; k++) {
      const n = Math.floor(c.sampleRate * 0.05), puf = c.createBuffer(1, n, c.sampleRate), d = puf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); q.buffer = puf; f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 1400; f.Q.value = 1.2; g.gain.value = 0.22;
      q.connect(f).connect(g).connect(c.destination); q.start(c.currentTime + k * 0.12 + Math.random() * 0.03);
    }
  } catch (e) { stillFehler(e); }
}

// ---------- Clubleitung: 3 Walnüsse an ein Mitglied verschenken ----------
async function hoernchenSchenken() {
  if (!ICH?.vorstand && !ICH?.admin) return;
  if (!MITGLIEDER) try { await mitgliederHolen(); } catch (e) { return meldeFehler(e); }
  const liste = MITGLIEDER.filter((m) => m.person_id !== ICH.person_id).sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  const f = blattAuf("hoeSchenkBlatt", `<h3 style="margin:0">🎁 3 Walnüsse verschenken</h3>
    <p class="hinweis" style="margin:4px 0">Als Dankeschön: Das Mitglied bekommt 3 Walnüsse für sein Streifenhörnchen (es sieht sie beim nächsten Tag in der App).</p>
    <input type="search" id="hoeSuche" placeholder="Name suchen …" autocomplete="off" style="width:100%;font-size:16px">
    <div class="hoe-liste" id="hoeWer"></div>
    <div class="knoepfe"><button type="button" class="knopf" onclick="fensterZu(document.getElementById('hoeSchenkBlatt'))">Abbrechen</button></div>`);
  f.style.zIndex = "9300";
  const zeigen = () => { const q = (hoeEl("hoeSuche")?.value || "").toLowerCase().trim();
    hoeEl("hoeWer").innerHTML = liste.filter((m) => !q || String(m.name).toLowerCase().includes(q)).map((m) => `<button type="button" class="knopf" data-pid="${esc(m.person_id)}">🌰 ${esc(m.name)}</button>`).join("") || `<p class="hinweis">Niemand gefunden.</p>`; };
  hoeEl("hoeSuche").oninput = zeigen; zeigen();
  hoeEl("hoeWer").onclick = async (e) => {
    const k = e.target.closest("button[data-pid]"); if (!k) return; const m = liste.find((x) => x.person_id === k.dataset.pid); if (!m) return;
    k.disabled = true;
    try { await api("hoernchen_schenken", { person_id: m.person_id }); fensterZu(f); melde(`🎁 ${m.name} bekommt 3 Walnüsse fürs Streifenhörnchen.`); }
    catch (err) { k.disabled = false; meldeFehler(err); }
  };
}
