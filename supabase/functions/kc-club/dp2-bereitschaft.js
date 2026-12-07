// KC-DP-STANDBY-PDF: published readiness is independent of duties and counted hours.
export function dp2BereitschaftTage(rows = []) {
  const days = new Map();
  for (const day of rows) {
    const packet = day?.payload?.standby;
    if (!packet) continue;
    if (packet.schema !== 'KC_DP_STANDBY_V1') throw Error('Unbekannte Bereitschaftsübergabe aus DP2.'); // older DP2: retain the existing Club readiness
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day.work_date)) || !Array.isArray(packet.rows)) throw Error('Ungültige Bereitschaftsübergabe aus DP2.');
    const items = day.status === 'removed' ? [] : packet.rows;
    const clean = [], seen = new Set();
    for (const item of items) {
      if (!item || !item.personId || !Number.isFinite(item.start) || !Number.isFinite(item.end) || item.start < 0 || item.end > 27 || item.end <= item.start) throw Error('Ungültige Bereitschaftszeit aus DP2.');
      if (String(item.personId).startsWith('KC-P-TEST')) continue;
      const key = JSON.stringify([item.personId, item.start, item.end]);
      if (!seen.has(key)) { seen.add(key); clean.push({ p: String(item.personId), s: [item.start, item.end] }); }
    }
    days.set(String(day.work_date), clean);
  }
  return days;
}
export function dp2BereitschaftPlan(plan, rows, names) {
  const ready = dp2BereitschaftTage(rows), days = (plan?.tage || []).map(day => ({ ...day }));
  for (const [date, items] of ready) {
    let day = days.find(t => t.d === date);
    if (!day && !items.length) continue;
    if (!day) { day = { d: date, art: '', bedarf: [], besetzt: [], fehlt: [], leute: [] }; days.push(day); }
    day.ber = items.map(item => ({ ...item, n: names.get(item.p) || item.p, quelle: 'dp2' }));
  }
  return { ...(plan || {}), stand: dp2PlanStand(plan?.stand,...rows.filter(r=>r?.payload?.standby?.schema==='KC_DP_STANDBY_V1').map(r=>r.updated_at)), tage: days.sort((a, b) => String(a.d).localeCompare(String(b.d))) };
}

export function dp2PlanStand(...values) { return values.filter(v=>typeof v==='string'&&Number.isFinite(Date.parse(v))).sort((a,b)=>Date.parse(a)-Date.parse(b)).at(-1)||null; }
