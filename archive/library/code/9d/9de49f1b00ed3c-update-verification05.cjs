const fs=require('fs'),base='outputs/night-window/';let t=fs.readFileSync(base+'verify-campaign.cjs','utf8');
t=t.replaceAll("'candle'","'bone'").replace("same transaction candle","same transaction early bone");
t=t.replace("assert.equal(fog.ending,'fog')","assert.equal(fog.ending,'worm')").replace('s.unlocked.endFog','s.unlocked.endWorm').replace('fog.unlocked.endFog','fog.unlocked.endWorm').replace("assert.equal(bone.ending,'bone')","assert.equal(bone.ending,'worm')").replace('bone.unlocked.endBone','bone.unlocked.endWorm');
t=t.replaceAll('T.achievements.length,24','T.achievements.length,32').replaceAll('a.id)).size,24','a.id)).size,32');
t=t.replace("s.timer.remaining=30000;assert.equal(C.shiftClock(s).text,'09:01');assert.equal(C.shiftClock(s,25000).text,'09:02')","s.timer.remaining=20000;assert.equal(C.shiftClock(s).text,'09:01');assert.equal(C.shiftClock(s,10000).text,'09:02')");
t=t.replace("for(const p of s.patients){const pool=", "for(const p of s.patients){if(p.fox)continue;const pool=");
const cut=t.indexOf("test('45-second limit");t=t.slice(0,cut)+String.raw`
test('day30 and night25 limits; boundary timeout is atomic and late stress scales',()=>{
 for(const chapter of [0,1])for(const offset of [-1,0]){const s=make(1);s.chapter=chapter;C.startChapter(s,T);C.enter(s);const c=C.patient(s),limit=C.limit(s);assert.equal(limit,chapter?25000:30000);const r=C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:exact(c),checks:check,elapsed:limit+offset},T,stock);assert.equal(r.record.action,offset<0?(c.issue?'refer':'dispense'):'timeout')}
});
test('fox patient is exactly calendar day7, patient2, four certificates and six distinct bags',()=>{
 const s=make(987);s.chapter=6;s.cursor=1;C.startChapter(s,T);C.enter(s);const c=C.patient(s);assert.equal(c.name,'王文傑');assert.equal(s.day,7);assert.equal(c.certificates.length,4);assert.equal(c.rx.length,6);assert.equal(new Set(c.rx.map(r=>r.key)).size,6);assert.ok(c.presentIllness.includes('不代表同時服用'));const a=C.settle(s,c,{action:'dispense',tray:exact(c),checks:check,elapsed:10000},T,stock);assert.ok(a.record.assessment.safe);assert.ok(s.unlocked.fox);const slow=make(987);slow.chapter=6;slow.cursor=1;C.startChapter(slow,T);C.enter(slow);C.settle(slow,C.patient(slow),{action:'dispense',tray:exact(C.patient(slow)),checks:check,elapsed:10001},T,stock);assert.equal(slow.metrics.foxFast,false)
});
test('breathing spends happiness once each chapter and audits are per distinct order',()=>{
 const s=make(765);assert.equal(C.breathe(s),true);assert.deepEqual(s.stats,{h:46,p:42,m:10});assert.equal(C.breathe(s),false);C.enter(s);assert.equal(C.breathe(s),false);assert.equal(C.audit(s),true);assert.equal(C.audit(s),false);const c=C.patient(s);C.settle(s,c,{action:'dispense',tray:exact(c),checks:check,elapsed:8000},T,stock);assert.equal(s.records[0].audited,true);C.afterReceipt(s);assert.equal(C.audit(s),true);assert.equal(s.metrics.audits,2);s.stats.p=80;s.stats.m=74;assert.equal(C.reviewDelay(s),1200);s.stats.m=75;assert.equal(C.reviewDelay(s),600);s.stats.p=79;assert.equal(C.reviewDelay(s),0);
 C.finishChapter(s);C.startChapter(s,T);assert.equal(C.breathe(s),true);assert.equal(s.metrics.breathUses,2);
});
test('happiness and discipline change pressure without altering correct-care outcome weights',()=>{
 const one=make(1),two=make(1),low=make(1);for(const s of [one,two,low])C.enter(s);two.stats={h:75,p:50,m:80};low.stats.h=20;
 const record=s=>C.settle(s,C.patient(s),{action:'dispense',tray:exact(C.patient(s)),checks:check,elapsed:5000},T,stock).record;const a=record(one),b=record(two),c=record(low);assert.equal(a.delta.p-b.delta.p,1.4);assert.equal(c.delta.p-a.delta.p,1.5);assert.deepEqual(C.resolve(one,a,T).weights,C.resolve(two,b,T).weights)
});
test('six ending routes have reachable predicates; final choice alone cannot bypass hidden requirements',()=>{
 const spring=run(1);assert.equal(spring.ending,'spring');
 // Full safe runs with deliberate early handovers provide a reduced-coverage good route.
 const route=(count,skip=false,breath=false)=>{const s=make(1);for(let i=0;i<28;i++){C.startChapter(s,T);if(s.pendingBatch)C.acknowledge(s,!skip);if(breath)C.breathe(s);C.enter(s);for(let j=0;j<count;j++){const c=C.patient(s);C.settle(s,c,{action:c.issue?'refer':'dispense',reason:c.issue,tray:exact(c),checks:check,elapsed:8000},T,stock);C.afterReceipt(s)}C.finishChapter(s)}C.beginFinalReport(s,T);C.acknowledge(s,!skip);return s};
 const night=route(4);assert.equal(C.ending(night),'night');
 const worm=route(1);assert.equal(C.ending(worm),'worm');
 const hidden=route(6,false,true);assert.equal(C.hiddenEligible(hidden),true);assert.notEqual(C.ending(hidden),'fog');hidden.resigned=true;assert.equal(C.ending(hidden),'fog');
 const wrong=make(1);for(let i=0;i<28;i++){C.startChapter(wrong,T);if(wrong.pendingBatch)C.acknowledge(wrong,true);C.enter(wrong);for(let j=0;j<4;j++){const c=C.patient(wrong);const r=C.settle(wrong,c,{action:'refer',reason:'signature',elapsed:5000},T,stock);if(wrong.ending)break;C.afterReceipt(wrong)}if(wrong.ending)break;C.finishChapter(wrong)}if(!wrong.ending){C.beginFinalReport(wrong,T);C.acknowledge(wrong,true);assert.equal(C.ending(wrong),'wine')}else assert.fail('wine route must finish all chapters');
 const early=make(2);C.enter(early);early.stats={h:5,p:89,m:0};C.settle(early,C.patient(early),{action:'timeout',elapsed:C.limit(early)},T,stock);assert.equal(early.ending,'bone');early.resigned=true;assert.equal(C.hiddenEligible(early),false)
});
test('pressure history retains the actual peak after a between-order breath',()=>{const s=make(1);C.enter(s);s.stats.p=80;const c=C.patient(s);C.settle(s,c,{action:'dispense',tray:exact(c),checks:check,elapsed:1000},T,stock);const peak=s.stats.p;C.afterReceipt(s);s.phase='transition';C.breathe(s);C.finishChapter(s);assert.equal(s.dayHistory[0].peak,peak)});
test('legacy upgrade clamps the night timer and preserves completed records',()=>{const s=make(17);s.chapter=1;s.timer.remaining=45000;delete s.metrics.audits;delete s.balanceVersion;const upgraded=C.upgrade(JSON.parse(JSON.stringify(s)),stock);assert.equal(upgraded.timer.remaining,25000);assert.equal(upgraded.metrics.audits,0);assert.ok(upgraded.patients.every(p=>Boolean(p.avatar&256)===(p.gender==='女')));assert.ok(C.validate(upgraded));});
console.log('Campaign verification complete: '+tests+' suites.');
`;
fs.writeFileSync(base+'verify-campaign.cjs',t);
let a=fs.readFileSync(base+'verify-art.cjs','utf8').replace('new Set(hashes).size,25','new Set(hashes).size,33').replace("['candle','spring','bone','fog']","['spring','night','wine','worm','bone','fog']").replace('new Set(endings).size,4','new Set(endings).size,6').replace('return checkBinary(cv)});assert.equal(new Set(clockHashes)',"for(let i=0;i<cv.pixels.length;i+=4)assert.ok(cv.pixels[i+3]===0||cv.pixels[i+3]===255);assert.equal(cv.pixels[3],0);return crypto.createHash('sha256').update(cv.pixels).digest('hex')});assert.equal(new Set(clockHashes)").replace('25 unique binary icons; four unique binary endings; binary analog clock hands','33 unique binary icons; six unique binary endings; circular transparent analog clock');fs.writeFileSync(base+'verify-art.cjs',a);
