'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const G=require('./test-support/game.cjs'),Slots=require('./dist/save-slots.js');
const R=require('./dist/review-case.js'),P=require('./dist/review-places.js'),D=require('./dist/docket.js'),H=require('./dist/hospital-round.js');
global.HospitalRound=H;
const campaign=G.make(202412);
assert.ok(H.enable(campaign));
assert.ok(R.active(campaign));
assert.ok(D.active(campaign));
assert.ok(H.begin(campaign,'arrival'));
assert.ok(H.perform(campaign,'sign'));
assert.equal(H.finish(campaign).kind,'arrival');
assert.match(R.intro[0],/改約/);
const forensic=[];
for(let chapter=0;chapter<27;chapter++){
 assert.equal(campaign.chapter,chapter);
 G.C.startChapter(campaign,G.T);
 if(campaign.pendingBatch)G.C.acknowledge(campaign,true);
 assert.ok(G.C.enter(campaign));
 const patient=G.C.patient(campaign);
 const result=G.C.settle(campaign,patient,{action:patient.issue?'refer':'dispense',reason:patient.issue,tray:G.exact(patient),checks:G.checks,elapsed:10500},G.T,G.stock);
 assert.ok(!result.blocked);
 if(result.record?.thread?.visit>0)G.Q.stamp(campaign,result.record.id,'retain');
 G.C.afterReceipt(campaign);
 assert.ok(H.begin(campaign,'handover'));
 const before=JSON.stringify(campaign.records);
 const episode=R.scenes.find(scene=>scene.chapter===chapter);
 if(episode){
  const view=H.inspect(campaign,'zh-Hant');
  assert.ok(view.taskLabel.includes(view.place));
  assert.equal(view.incident.activity.type,episode.task.type);
  for(const lang of ['en','ja']){
   const reading=H.inspect(campaign,lang).incident;
   assert.ok(reading.heading&&reading.scene&&reading.activity.documents.every(Boolean));
   assert.ok(reading.activity.fields.every(f=>f.options.every(option=>option.label)));
  }
  assert.equal(H.finish(campaign),null);
  assert.equal(H.perform(campaign,'fixed'),false);
  assert.equal(H.submitActivity(campaign),false);
  for(const field of episode.task.fields){
   assert.equal(H.setActivityField(campaign,field.id,'unlisted'),false);
   assert.ok(H.setActivityField(campaign,field.id,field.options.find(([key])=>key!==field.answer)[0]));
  }
  assert.ok(H.submitActivity(campaign));
  assert.equal(H.inspect(campaign,'zh-Hant').incident.activity.status,'retry');
  assert.equal(H.perform(campaign,'fixed'),false);
  for(const field of episode.task.fields)assert.ok(H.setActivityField(campaign,field.id,field.answer));
  const bundle=Slots.migrate(null);
  Slots.put(bundle,0,campaign,{unlocked:{},history:[]});
  const restored=Slots.migrate(JSON.parse(JSON.stringify(bundle))).slots[0].campaign;
  assert.deepEqual(restored.hospital.round.activity.values,campaign.hospital.round.activity.values);
  const away=episode.place==='canteen'?'terrace':'canteen';
  assert.ok(H.move(campaign,away));assert.equal(H.submitActivity(campaign),false);
  assert.ok(H.move(campaign,episode.place));assert.ok(H.submitActivity(campaign));
  assert.equal(H.inspect(campaign,'zh-Hant').incident.activity.status,'verified');
  assert.equal(H.submitActivity(campaign),false);
  assert.ok(H.perform(campaign,chapter===0?'sent':'fixed'));
  forensic.push(episode.task.type);
 }else if(chapter<5){
  const side=[null,['canteen','cover'],['records','repair'],['terrace','listen'],['ward','handoff']][chapter];
  assert.ok(H.move(campaign,side[0]));
  assert.ok(H.perform(campaign,side[1]),'Side action unavailable: '+side[1]);
  assert.equal(H.perform(campaign,side[1]),false);
  assert.ok(P.result(campaign,side[1],'ja'));
 }else if(chapter===6){
  assert.ok(H.move(campaign,'records'));
  assert.ok(H.perform(campaign,'copy'));
 }
 assert.equal(JSON.stringify(campaign.records),before,'Let the case record retain its actual outcome');
 const round=H.finish(campaign);assert.equal(round.kind,'handover');
 G.C.finishChapter(campaign,round.forced);
 if(chapter===1){
  assert.ok(campaign.hospital.carry?.p<=-2);
  assert.match(H.briefing(campaign,'zh-Hant'),/接了電話/);
 }
}
assert.deepEqual(forensic,['intake','call','interview','search','route','submit']);
assert.deepEqual(campaign.hospital.repairs,[{incident:'receipt',chapter:2}]);
assert.equal(H.evaluation(campaign).unresolved,0);
assert.ok(H.hiddenReady(campaign));
assert.ok(campaign.hospital.callbacks.length);
assert.ok(campaign.hospital.indexed.length);
assert.match(H.terminal(campaign,'zh-Hant')[0],/我批准把改期中的人算成取消/);
assert.match(H.terminal(campaign,'zh-Hant')[2],/留存的原聯/);
assert.match(R.epilogue(campaign,'zh-Hant'),/回電/);
G.C.startChapter(campaign,G.T);
if(campaign.pendingBatch)G.C.acknowledge(campaign,true);
G.finish(campaign);
assert.equal(campaign.chapter,28);
assert.ok(campaign.ending&&campaign.records.every(record=>record.outcome));

const html=readFileSync(path.join(__dirname,'dist/index.html'),'utf8');
assert.ok(html.indexOf('review-case.js')<html.indexOf('docket.js'));
console.log('PASS 0.24.0: six distinct investigations, validated drafts and retry, four place actions, closed-case correction, next-shift pressure, immutable medical records and full ending.');
