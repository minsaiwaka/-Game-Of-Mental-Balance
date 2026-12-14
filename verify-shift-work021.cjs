'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const G=require('./test-support/game.cjs'),W=require('./dist/shift-work.js'),Story=require('./dist/work-story.js');
const I=require('./dist/identity-art.js'),Names=require('./dist/patient-names.js');
const {C,T,stock,B,copy}=G;
const solve=rows=>Object.fromEntries(rows.map(r=>[r.id,{action:r.action,consent:r.consent}]));
function handle(s,wrong=false){
 assert.ok(C.enter(s));
 const c=C.patient(s);
 const {record:r}=C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,elapsed:8000,tray:G.exact(c),checks:G.checks},T,stock);
 assert.ok(r);
 if(r.dispatch){
  assert.equal(C.afterReceipt(s),'receipt','Handover must be resolved before another patient');
  assert.equal(C.enter(s),false);
  const picked=wrong?W.DAY_ROUTES.find(a=>a!==r.dispatch.route):r.dispatch.route;
  assert.ok(W.deliver(s,r.id,picked));
  assert.equal(W.deliver(s,r.id,picked),false);
 }
 if(!G.Q.canAdvance(s,r))assert.ok(G.Q.stamp(s,r.id,'retain'));
 C.afterReceipt(s);
 if(s.phase!=='chapterEnd')B.syncGap(s,s.chapter%2?1400:2000);
 return r;
}
function simulate(seed,mode){
 const s=G.make(seed);assert.ok(W.enable(s));assert.equal(W.enable(s),false);
 for(let chapter=0;chapter<27;chapter++){
  C.startChapter(s,T);
  if(s.pendingBatch)C.acknowledge(s,true);
  if(W.pending(s)){
   assert.equal(C.enter(s),false);
   const rows=W.rows(s);
   const original=copy(s.records);
   assert.equal(W.review(s,{mode:'edit',changes:{}}),false);
   const receipt=W.review(s,{mode,changes:solve(rows)});
   assert.ok(receipt);
   assert.equal(W.review(s,{mode,changes:solve(rows)}),false);
   assert.deepEqual(s.records,original,'Outgoing paperwork must never rewrite the medical records');
  }
  for(let i=0;i<6;i++)handle(s,mode==='forward');
  C.finishChapter(s);
 }
 C.startChapter(s,T);
 if(s.pendingBatch)C.acknowledge(s,true);
 return G.finish(s);
}
for(const seed of [1,7,42,20261204,99993]){
 const s=G.make(seed);
 W.enable(s);
 const patient=s.patients[1];
 assert.equal(patient.name,'司馬梓豪');
 assert.equal(patient.diagnosis,'思春症');
 assert.equal(patient.gender,'男');
 assert.equal(patient.maritalStatus,'已婚');
 assert.equal(I.parts(patient.avatar,patient.gender).hair,8);
 assert.equal(I.parts(patient.avatar,patient.gender).accessory,1);
 for(const locale of ['en','ja'])assert.equal(Names.display(patient.name,locale),'Sima Zihao');
 const first=handle(s),sima=handle(s);
 assert.notEqual(first.npcId,'NPC-SIMA');
 assert.equal(sima.npcId,'NPC-SIMA');
 assert.equal(sima.maritalStatus,'已婚');
 assert.ok(sima.assessment.safe);
 assert.deepEqual(sima.tray,{});
 for(let i=2;i<6;i++)handle(s);
 C.finishChapter(s);C.startChapter(s,T);
 assert.equal(W.rows(s)[0].patient,'司馬梓豪');
 const raw=JSON.stringify(s.records),roundtrip=C.upgrade(copy(s),stock);
 assert.deepEqual(W.rows(roundtrip),W.rows(s));
 assert.equal(JSON.stringify(roundtrip.records),raw);
 const out=W.review(roundtrip,{mode:'edit',changes:solve(W.rows(roundtrip))});
 assert.equal(out.changes[0].action,'refer');
 assert.equal(out.changes[0].result,'corrected');
}
const good=simulate(11,'edit'),forwarded=simulate(11,'forward'),held=simulate(11,'defer');
assert.equal(good.records.length,162);
assert.equal(good.ending,'spring');
assert.ok(Object.keys(good.shiftWork.dispatches).length>=11);
assert.equal(Object.keys(good.shiftWork.reviews).length,13);
assert.equal(W.evaluation(good),2);
assert.equal(W.evaluation(held),0);
assert.equal(W.evaluation(forwarded),-3);
assert.ok(good.records.some(r=>r.thread?.packet.localized.en.extra.includes('corrected the outgoing register')));
assert.ok(forwarded.records.some(r=>r.thread?.packet.localized.en.extra.includes('did not confirm')));
const existing=G.make(237);
C.enter(existing);const snapshot=copy(C.patient(existing));assert.ok(W.enable(existing));
assert.deepEqual(C.patient(existing),snapshot);
assert.equal(existing.shiftWork.from,1);
assert.ok(!W.active(existing));
assert.equal(existing.patients[1].name,'司馬梓豪');
assert.equal(existing.patients[1].maritalStatus,'已婚');

