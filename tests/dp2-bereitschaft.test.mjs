import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dp2BereitschaftPlan,dp2BereitschaftTage,dp2PlanStand} from '../supabase/functions/kc-club/dp2-bereitschaft.js';
const date='2030-12-09',basis={stunden:{'Test Person':4},tage:[{d:date,ber:[{n:'Alt',s:[10,12]}],leute:[{n:'Test Person',s:[12,16],w:'',z:''}],bedarf:[1],besetzt:[1],fehlt:[0]}]},names=new Map([['TEST','Test Person']]),row={work_date:date,status:'published',payload:{standby:{schema:'KC_DP_STANDBY_V1',rows:[{id:'B',personId:'TEST',start:18,end:23,phone:'PRIVATE'}]}}};
const before=JSON.stringify(basis),plan=dp2BereitschaftPlan(basis,[row],names);
assert.deepEqual(plan.tage[0].ber,[{p:'TEST',n:'Test Person',s:[18,23],quelle:'dp2'}]);assert.deepEqual(plan.tage[0].leute,basis.tage[0].leute);assert.deepEqual(plan.tage[0].besetzt,[1]);assert.deepEqual(plan.stunden,basis.stunden);assert.equal(JSON.stringify(basis),before);assert.equal(JSON.stringify(plan).includes('PRIVATE'),false);
assert.deepEqual(dp2BereitschaftPlan(basis,[{...row,payload:{standby:{schema:'KC_DP_STANDBY_V1',rows:[]}}}],names).tage[0].ber,[],'explicit deletion');
assert.deepEqual(dp2BereitschaftPlan(basis,[{...row,status:'removed'}],names).tage[0].ber,[],'removed day');
assert.deepEqual(dp2BereitschaftPlan(basis,[{...row,payload:{}}],names).tage[0].ber,basis.tage[0].ber,'old client retains prior Club readiness');
assert.throws(()=>dp2BereitschaftTage([{...row,payload:{standby:{schema:'KC_DP_STANDBY_V1',rows:[{personId:'TEST',start:23,end:18}]}}}]),/Ungültige/);
const server=fs.readFileSync('supabase/functions/kc-club/index.ts','utf8');assert.match(server,/dp2BereitschaftPlan\(dpPlanAusDp2/);assert.match(server,/\.eq\("event_id", DW\.veranstaltung\)/);const druk=server.slice(server.indexOf('case "dp_druck":'),server.indexOf('case "dp_einzelplan":'));assert.match(druk,/await dp2BereitschaftOverlay\(w\)/);console.log('PASS DP2 readiness PDFs: identity/time, no duty/hour changes, explicit deletion, old-client fallback, malformed data, publication scope, shared/personal/admin print wiring.');

const app=fs.readFileSync('app.js','utf8'),code=app.slice(app.indexOf('const DPD_WD'),app.indexOf('function dpdTabelle'));const print=new Function('esc',code+';return {dpdTag};')(String);const shown=print.dpdTag(plan.tage[0],8,23,{},'plan');const readiness=shown.rows.find(r=>r.art==='b');assert.equal(readiness.name,'Test Person');assert.deepEqual(readiness.dienst,[18,23]);assert.match(readiness.sub,/in DP2 eingetragen/);assert.equal(shown.rows.find(r=>r.art==='p').std,'4');assert.equal(readiness.cells.filter(c=>c[0].startsWith('ber')).length,10);console.log('PASS real PDF row renderer: named 18–23 readiness with ten half-hour cells; duty remains four hours.');

assert.equal(dp2PlanStand('2030-12-01T10:00:00Z','2030-12-01T12:00:00Z'),'2030-12-01T12:00:00Z');assert.equal(dp2BereitschaftPlan(basis,[{...row,updated_at:'2030-12-01T12:00:00Z'}],names).stand,'2030-12-01T12:00:00Z');
