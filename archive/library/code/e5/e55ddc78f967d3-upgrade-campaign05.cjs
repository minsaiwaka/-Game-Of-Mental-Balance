const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../outputs/night-window'),file=path.join(root,'dist/campaign.js');let s=fs.readFileSync(file,'utf8');
function replaceFunction(name,body){const a=s.indexOf(' function '+name+'(');if(a<0)throw Error(name);let b=s.indexOf('\n function ',a+5);if(b<0)b=s.indexOf('\n const api=',a);s=s.slice(0,a)+body.trimEnd()+'\n'+s.slice(b)}
s=s.replace('LIMIT=45000','LIMIT=30000');
s=s.replace("patients[i].avatar=bag.splice(next,1)[0]","patients[i].avatar=bag.splice(next,1)[0]|(patients[i].gender==='女'?256:0)");
s=s.replace('  assignAppearances(patients,seed);',`  assignAppearances(patients,seed);
  configureFox(patients,stock);
`);
s=s.replace('version:VERSION,appearanceVersion:1','version:VERSION,balanceVersion:5,appearanceVersion:2');
s=s.replace('peakPressure:50}','peakPressure:50,breathUses:0,audits:0,highPressureCorrect:0,foxFast:false}');
s=s.replace('timer:{patientId:null,remaining:LIMIT}','timer:{patientId:null,remaining:30000}');
s=s.replace("const elapsedActive=Math.min(elapsed,LIMIT)","const elapsedActive=Math.min(elapsed,limit(s))");
s=s.replace("const actual=elapsed>=LIMIT?'timeout':action","const actual=elapsed>=limit(s)?'timeout':action");
s=s.replace("let timeoutStory=null,dh=0,dm=0,dp=2.8+(s.chapter%2?.4:0)","let timeoutStory=null,dh=0,dm=0,dp=3.8+(s.chapter%2?.4:0)+(s.stats.h<25?1.5:0)");
s=s.replace('elapsedActive/LIMIT','elapsedActive/limit(s)').replace('elapsedActive>LIMIT*.75','elapsedActive>limit(s)*.75');
s=s.replace('  m.handled++;day.handled++;',`  if(a.safe){if(snapshot.h>=70)dp-=.5;if(snapshot.m>=75)dp-=.9;if(snapshot.p>=80)m.highPressureCorrect=(m.highPressureCorrect||0)+1;if(c.fox&&actual==='dispense'&&elapsedActive<=10000)m.foxFast=true;}
  if(!a.safe&&snapshot.m<20&&actual!=='timeout')dp+=.8;
  m.handled++;day.handled++;`);
