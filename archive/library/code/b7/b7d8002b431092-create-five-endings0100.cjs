'use strict';
// Generates QA fixtures via actual campaign actions, never the user's save files.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),root=path.resolve('outputs/精神配平師-0.10.0'),G=require(path.join(root,'test-support/game.cjs')),I=require(path.join(root,'dist/identity-art.js')),Slots=require(path.join(root,'dist/save-slots.js')),Store=require(path.join(root,'desktop/save-store.cjs'));
const out=path.resolve('outputs/精神配平師-0.10.0-五結局存檔'),bundle=Slots.migrate(null),manifest=[];
function beforeEnding(options={},badSelf=false){
 const s=G.run27(1,options);assert.equal(s.ending,null,'ordinary shifts complete');assert.equal(s.chapter,27);
 const f=G.draft(s);assert.ok(G.F.dispense(s));
 if(badSelf){const doses=new Set(f.rx.map(r=>r.doseKey)),wrong=G.stock.find(p=>!doses.has(G.F.dose(p)?.key));assert.ok(wrong);G.F.take(s,wrong.sku,G.stock);G.F.take(s,wrong.sku,G.stock)}
 else for(const row of f.rx)for(let n=0;n<row.qty;n++)assert.ok(G.F.take(s,row.key,G.stock));
 assert.ok(G.F.finish(s,'dispense',G.stock));G.F.finalizeChapter(s);G.C.beginFinalReport(s,G.T);G.C.acknowledge(s,true);
 assert.equal(s.chapter,28);assert.equal(s.chapters.length,28);assert.equal(s.pendingBatch,null);assert.ok(s.records.every(r=>r.outcome));assert.equal(s.ending,null);assert.equal(s.phase,'finalReport');assert.equal(G.C.hiddenEligible(s),false);
 return s;
}
const recipes=[['spring',{},false],['night',{count:4},false],['wine',{errorEvery:3},false],['worm',{count:1},false],['bone',{errorEvery:3},true]];
for(const[index,[id,options,badSelf]]of recipes.entries()){
 const s=beforeEnding(options,badSelf);assert.equal(G.C.ending(s),id);const restored=G.C.upgrade(G.copy(s),G.stock);assert.ok(G.C.validate(restored));assert.equal(G.C.ending(restored),id);
 const projected=G.copy(restored);G.C.finishCampaign(projected);assert.equal(projected.ending,id);assert.equal(projected.phase,'ending');assert.equal(G.C.label(0),'第1日');
 const name='結局檔案0'+(index+1),employee={name,parts:I.parts(23+index*43,index%2?'女':'男'),number:'LG-07-END0'+(index+1),employer:I.EMPLOYER,issued:'26.11.03'},profile={nickname:name,employee,unlocked:G.copy(s.unlocked),history:[]};
 Slots.put(bundle,index,s,profile);manifest.push({slot:index+1,title:G.T.endings[id].title,expectedEnding:id,chapter:28,completedPatientRecords:s.records.length,phase:s.phase,continueShowsEnding:true});
}
bundle.activeSlot=0;assert.ok(Slots.valid(bundle));const text=JSON.stringify(bundle,null,2);assert.ok(Buffer.byteLength(text)<8*1024*1024);
// Round-trip through the actual native store, inside this task's work folder.
const testdir=path.resolve('work/five-endings-native-'+Date.now()),store=new Store(testdir);assert.ok(store.queue(text));store.flush();const reread=JSON.parse(store.read());assert.ok(Slots.valid(reread));
for(const[row,item]of manifest.map((item,i)=>[reread.slots[i],item])){assert.equal(row.campaign.ending,null);assert.equal(row.campaign.phase,'finalReport');const state=G.C.upgrade(row.campaign,G.stock);G.C.finishCampaign(state);assert.equal(state.ending,item.expectedEnding)}
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'save.json'),text);fs.writeFileSync(path.join(out,'存檔核驗.json'),JSON.stringify({version:'0.10.0',nativeStoreRoundTrip:'passed',fiveDistinctRoutes:'passed',saveBytes:Buffer.byteLength(text),slots:manifest},null,2));
console.log(JSON.stringify({bytes:Buffer.byteLength(text),slots:manifest},null,2));
