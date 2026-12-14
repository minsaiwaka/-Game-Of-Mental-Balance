'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),root=path.resolve('outputs/精神配平師-0.10.0'),G=require(path.join(root,'test-support/game.cjs')),I=require(path.join(root,'dist/identity-art.js')),Slots=require(path.join(root,'dist/save-slots.js')),N=require(path.join(root,'dist/npc.js'));
function before(chapters){const s=G.make(2026102013+chapters);for(let i=0;i<chapters;i++){
 G.C.startChapter(s,G.T);if(s.pendingBatch)G.C.acknowledge(s,true);G.C.breathe(s);assert.ok(G.C.enter(s));
 for(let j=0;j<6;j++){const c=G.C.patient(s);for(let t=100;t<=12000;t+=100)G.B.syncOrder(s,t);assert.ok(s.stats.p<G.C.FORCE);const result=G.C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:G.exact(c),checks:G.checks,elapsed:12000},G.T,G.stock);assert.ok(!result.blocked);if(G.C.afterReceipt(s)==='chapterEnd')break;G.B.syncGap(s,3200);assert.ok(G.C.enter(s))}
 G.C.finishChapter(s);
 }G.C.startChapter(s,G.T);if(s.pendingBatch)G.C.acknowledge(s,true);G.C.achievements(s);assert.equal(s.chapter,chapters);assert.equal(s.records.length,chapters*6);assert.equal(s.phase,'intro');return s}
const bundle=Slots.migrate(null),manifest=[];
for(const [i,chapters,name]of [[0,26,'終夜前測試']]){
 const s=before(chapters);if(chapters===27){const f=G.F.init(s);for(let j=0;j<3;j++)G.F.advance(s);f.faceElapsed=0;f.doctor=N.DOCTORS[G.C.hash(s.seed,'self-doctor')%N.DOCTORS.length];s.phase='selfNight'}
 const employee={name,parts:I.parts(37+i*71,i%2?'女':'男'),number:'LG-07-TEST'+(chapters+1),employer:I.EMPLOYER,issued:'26.11.03'},profile={nickname:name,employee,unlocked:G.copy(s.unlocked),history:[]};Slots.put(bundle,i,s,profile);manifest.push({slot:i+1,chapter:chapters+1,calendarDay:chapters+1,label:G.C.label(chapters),records:s.records.length,phase:s.phase});
}bundle.activeSlot=0;assert.ok(Slots.valid(bundle));assert.equal(bundle.activeSlot,0);assert.equal(bundle.slots.filter(Boolean).length,1);
const out=path.resolve('outputs/精神配平師-0.10.0-倒數第二天存檔');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'save.json'),JSON.stringify(bundle,null,2));fs.writeFileSync(path.join(out,'檔案內容.json'),JSON.stringify(manifest,null,2));console.log(JSON.stringify(manifest));