s=s.replace('s.timer={patientId:null,remaining:LIMIT}','s.timer={patientId:null,remaining:limit(s)}');
s=s.replace('s.timer={patientId:patient(s)?.id,remaining:LIMIT}','s.timer={patientId:patient(s)?.id,remaining:limit(s)}');
s=s.replace("s.ending='candle'","s.ending='bone'");
s=s.replace("profile:profile(c)","audited:Boolean(s.currentAudit),profile:profile(c)");
s=s.replace("s.records.push(record);s.cursor++","s.records.push(record);s.currentAudit=false;s.cursor++");
s=s.replace('handled:s.cursor,forced,early,skipped:false','handled:s.cursor,forced,early,skipped:false,stats:clone(s.stats)');
s=s.replace("s.daily={day,handled:0,over:0,under:0,timeout:0,forced:false}","s.daily={day,handled:0,over:0,under:0,timeout:0,forced:false,breathed:false}");
s=s.replace("probabilityModel:'fictional_balance_v0.3'","probabilityModel:'fictional_balance_v0.5'");
replaceFunction('ending',` function ending(s){
  if(s.ending)return s.ending==='candle'?'bone':s.ending;
  const m=s.metrics,full=s.chapters.length===TOTAL&&s.chapters.every(c=>!c.skipped),safe=(m.exact+m.validRefers)/Math.max(m.handled,1),coverage=m.handled/(TOTAL*PER),badRate=m.unsafe/Math.max(m.handled,1),burden=s.dayHistory.reduce((a,d)=>a+d.peak,0)/Math.max(s.dayHistory.length,1);
  if(!full)return'bone';
  if(hiddenEligible(s)&&s.resigned)return'fog';
  if(coverage>=.85&&m.helped>=100&&safe>=.95&&s.stats.m>=80&&s.stats.h>=55&&m.forcedDays<=2&&burden<=80&&m.seriousAttributed===0)return'spring';
  if(coverage>=.65&&m.helped>=60&&safe>=.85&&s.stats.m>=60&&s.stats.h>=25&&burden<=88&&m.seriousAttributed<=1)return'night';
  if(s.stats.h>=60&&(s.stats.m<55||badRate>=.18))return'wine';
  if(s.stats.m>=55&&(s.stats.h<25||coverage<.65||m.reportsSkipped>=10))return'worm';
  return'bone';
 }
 function hiddenEligible(s){return s.chapter===TOTAL&&s.metrics.unsafe===0&&s.metrics.helped>=90&&s.metrics.reportsRead>=14&&(s.metrics.breathUses||0)>=7&&s.stats.m>=85}
`);
// Extend existing achievement predicates without changing the21 retained non-ending conditions.
s=s.replace("endBone:s.ending==='bone',endFog:s.ending==='fog'","endBone:s.ending==='bone',endFog:s.ending==='fog',endNight:s.ending==='night',endWine:s.ending==='wine',endWorm:s.ending==='worm',fox:m.foxFast===true,fullRest:all&&m.forcedDays===0,composure:(m.highPressureCorrect||0)>=5,breath7:(m.breathUses||0)>=7,audit30:(m.audits||0)>=30");
replaceFunction('shiftClock',` function shiftClock(s,remaining=s.timer?.remaining??limit(s)){
  const chapter=Math.min(s.chapter,TOTAL-1),safeTime=n=>Number.isFinite(n)?clamp(n,0,limit(s)):0;
  const records=s.records.filter(r=>r.chapter===chapter),active=s.phase==='playing'&&s.timer?.patientId===patient(s)?.id;
  const slot=clamp(active?s.cursor:Math.max(0,records.length-1),0,PER-1),elapsed=active?limit(s)-safeTime(remaining):Math.max(0,Math.min(60000,records.at(-1)?.elapsed||0));
  const offset=slot*90+(slot?(hash(s.seed,chapter,slot,'wall-clock')%15)-7:0);
  const preciseMinutes=Math.min(chapter%2?29*60:17*60-1,(chapter%2?21:9)*60+offset+elapsed*SHIFT_CLOCK_RATE/60000),minutes=Math.floor(preciseMinutes),wrapped=minutes%(24*60);
  return {text:String(Math.floor(wrapped/60)).padStart(2,'0')+':'+String(wrapped%60).padStart(2,'0'),minutes,preciseMinutes,rolledOver:minutes>=24*60,elapsed,slot};
 }
 function limit(s){return Math.min(s.chapter,TOTAL-1)%2?25000:30000}
 function configureFox(patients,stock){
  if(!patients[37]||patients[37].fox)return;
  const medicines=['sertraline','aripiprazole','buspirone','hydroxyzine','zolpidem','tcm-wuling@tcm-wuling'];
  if(!medicines.every(sku=>stock.some(p=>p.sku===sku)))return;
  Object.assign(patients[37],{template:'FOX007',fox:true,name:'王文傑',gender:'男',age:34,region:'中國',avatar:patients[37].avatar&255,rxName:undefined,issue:null,allergy:'未報告藥物過敏',seriousRisk:false,specialistReview:true,diagnosis:'強迫症；廣泛性焦慮障礙；創傷後壓力症；失眠障礙',certificates:['強迫症診斷證明','廣泛性焦慮障礙診斷證明','創傷後壓力症診斷證明','失眠障礙診斷證明'],chiefComplaint:'來院辦理分療程藥品交接，持四份既往診斷證明。',presentIllness:'個案管理員陪同到院，已完成聯合會診。六項分屬不同療程與備用藥袋，須各自封裝；不代表同時服用或推薦聯用。',extra:'四份證明及分時交接附件齊全；專科醫師已複核。',story:'他把六個空紙袋攤開，按順序壓住袋口。',quote:'袋子上都寫了名字。',reply:'逐袋核對後交接。',thanks:'他又數了一遍，把袋子收進外套。',note:'分療程交接清單；各項分袋，不得自行合併服用。',rx:medicines.map(sku=>({inn:stock.find(p=>p.sku===sku).inn||sku.split('@')[0],key:sku,qty:1}))});
 }
 function upgrade(s,stock=[]){
  s.balanceVersion=5;for(const[k,v]of Object.entries({breathUses:0,audits:0,highPressureCorrect:0,foxFast:false}))if(s.metrics[k]===undefined)s.metrics[k]=v;
  s.timer=s.timer||{patientId:null,remaining:limit(s)};s.timer.remaining=clamp(s.timer.remaining,0,limit(s));
  for(const p of s.patients)p.avatar=(p.avatar&255)|(p.gender==='女'?256:0);s.appearanceVersion=2;
  if(s.chapter*PER+s.cursor<=37)configureFox(s.patients,stock);
  if(s.ending==='candle')s.ending='bone';return s;
 }
 function breathe(s){
  if(!['intro','transition'].includes(s.phase)||s.daily.breathed||s.stats.h<8||s.ending)return false;
  s.stats.h=round(clamp(s.stats.h-4));s.stats.p=round(clamp(s.stats.p-8));s.daily.breathed=true;s.metrics.breathUses=(s.metrics.breathUses||0)+1;return true;
 }
 function audit(s){if(s.phase!=='playing'||s.currentAudit||s.ending)return false;s.currentAudit=true;s.metrics.audits=(s.metrics.audits||0)+1;return true}
 function reviewDelay(s){return s.stats.p>=80?(s.stats.m>=75?600:1200):0}
`);
s=s.replace('const api={TOTAL,PER,LIMIT,','const api={limit,upgrade,configureFox,breathe,audit,reviewDelay,hiddenEligible,TOTAL,PER,LIMIT,');
fs.writeFileSync(file,s);console.log('Campaign0.5: day30/night25, six endings, resource actions and day7 special case.');
