'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const root=process.env.AUDIT_BASELINE||__dirname,G=require(path.join(root,'test-support/game.cjs')),S=require(path.join(root,'dist/shift-design.js'));
const {C,B,Q,T,stock,checks,copy,exact}=G;let count=0;
function test(name,fn){fn();count++;console.log('PASS audit engine0.17: '+name)}
function settle(s,elapsed=1000){const c=C.patient(s),r=C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:exact(c),checks,elapsed},T,stock);assert.ok(!r.blocked);if(r.record.thread?.visit>0)assert.ok(Q.stamp(s,r.record.id,'retain'));return r.record}
function firstReturn(seed=42){const s=G.make(seed);for(let chapter=0;chapter<7;chapter++){C.startChapter(s,T);if(s.pendingBatch)C.acknowledge(s,true);for(let j=0;j<6;j++){assert.ok(C.enter(s));settle(s);C.afterReceipt(s);if(s.phase==='chapterEnd')break;B.syncGap(s,3200)}C.finishChapter(s)}C.startChapter(s,T);if(s.pendingBatch)C.acknowledge(s,true);assert.ok(C.enter(s));assert.equal(C.patient(s).thread.id,'worker:1');return s}
function returned(s){const c=C.patient(s);const out=C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:exact(c),checks,elapsed:0},T,stock);assert.ok(!out.blocked);return out.record}

test('catalogue retains physical form, and old catalogues enrich without changing an active order',()=>{
 const s=G.make(41);for(const p of s.stockCatalog)assert.equal(p.form,stock.find(x=>x.sku===p.sku).form,p.sku);
 C.enter(s);B.syncOrder(s,12500);s.timer.remaining=C.limit(s)-12500;for(const p of s.stockCatalog)delete p.form;
 const before={rx:copy(C.patient(s).rx),stats:copy(s.stats),timer:copy(s.timer),balance:copy(s.balance),records:copy(s.records)},u=C.upgrade(copy(s),stock);
 for(const p of u.stockCatalog)assert.equal(p.form,stock.find(x=>x.sku===p.sku).form,p.sku);
 assert.deepEqual(C.patient(u).rx,before.rx);for(const k of ['stats','timer','balance','records'])assert.deepEqual(u[k],before[k]);B.syncOrder(u,12500);assert.deepEqual(u.stats,before.stats);
});

test('both liquid-focus shifts actually select liquid orders for both genders across48 seeds',()=>{
 for(const chapter of [4,16])for(const cursor of [1,2])for(let seed=1;seed<=48;seed++){
  const s=G.make(seed);s.chapter=chapter;s.cursor=cursor;s.stats={h:70,p:45,m:70};assert.equal(S.plan(chapter).key,'liquid');assert.ok(C.enter(s));const c=C.patient(s);
  assert.ok(!c.thread);assert.ok(c.rx.some(r=>['bottle','oral-vial'].includes(stock.find(p=>p.sku===(r.key||r.inn))?.form)),chapter+'/'+cursor+'/'+seed+' missed its focus');
  assert.ok(c.rx.every(r=>B.cabinet(s,stock,0).some(p=>p.sku===(r.key||r.inn))));
 }
});

test('ordinary level2 female cases do not collapse to the sole two-item base template',()=>{
 const templates=new Set();for(let seed=1;seed<=64;seed++){const s=G.make(seed);s.chapter=12;s.cursor=2;s.stats={h:60,p:65,m:55};assert.ok(C.enter(s));const c=C.patient(s);assert.ok(!c.thread);assert.equal(c.gender,'女');assert.equal(c.adaptive.level,2);templates.add(c.template);assert.ok(c.rx.length>=2&&c.rx.length<=3);assert.equal(new Set(c.rx.map(r=>r.key||r.inn)).size,c.rx.length);const locked=copy(c);s.stats={h:20,p:75,m:15};B.prepare(s,c,stock);assert.deepEqual(c,locked)}assert.ok(templates.size>=12,'Only '+templates.size+' underlying clinical templates selected');
});

