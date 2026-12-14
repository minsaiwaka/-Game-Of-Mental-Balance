'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),G=require('./test-support/legacy-narrative.cjs'),N=require('./dist/narrative.js'),D=require('./dist/narrative-content.js'),Slots=require('./dist/save-slots.js'),PN=require('./dist/patient-names.js'),UI=require('./dist/ui-library.js'),{createCanvas}=require('./test-support/pixel-canvas.cjs');
assert.equal(D.revision,15);assert.equal(Object.keys(D.events).length,29);assert.ok(Object.keys(D.documents).length>=34);assert.ok(D.documents['doctor-roster']);
const s=G.make(11);G.C.startChapter(s,G.T);G.C.enter(s);const c=G.C.patient(s);G.C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:G.exact(c),checks:G.checks,elapsed:10000},G.T,G.stock);
const n=N.init(s);assert.deepEqual(N.comparisons(s),[]);assert.equal(N.compare(s,'copies',{},'en'),null);
n.duplicate={recordId:s.records[0].id,patientId:c.id,name:c.name,chapter:0,action:s.records[0].action,tray:G.copy(s.records[0].tray),claimed:s.records[0].action==='dispense'?'withdrawn':'dispensed'};
n.evidence.origin={id:'origin',opened:false};assert.equal(N.compare(s,'copies',{},'en'),null);n.evidence.copy={id:'copy',opened:false};
n.active={id:'S00',page:0,response:false,view:'comparison',comparisonId:'copies'};
const invariant=JSON.stringify([s.stats,s.records,s.cursor,s.orderElapsed,s.balanceClock,N.evaluation(s)]);
let rendered='',saves=0;const nodes=new Map(),document={getElementById(id){if(!nodes.has(id)){const node=/seal/.test(id)?createCanvas(96,64):{};node.classList={toggle(){},add(){}};node.addEventListener=()=>{};nodes.set(id,node)}return nodes.get(id)},querySelectorAll(){return[]}};
const window={Narrative:N,NarrativeContent:D,GameUI:UI,PACKAGES:G.stock,Scene:{drawPortrait(){}},L10n:{locale:'zh-Hant',patientName:name=>PN.display(name,window.L10n.locale,11)}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'dist/narrative-ui.js'),'utf8'),{window,document});
const options={state:s,employee:{name:'測試員'},open(html){rendered=html},save(){saves++},done(){}};
for(const locale of ['zh-Hant','en','ja']){window.L10n.locale=locale;window.NarrativeUI.show(options);assert.ok(rendered.includes('story-comparison'));assert.ok(rendered.includes(c.id));assert.ok(!rendered.includes('undefined'));assert.ok(rendered.includes(N.text(D.ui[n.duplicate.action],s,{},locale)));assert.ok(rendered.includes(N.text(D.ui[n.duplicate.claimed],s,{},locale)));assert.ok(n.evidence.origin.opened&&n.evidence.copy.opened)}
assert.equal(JSON.stringify([s.stats,s.records,s.cursor,s.orderElapsed,s.balanceClock,N.evaluation(s)]),invariant,'Reading may not reroll, rewrite history, change ending grade or award meters');
const left=nodes.get('story-compare-seal-0').snapshot(),right=nodes.get('story-compare-seal-1').snapshot();assert.notDeepEqual(left,right,'Gap must be physically visible on the stamps');
const bank=Slots.migrate(null);Slots.put(bank,0,s,{unlocked:{},history:[]});const restored=Slots.migrate(G.copy(bank)).slots[0].campaign;assert.equal(restored.narrative.active.view,'comparison');assert.equal(restored.narrative.active.comparisonId,'copies');assert.ok(N.compare(restored,'copies',{},'zh-Hant'));
nodes.get('story-comparison-back').onclick();assert.equal(n.active.view,null);assert.ok(!rendered.includes('story-comparison-paper'));assert.ok(saves>=4);
const old=path.resolve(__dirname,'./test-support/archive/0.13.0');
if(fs.existsSync(old)){
 const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(old,'dist/story-content.js'),'utf8'),box);const original=JSON.parse(JSON.stringify(box.window.STORY_CONTENT)),current=JSON.parse(JSON.stringify(G.T));
 for(const key of ['endings','positive','negative','timeout','achievements'])assert.deepEqual(current[key],original[key],key+' preserved');
 for(const file of ['cases.js','patient-social.js'])assert.equal(fs.readFileSync(path.join(__dirname,'dist',file),'utf8'),fs.readFileSync(path.join(old,'dist',file),'utf8'),file+' preserves accepted edits and game rules');
 const priorNames=require(path.join(old,'dist/patient-names.js')),currentNames=require('./dist/patient-names.js');
 assert.deepEqual(currentNames.data,priorNames.data);
 assert.deepEqual(currentNames.legacy,priorNames.legacy);
 for(const name of Object.keys({...priorNames.data,...priorNames.legacy}))for(const locale of ['zh-Hant','en','ja'])for(const seed of [0,47])assert.equal(currentNames.display(name,locale,seed),priorNames.display(name,locale,seed));
 const priorNPC=require(path.join(old,'dist/npc.js')),currentNPC=require('./dist/npc.js');for(const key of ['POOLS','DOCTORS','voices'])assert.deepEqual(currentNPC[key],priorNPC[key],key+' preserves approved names and patient dialogue');
 const originalStory={window:{}};for(const file of ['narrative-content.js','narrative-continuation.js'])vm.runInNewContext(fs.readFileSync(path.join(old,'dist',file),'utf8'),originalStory);for(const key of ['closing','wang'])assert.deepEqual(JSON.parse(JSON.stringify(D[key])),JSON.parse(JSON.stringify(originalStory.window.NarrativeContent[key])),key+' unchanged');assert.deepEqual(JSON.parse(JSON.stringify(D.events.S28)),JSON.parse(JSON.stringify(originalStory.window.NarrativeContent.events.S28)),'Post-report ending scene unchanged');
}
console.log('PASS paper comparison: discovered-only access, three languages, actual historical dispositions, visible seal difference, read-only meters/history, save/resume, close/back, and preserved patient/ending/review/achievement text.');
