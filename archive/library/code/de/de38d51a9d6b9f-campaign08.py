from pathlib import Path
root=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.8')
p=root/'dist/people.js';p.write_text("(function(root){'use strict';root.PATIENT_NAME_POOLS=root.NPCs.POOLS;})(window);\n",encoding='utf-8')
p=root/'dist/campaign.js';s=p.read_text(encoding='utf-8')
s=s.replace(" const TOTAL=28", " const B=root.Balance||(typeof require==='function'?require('./balance.js'):null),N=root.NPCs||(typeof require==='function'?require('./npc.js'):null);\n const TOTAL=28",1)
s=s.replace('function create(seed,bases,pools,stock=[])','function create(seed,bases,pools=N.POOLS,stock=[])')
s=s.replace('return {version:VERSION,balanceVersion:5','const state={version:VERSION,balanceVersion:8',1)
s=s.replace('dayHistory:[]};\n }','dayHistory:[]};B.init(state,bases,stock);N.assign(state);state.foxChallenge={attempts:0,retryIndex:null};return state;\n }',1)
s=s.replace('s.stats[k]<=100','s.stats[k]<=(s.balanceVersion>=8?85:100)')
s=s.replace('d.peak<90','d.peak<B.FORCE').replace('morality100:s.stats.m>=100','morality100:(s.balance?.mHighBest||0)>=30')
s=s.replace('s.stats.p>=90','s.stats.p>=B.FORCE')
start=s.index(' function handoff(');end=s.index(' function settle(',start)
s=s[:start]+" function capacityStop(s){if(s.ending||s.stats.p<B.FORCE)return false;if(candle(s))return'ending';s.phase='chapterEnd';return'chapterEnd'}\n function handoff(stats){return round(clamp(.5+.25*stats.m/85+.15*stats.h/85-.25*Math.max(stats.p-40,0)/45,0,1))}\n"+s[end:]
start=s.index(' function settle(');end=s.index(' function resolve(',start)
s=s[:start]+r''' function settle(s,c,options,content,stock){
  const {action,tray={},checks=[],elapsed=0,reason=null}=options;
  if(s.phase!=='playing'||!c||c.id!==patient(s)?.id)return{blocked:true,message:'當前沒有可提交的單據。',unlocks:[]};
  if(s.records.some(r=>r.patientId===c.id))return{blocked:true,message:'這份單據已經結算。',unlocks:[]};
  if(!['dispense','refer','timeout'].includes(action)||!Number.isFinite(elapsed)||elapsed<0)return{blocked:true,message:'無效操作。',unlocks:[]};
  B.syncOrder(s,Math.min(elapsed,limit(s)));if(s.stats.p>=B.FORCE){capacityStop(s);return{blocked:true,capacity:true,ending:s.ending,message:'壓力已達交班線。未交出的藥袋由同事接手。',unlocks:[]}}
  const actual=elapsed>=limit(s)?'timeout':action;
  if(actual==='dispense'&&(Object.values(tray).some(n=>!Number.isInteger(n)||n<1||n>9)||Object.keys(tray).some(k=>!stock.some(p=>p.sku===k&&p.scope==='core'))))return{blocked:true,message:'托盤只能使用有效的封裝。',unlocks:[]};
  if(actual==='refer'&&!['allergy','monitor','signature','expired','identity','unclear'].includes(reason))return{blocked:true,message:'請選擇退回原因。',unlocks:[]};
  if(actual==='dispense'&&(!['identity','history','order'].every(k=>checks.includes(k))||new Set(checks).size!==3))return{blocked:true,message:'發藥前請完成三項核對標記。',unlocks:[]};
  const a=inspect(c,tray,actual,reason,stock),m=s.metrics,day=s.daily,level=c.adaptive?.level||0,elapsedActive=Math.min(elapsed,limit(s)),snapshot=clone(s.stats),communication=handoff(snapshot);
  let timeoutStory=null,dh=0,dm=0,dp=1.6+level*.25+(s.chapter%2?.2:0);
  if(actual==='timeout'){timeoutStory=content.timeout[hash(s.seed,c.id,'timeout')%content.timeout.length];dh=Math.max(-8,timeoutStory.happiness);dm=-1.5;dp+=2.2+timeoutStory.stress*.35;m.timeout++;day.timeout++;m.streak=0}
  else if(a.safe){dh=1.8+.6*(1-elapsedActive/limit(s));dm=actual==='refer'?3.2:2.8;if(actual==='refer')m.validRefers++;else{m.exact++;m.streak++;m.longestExact=Math.max(m.longestExact,m.streak);m.fastest=m.fastest===null?elapsedActive:Math.min(m.fastest,elapsedActive);for(const k of Object.keys(tray)){const p=stock.find(p=>p.sku===k),form=p.category==='中成藥'?'tcm':['bottle','oral-vial','liquid','oral-liquid'].includes(p.form)?'liquid':p.strengthLabel.includes('粒')?'capsule':'tablet';if(!m.forms.includes(form))m.forms.push(form)}}}
  else{dh=-1.5-.5*a.severity;dm=-(a.wrong?8.5:a.form?7:a.issue?6:a.strength?5:actual==='refer'?2.5:3.5);dp+=2.4+.6*Math.min(a.severity,3);m.unsafe++;m.streak=0}
  if(actual==='dispense'&&a.over>0){m.over++;day.over++}if(actual==='dispense'&&a.under>0&&!a.wrong&&!a.form&&!a.strength){m.under++;day.under++}
  if(actual!=='timeout'&&elapsedActive>limit(s)*.75)dp+=.7;
  if(a.safe){if(snapshot.h>=65)dp-=.2;if(snapshot.m>=65)dp-=.3;if(snapshot.p>=70)m.highPressureCorrect=(m.highPressureCorrect||0)+1;if(c.fox&&actual==='dispense'&&elapsedActive<=10000)m.foxFast=true}
  m.handled++;day.handled++;B.reward(s,{h:dh,p:dp,m:dm});m.peakPressure=Math.max(m.peakPressure,s.stats.p);day.peak=Math.max(day.peak||50,s.stats.p);
  const record={id:'R'+String(s.records.length+1).padStart(4,'0'),patientId:c.id,npcId:c.npcId,name:c.name,doctor:c.doctor,difficulty:level,chapter:s.chapter,day:s.day,dueDay:s.day+7,action:actual,tray:actual==='dispense'?clone(tray):{},reason:actual==='refer'?reason:null,checks:checks.slice(),elapsed:elapsedActive,snapshot,communication,assessment:a,orderIssue:c.issue,audited:Boolean(s.currentAudit),profile:profile(c),seriousRisk:c.seriousRisk,specialistReview:c.specialistReview,outcome:null,delta:{h:round(s.stats.h-snapshot.h),p:round(s.stats.p-snapshot.p),m:round(s.stats.m-snapshot.m)},timeoutStory:timeoutStory?.id||null};
  s.records.push(record);s.currentAudit=false;s.cursor++;s.timer={patientId:null,remaining:limit(s)};s.cabinetOpens=0;N.onSettle(s,record,stock);
  if(!candle(s))s.phase='receipt';const unlocks=achievements(s);return{record,timeoutStory,unlocks,forced:s.stats.p>=B.FORCE,ending:s.ending};
 }
'''+s[end:]
s=s.replace("s.stats.h=round(clamp(s.stats.h+1.5))","B.reward(s,{h:1.5})").replace("s.stats.h=round(clamp(s.stats.h-(o.attributed?3:1)))","B.reward(s,{h:-(o.attributed?3:1)})").replace("s.stats.h=round(clamp(s.stats.h+.2))","B.reward(s,{h:.2})")
s=s.replace('s.day=day;s.stats.p=50;s.daily=', 's.day=day;B.overnight(s);s.daily=')
start=s.index(' function enter(');end=s.index(' function afterReceipt(',start)
s=s[:start]+" function enter(s){if(s.ending||s.pendingBatch||s.chapter>=TOTAL)return false;const c=patient(s);if(!c)return false;B.prepare(s,c,s.stockCatalog||[]);B.beginOrder(s,c);s.phase='playing';s.timer.patientId=c.id;return true}\n"+s[end:]
s=s.replace("s.stats.h=round(clamp(s.stats.h+(early?3:1.5)))","B.reward(s,{h:early?2.3:1.2})")
start=s.index(' function ending(');end=s.index(' function beginFinalReport(',start)
s=s[:start]+" function ending(s){if(s.ending)return s.ending==='candle'?'bone':s.ending;if(s.finalNight?.result&&root.FinalNight)return root.FinalNight.ending(s);return B.route(s,true)}\n function hiddenEligible(s){const avg=B.averages(s);return s.chapter===TOTAL&&s.metrics.unsafe===0&&s.metrics.helped>=90&&s.metrics.reportsRead>=14&&(s.metrics.breathUses||0)>=7&&s.stats.m>=70&&avg.m>=40&&avg.h>=45&&avg.p<=67}\n\n"+s[end:]
s=s.replace('s.timerRulesVersion=2;s.balanceVersion=5;', 's.timerRulesVersion=2;')
s=s.replace("if(s.ending==='candle')s.ending='bone';return s;", "if(s.ending==='candle')s.ending='bone';B.upgrade(s,root.CASES||[],stock);N.upgrade(s);return s;")
s=s.replace('s.stats.h=round(clamp(s.stats.h-4));s.stats.p=round(clamp(s.stats.p-8));', 'B.reward(s,{h:-4,p:-8,m:.2});')
s=s.replace('s.stats.p>=80?(s.stats.m>=75?600:1200):0','s.stats.p>=70?(s.stats.m>=65?600:1200):0')
s=s.replace('const api={limit,upgrade,','const api={CAP:B.CAP,FORCE:B.FORCE,capacityStop,balance:B,limit,upgrade,')
p.write_text(s,encoding='utf-8')
# All test fixtures and release pages load the roster before the small people adapter.
for p in root.glob('verify-*.cjs'):
 text=p.read_text(encoding='utf-8').replace("'cases.js','people.js'","'cases.js','npc.js','people.js'").replace("'cases.js', 'people.js'","'cases.js', 'npc.js', 'people.js'")
 p.write_text(text,encoding='utf-8')
p=root/'dist/index.html';s=p.read_text(encoding='utf-8').replace('<script src="people.js">','<script src="npc.js"></script><script src="people.js">').replace('<script src="campaign.js">','<script src="balance.js"></script><script src="campaign.js">');p.write_text(s,encoding='utf-8')
print('0.8 triad,adaptive cases,unique roster,signatures and single fox retry integrated into campaign.')
