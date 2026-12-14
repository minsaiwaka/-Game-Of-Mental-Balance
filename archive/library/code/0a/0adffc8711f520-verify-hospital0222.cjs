'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const G=require('./test-support/game.cjs'),S=require('./dist/hospital-story.js'),H=require('./dist/hospital-round.js'),D=require('./dist/docket.js'),UI=require('./dist/ui-library.js'),Slots=require('./dist/save-slots.js');
global.HospitalRound=H;
const s=G.make(73);
assert.ok(H.enable(s));assert.ok(H.usesStory(s));assert.ok(H.needsArrival(s));assert.equal(G.C.enter(s),false);
s.hospital.docket=1;
assert.ok(H.begin(s,'arrival'));assert.equal(H.finish(s),null);
for(const site of Object.keys(S.places)){
 const raw=fs.readFileSync(path.join(__dirname,'dist/assets/hospital',site+'.png'));
 assert.equal(raw.subarray(1,4).toString(),'PNG');
 assert.ok(raw.length>90000);
}
assert.equal(H.inspect(s,'en').sites.length,5);
assert.ok(H.move(s,'terrace'));assert.ok(H.perform(s,'task'));assert.ok(s.stats.p<50);assert.equal(H.perform(s,'task'),false);
assert.ok(H.move(s,'reception'));assert.ok(H.perform(s,'sign'));assert.equal(H.perform(s,'sign'),false);
const bundle=Slots.migrate(null);Slots.put(bundle,0,s,{unlocked:{},history:[]});
const restored=Slots.migrate(JSON.parse(JSON.stringify(bundle))).slots[0].campaign;
assert.equal(H.current(restored).site,'reception');assert.equal(H.inspect(restored,'ja').left,0);
assert.equal(H.finish(restored).kind,'arrival');assert.ok(G.C.enter(restored));

for(let chapter=0;chapter<27;chapter++){
 assert.equal(restored.chapter,chapter);
 G.C.startChapter(restored,G.T);
 if(restored.pendingBatch)G.C.acknowledge(restored,true);
 assert.ok(G.C.enter(restored));
 const p=G.C.patient(restored),result=G.C.settle(restored,p,{action:p.issue?'refer':'dispense',reason:p.issue,tray:G.exact(p),checks:G.checks,elapsed:10500},G.T,G.stock);
 assert.ok(!result.blocked);
 if(result.record?.thread?.visit>0)G.Q.stamp(restored,result.record.id,'retain');
 G.C.afterReceipt(restored);
 assert.ok(H.begin(restored,'handover'));
 const incident=D.scenes.find(scene=>scene.chapter===chapter);
 const before=JSON.stringify(restored.records);
 assert.deepEqual(G.C.finishChapter(restored),[],'Campaign cannot advance through an active round');
 if(incident){
  const initial=H.inspect(restored,'en');
  assert.equal(initial.canFinish,false);
  assert.equal(initial.incident.evidence.slips.length,4);
  const spare=incident.place==='canteen'?'terrace':'canteen';
  assert.ok(H.move(restored,spare));assert.ok(H.perform(restored,'task'));assert.equal(H.perform(restored,'task'),false);
  assert.equal(H.inspect(restored,'en').left,1);
  const third=Object.keys(S.places).find(id=>id!==spare&&id!==incident.place);
  assert.ok(H.move(restored,third));assert.equal(H.perform(restored,'task'),false);
  assert.ok(H.move(restored,incident.place));assert.equal(H.perform(restored,'fixed'),false);
  const wrong=incident.exhibits.map(([id])=>id).filter(id=>!incident.proof.includes(id));
  for(const id of wrong)assert.ok(H.toggleExhibit(restored,id));
  assert.equal(H.toggleExhibit(restored,incident.proof[0]),false);
  assert.ok(H.compareExhibits(restored));assert.equal(H.perform(restored,'fixed'),false);
  assert.match(H.inspect(restored,'zh-Hant').incident.evidence.hint,/對不上/);
  for(const id of wrong)assert.ok(H.toggleExhibit(restored,id));
  assert.ok(H.toggleExhibit(restored,incident.proof[1]));
  const draft=G.copy(restored);
  assert.deepEqual(H.inspect(draft,'en').incident.evidence.checked,[incident.proof[1]]);
  assert.ok(H.toggleExhibit(restored,incident.proof[0]));
  assert.ok(H.compareExhibits(restored));
  assert.ok(H.perform(restored,'fixed'));assert.equal(H.perform(restored,'fixed'),false);
  assert.deepEqual(restored.hospital.decisions[incident.id].proof,incident.proof);
 }
 assert.equal(JSON.stringify(restored.records),before,'Hospital choices must preserve clinical records');
 const round=H.finish(restored);
 assert.equal(round.kind,'handover');
 assert.equal(H.begin(restored,'handover'),false,'A completed round cannot be farmed on reload');
 G.C.finishChapter(restored,round.forced);
 if(incident){
  assert.ok(H.briefing(restored,'zh-Hant'));assert.ok(H.briefing(restored,'en'));assert.ok(H.briefing(restored,'ja'));
 }
}
G.C.startChapter(restored,G.T);
assert.equal(restored.chapters.length,27);
assert.equal(restored.hospital.history.length,28);
assert.equal(Object.keys(restored.hospital.decisions).length,6);
assert.equal(H.evaluation(restored).scope,true);assert.equal(H.hiddenReady(restored),true);
assert.equal(H.terminal(restored,'zh-Hant').length,2);
assert.match(H.terminal(restored,'zh-Hant')[0],/07-C 是我核准的/);
assert.match(H.terminal(restored,'zh-Hant')[1],/紙邊的數字/);
assert.match(D.patient(restored,'worker',1,'zh-Hant'),/換掉/);
assert.equal(H.applyCarry(restored),false);
const consequence=G.copy(restored);
consequence.hospital.decisions.receipt.id='sent';consequence.hospital.decisions.master.id='sent';
assert.equal(H.evaluation(consequence).unresolved,1);
assert.equal(H.hiddenReady(consequence),false);
assert.ok(G.B.regulation(consequence)<G.B.regulation(restored));
assert.match(D.patient(consequence,'worker',1,'zh-Hant'),/換掉/,'018 correction and 026 dispatch are independent');
consequence.hospital.decisions.correction.id='sent';
assert.match(D.patient(consequence,'worker',1,'zh-Hant'),/還是 026/,'Changing the fax disposition changes the patient reply');
const completed=G.copy(restored);
if(completed.pendingBatch)G.C.acknowledge(completed,true);
G.finish(completed);
assert.equal(completed.chapters.length,28);
assert.ok(completed.finalNight?.result?.assessment.safe&&completed.ending);
assert.ok(completed.records.every(record=>record.outcome));
const noReset=G.make(77);noReset.chapter=7;noReset.stats.p=83;noReset.daily.capacityReached=true;noReset.phase='chapterEnd';
assert.ok(H.begin(noReset,'handover',true));assert.equal(H.usesStory(noReset),false);
assert.ok(H.move(noReset,'terrace'));assert.ok(H.perform(noReset,'task'));assert.ok(noReset.stats.p<82);
assert.equal(H.finish(noReset).forced,true);G.C.finishChapter(noReset,true);G.C.startChapter(noReset,G.T);
assert.ok(noReset.stats.p<50);assert.equal(noReset.metrics.forcedDays,1);

