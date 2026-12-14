'use strict';
const assert=require('node:assert/strict'),G=require('./test-support/game.cjs'),{C,B,make,copy,stock,exact,checks,T}=G;
const keys=['h','p','m'];let count=0;
function test(name,fn){fn();count++;console.log('PASS fluctuation: '+name)}
function sample(seed,stats,seconds=180){
 const s=make(seed);s.stats={...stats};s.adaptive={level:2};const rows=[{...s.stats}];
 for(let t=0;t<seconds;t++){B.advance(s,1);rows.push({...s.stats})}return rows;
}
test('all three values rise AND fall slowly across 100 seeds and four ordinary states',()=>{
 for(const stats of [{h:50,p:50,m:10},{h:65,p:60,m:55},{h:82,p:78,m:82},{h:8,p:78,m:8}])for(let seed=0;seed<100;seed++){
  const rows=sample(seed,stats);
  for(const k of keys){let up=0,down=0,peak=0;for(let i=1;i<rows.length;i++){const d=rows[i][k]-rows[i-1][k];if(d>.01)up++;if(d<-.01)down++;peak=Math.max(peak,Math.abs(d));assert.ok(rows[i][k]>=0&&rows[i][k]<=85)}
   assert.ok(up>=10&&down>=10,JSON.stringify({seed,stats,k,up,down}));assert.ok(peak<.4,'Time alone changed '+k+' too quickly: '+peak);
  }
 }
});
test('a normal six-patient shift visibly contains both directions for every meter',()=>{
 for(const chapter of [0,1])for(const seed of [1,11,20261019,424242]){
  const s=make(seed);s.chapter=chapter;C.startChapter(s,T);C.enter(s);const directions={h:new Set(),p:new Set(),m:new Set()};
  for(let patient=0;patient<6;patient++){
   let last=copy(s.stats);const ms=C.limit(s)-1000;
   for(let t=250;t<=ms;t+=250){B.syncOrder(s,t);for(const k of keys){const d=s.stats[k]-last[k];if(Math.abs(d)>.002)directions[k].add(Math.sign(d))}last=copy(s.stats)}
   const c=C.patient(s);assert.ok(!C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:exact(c),checks,elapsed:ms},T,stock).blocked);
   C.afterReceipt(s);if(s.phase==='chapterEnd')break;B.syncGap(s,3200);C.enter(s);
  }
  for(const k of keys)assert.deepEqual([...directions[k]].sort(),[-1,1],chapter+' / '+seed+' / '+k);
 }
});
test('seeded fluctuation is repeatable; save/reload does not reroll or charge elapsed time twice',()=>{
 const a=make(991),b=make(991);C.enter(a);C.enter(b);B.syncOrder(a,30000);
 for(let i=1;i<=1000;i++)B.syncOrder(b,i*30);
 assert.deepEqual(b.stats,a.stats);assert.deepEqual(b.balance,a.balance);
 const saved=C.upgrade(copy(b),stock);B.syncOrder(saved,30000);assert.deepEqual(saved.stats,b.stats);
 B.syncOrder(saved,43000);B.syncOrder(a,43000);assert.deepEqual(saved.stats,a.stats);assert.deepEqual(saved.balance,a.balance);
 const other=make(992);C.enter(other);B.syncOrder(other,30000);assert.notDeepEqual(a.stats,other.stats);
});
test('patient changes and cabinet shuffles keep the active clock; inactive screens freeze it',()=>{
 const s=make(56);C.enter(s);B.syncOrder(s,17000);const seconds=s.balance.seconds,before=copy(s.stats);
 for(let i=0;i<20;i++)B.cabinet(s,stock,i);assert.equal(s.balance.seconds,seconds);assert.deepEqual(s.stats,before);
 const c=C.patient(s);C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:exact(c),checks,elapsed:17000},T,stock);C.afterReceipt(s);B.syncGap(s,3200);C.enter(s);
 assert.equal(s.balance.seconds,seconds+3); // Quarter-step remainder is carried, not reset.
 const freshSeconds=s.balance.seconds;B.syncOrder(s,1000);assert.equal(s.balance.seconds,freshSeconds+1);
 for(const phase of ['intro','receipt','transition','chapterEnd','finalNight','ending']){s.phase=phase;const b=copy(s.balance),stats=copy(s.stats);B.syncOrder(s,45000);assert.deepEqual(s.balance,b);assert.deepEqual(s.stats,stats)}
});
test('old balance histories, pending fractions, records and outcomes survive the revision',()=>{
 const s=G.run27(11,{count:4}),before=copy(s);s.balance.version=8;s.balanceVersion=8;
 const u=C.upgrade(copy(s),stock);assert.equal(u.balance.version,B.VERSION);
 for(const k of Object.keys(before.balance).filter(k=>k!=='version'))assert.deepEqual(u.balance[k],before.balance[k],k);
 for(const k of ['stats','records','chapters','unlocked','metrics','finalNight'])assert.deepEqual(u[k],s[k]);assert.deepEqual(B.averages(u),B.averages(before));
 const active=make(44);C.enter(active);B.syncOrder(active,12340);active.timer.remaining=C.limit(active)-12340;active.balance.version=8;active.balanceVersion=8;
 const restored=C.upgrade(copy(active),stock);assert.deepEqual(restored.stats,active.stats);B.syncOrder(restored,12340);assert.deepEqual(restored.stats,active.stats);B.syncOrder(restored,24000);
 active.balance.version=B.VERSION;B.syncOrder(active,24000);assert.deepEqual(restored.stats,active.stats);assert.deepEqual(restored.balance,active.balance);
});
test('time fluctuation never cancels action effects or converts mistakes into safe records',()=>{
 const s=make(75);C.enter(s);B.syncOrder(s,13000);const a=copy(s.stats);B.reward(s,{h:2,p:2,m:3});assert.ok(s.stats.h>a.h&&s.stats.p>a.p&&s.stats.m>a.m);
 const b=copy(s.stats);B.reward(s,{h:-3,p:3,m:-6});assert.ok(s.stats.h<b.h&&s.stats.p>b.p&&s.stats.m<b.m);
 const c=C.patient(s),r=C.settle(s,c,{action:'dispense',tray:{},checks,elapsed:15000},T,stock).record;assert.equal(r.assessment.safe,false);assert.equal(s.metrics.unsafe,1);
 B.advance(s,180);assert.equal(s.metrics.unsafe,1);assert.equal(r.assessment.safe,false);
});
test('a delayed update catches the FIRST pressure crossing even if the wave would fall later',()=>{
 let caught=0,receded=0;
 for(let seed=0;seed<100;seed++){
  const s=make(seed);C.enter(s);s.stats={h:30,p:81.9,m:30};B.syncOrder(s,45000);
  if(s.phase!=='chapterEnd')continue;caught++;const unchecked=make(seed);unchecked.stats={h:30,p:81.9,m:30};B.advance(unchecked,45);if(unchecked.stats.p<82)receded++;assert.ok(s.balance.seconds<=45);assert.ok(s.stats.p>=82);assert.equal(s.records.length,0);const frozen=copy(s.stats);B.syncOrder(s,45000);assert.deepEqual(s.stats,frozen);
  C.finishChapter(s);assert.equal(s.metrics.forcedDays,1);C.startChapter(s,T);assert.equal(s.stats.p,50);
 }
 assert.ok(caught>=50);assert.ok(receded>=10,'Must cover waves which crossed then fell below the line');
 const low=make(3);C.enter(low);low.stats={h:5,p:81.99,m:5};B.syncOrder(low,45000);assert.equal(low.ending,'bone');assert.equal(low.records.length,0);assert.equal(low.metrics.forcedDays,1);
});
test('all existing ending routes remain attainable and sparse/incorrect work is not upgraded',()=>{
 for(const seed of [1,11,20261019,424242]){const s=G.finish(G.run27(seed));assert.equal(s.ending,'spring');assert.ok(s.unlocked.morality100);assert.ok(s.metrics.helped>=100);assert.equal(s.records.length,162)}
 assert.equal(G.finish(G.run27(1,{count:4})).ending,'night');assert.equal(G.finish(G.run27(1,{count:1})).ending,'worm');
 assert.equal(G.finish(G.run27(1,{errorEvery:3})).ending,'wine');assert.notEqual(G.finish(G.run27(1,{errorEvery:7})).ending,'spring');
 assert.equal(G.finish(G.run27(1,{breath:true}),{resign:true}).ending,'fog');
});
console.log('Slow fluctuation verification complete: '+count+' suites.');