const Slots=require('./dist/save-slots.js'),bank=Slots.migrate(null),archived=copy(good);
archived.patients[1].maritalStatus='未婚';
archived.records.find(r=>r.npcId==='NPC-SIMA').maritalStatus='未婚';
const unaffected=copy(archived.patients[0]);
Slots.put(bank,11,archived,{unlocked:{},history:[]});
Slots.put(bank,19,copy(archived),{unlocked:{},history:[]});
const refreshed=Slots.migrate(bank);
for(const slot of [11,19]){
 const campaign=refreshed.slots[slot].campaign;
 assert.equal(campaign.patients[1].maritalStatus,'已婚');
 assert.equal(campaign.records.find(r=>r.npcId==='NPC-SIMA').maritalStatus,'已婚');
 assert.deepEqual(campaign.patients[0],unaffected);
}
assert.equal(archived.patients[1].maritalStatus,'未婚','Migration acts on the loaded copy of the save');
assert.equal(C.upgrade(copy(archived),stock).patients[1].maritalStatus,'已婚');

for(const locale of ['zh-Hant','en','ja']){
 for(const chain of ['worker','caregiver','printer'])for(let stage=0;stage<5;stage++)assert.ok(Story.patient(chain,stage,locale));
 assert.ok(Story.note({chapter:0},locale));
 assert.ok(Story.opening(locale));
 assert.ok(Story.returnNote({id:'R0002',result:'mismatch'},locale).includes('R0002'));
}
// Exercise the production markup and form handlers with their model bound.
const view=G.make(31);W.enable(view);
for(let i=0;i<6;i++)handle(view);
C.finishChapter(view);C.startChapter(view,T);
let displayed='',saved=0,result;
const rows=W.rows(view),fields=rows.map(data=>({dataset:{registerRow:data.id},querySelectorAll:()=>['action','consent'].map(key=>({dataset:{registerField:key},value:data[key]}))}));
const buttons=['edit','forward','defer'].map(mode=>({dataset:{registerMode:mode}}));
const UI=require('./dist/ui-library.js'),document={querySelector:()=>({}),querySelectorAll:q=>q==='[data-register-row]'?fields:buttons};
const window={ShiftWork:W,WorkStory:Story,L10n:{locale:'en',patientName:name=>Names.display(name,'en')},GameUI:UI,document};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'dist/shift-work-ui.js'),'utf8'),{window});
assert.ok(window.ShiftWorkUI.night(view,{open:html=>displayed=html,save:()=>saved++,done:v=>result=v,title(){}}));
assert.ok(displayed.includes('Sima Zihao')&&!/\p{Script=Han}/u.test(displayed));
assert.ok(displayed.includes('Day-shift original')&&displayed.includes('Outgoing register'));
buttons[0].onclick();assert.equal(saved,1);assert.ok(result.changes.every(r=>r.result==='corrected'));
assert.ok(!window.ShiftWorkUI.night(view,{open(){},save(){},done(){},title(){}}));
console.log('PASS shift rebuild: guaranteed first-day Sima in five seeds, real delivery routing, first-night and thirteen-night reviews, played endings, migration, original-record immutability, callbacks and production localized desk controls.');