// Production round markup uses real scene data, and the existing dialog retains a live timer.
const read=file=>fs.readFileSync(path.join(__dirname,'dist',file),'utf8');
const app=read('app.js'),css=read('workroom.css');
for(const phrase of ['HospitalRound?.current(s))return hospitalPanel()','HospitalRound?.begin(s,\'handover\'','HospitalRound.begin(s,\'arrival\''])assert.ok(app.includes(phrase),phrase);
assert.match(app,/id="detail-title"/);assert.match(app,/class="sheet-actions"/);
assert.match(css,/\.workstation\s*\{[^}]*grid-template-rows: 52% minmax/);
assert.match(css,/#modal\.docked:has\(\.medical-sheet\)\s*\{[^}]*width: 756px/);
assert.match(css,/#modal\.docked \.document-large\.medical-sheet\s*\{[^}]*background: none/);
const canvas={width:1,height:1,getContext:()=>({getImageData:()=>({data:new Uint8ClampedArray(320*320*4)}),putImageData(){},drawImage(){}})};
class Sprite{set src(file){assert.equal(fs.readFileSync(path.join(__dirname,'dist',file))[25],6,file+' must have an alpha channel');queueMicrotask(()=>this.onload())}}
const window={Image:Sprite,document:{createElement:()=>({...canvas})},dispatchEvent(){},HospitalRound:H,HospitalStory:S,GameUI:UI};
const env=vm.createContext({window,Event});vm.runInContext(read('painted-portraits.js'),env);vm.runInContext(read('hospital-ui.js'),env);
(async()=>{
 assert.equal(await window.PaintedPortraits.ready,19);
 assert.equal(window.PaintedPortraits.personKey({featured:'sima'}),'sima');
 assert.equal(window.PaintedPortraits.personKey({thread:{chain:'worker'},gender:'女'}),null);
 const arrival=G.make(11);H.begin(arrival,'arrival');
 const html=window.HospitalUI.html(arrival,'en');assert.match(html,/Sign in and take the window key/);assert.equal((html.match(/data-hospital-site=/g)||[]).length,5);
 const legacy=G.make(89);H.enable(legacy);delete legacy.hospital.docket;legacy.hospital.signed=true;G.C.enter(legacy);
 assert.ok(H.begin(legacy,'handover'));
 assert.ok(H.inspect(legacy,'en').incident.original);
 assert.ok(H.perform(legacy,'fixed'),'A save begun before the inquiry keeps its existing disposition rules');
 console.log('PASS 0.23.0: six two-slip deductions across 27 shifts, wrong pairs and persisted drafts, branch-specific dialogue, legacy route, final consultation evidence, clinical record immutability and completed campaign.');
})().catch(error=>{console.error(error);process.exitCode=1});