test('required receipt filing is enforced by progression APIs and survives serialization',()=>{
 const s=firstReturn(),r=returned(s),before=JSON.stringify(s);assert.equal(Q.canAdvance(s,r),false);assert.equal(C.afterReceipt(s),'receipt');assert.equal(C.enter(s),false);assert.deepEqual(C.finishChapter(s),[]);assert.equal(JSON.stringify(s),before);
 const u=C.upgrade(copy(s),stock);assert.equal(C.afterReceipt(u),'receipt');assert.equal(C.enter(u),false);assert.ok(Q.stamp(u,r.id,'hold'));assert.equal(C.afterReceipt(u),'playing');assert.ok(C.enter(u));assert.equal(u.records.length,s.records.length);
});

test('a dispensing pressure crossing cannot be cancelled by a summary acknowledgement',()=>{
 const s=firstReturn(52);s.stats={h:70,p:81.8,m:70};const r=returned(s);assert.ok(s.stats.p>=C.FORCE);assert.equal(s.daily.capacityReached,true);assert.ok(Q.stamp(s,r.id,'accept'));assert.ok(s.stats.p<C.FORCE,'Exercise the original pressure-reduction loophole');const handled=s.records.length,unprocessed=C.patient(s).id;
 const u=C.upgrade(copy(s),stock);assert.equal(C.afterReceipt(u),'chapterEnd');assert.equal(C.enter(u),false);C.finishChapter(u);assert.equal(u.metrics.forcedDays,1);assert.equal(u.dayHistory.at(-1).forced,true);assert.equal(u.records.length,handled);assert.ok(!u.records.some(x=>x.patientId===unprocessed));assert.equal(u.dayHistory.filter(d=>d.day===8).length,1);
 C.startChapter(u,T);assert.equal(u.stats.p,50);assert.ok(!u.daily.capacityReached);if(u.pendingBatch)C.acknowledge(u,true);assert.ok(C.enter(u));
});

test('a receipt stamp crossing the capacity line stays filed and forces one handover',()=>{
 const s=firstReturn(53),r=returned(s);s.stats={h:70,p:81.95,m:70};assert.ok(Q.stamp(s,r.id,'retain'));assert.equal(s.phase,'chapterEnd');assert.equal(s.daily.capacityReached,true);assert.equal(r.thread.receiptStamp.kind,'retain');assert.equal(C.afterReceipt(s),'chapterEnd');const n=s.records.length;C.finishChapter(s);assert.equal(s.metrics.forcedDays,1);assert.equal(s.records.length,n);assert.equal(s.dayHistory.at(-1).handled,1);
});

test('time capacity stop keeps the unfinished patient out of clinical records',()=>{
 let crossed=0;for(let seed=1;seed<=32;seed++){const s=G.make(seed);C.enter(s);s.stats={h:30,p:81.99,m:30};B.syncOrder(s,C.limit(s));if(s.phase!=='chapterEnd')continue;crossed++;assert.equal(s.daily.capacityReached,true);assert.equal(s.records.length,0);const u=C.upgrade(copy(s),stock);assert.equal(C.enter(u),false);C.finishChapter(u);assert.equal(u.records.length,0);assert.equal(u.chapters.at(-1).handled,0);assert.equal(u.metrics.forcedDays,1)}assert.ok(crossed>=16);
});

test('complete safe routes retain all162 results and do not depend on a changed ending threshold',()=>{
 for(let seed=1;seed<=16;seed++){const s=G.finish(G.run27(seed,{elapsed:12000}));assert.equal(s.records.length,162);assert.ok(s.records.every(r=>r.assessment.safe&&r.outcome));assert.equal(s.metrics.forcedDays,0);assert.equal(Q.evaluation(s).quality,100);assert.equal(s.ending,'spring',seed+': '+s.metrics.helped+' improving');assert.ok(s.metrics.helped>=60)}
});
console.log('PASS engine audit0.17: '+count+' suites; shift focus and clinical diversity, locked orders, durable receipts, first capacity crossing, no phantom dispensing, migration and complete ending regression.');
