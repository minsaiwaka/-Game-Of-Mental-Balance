/* All weights are authored game-balance parameters, NOT clinical probabilities.
 * Quantities are sealed game packages, never swallowed doses. */
(function(root){
 'use strict';
 const B=root.Balance||(typeof require==='function'?require('./balance.js'):null),N=root.NPCs||(typeof require==='function'?require('./npc.js'):null);
 const Story=root.Narrative||(typeof require==='function'?require('./narrative.js'):null);
 const Thread=root.CaseThread||(typeof require==='function'?require('./case-thread.js'):null);
 const TOTAL=28,PER=6,LIMIT=45000,VERSION=2,SHIFT_CLOCK_RATE=6;
 const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
 const round=x=>Math.round(x*100)/100;
 function hash(...values){let h=2166136261;for(const c of values.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
 const roll=(...v)=>hash(...v)/4294967296;
 const clone=v=>JSON.parse(JSON.stringify(v));
 function shuffle(items,seed){const a=items.slice();let t=seed>>>0;for(let i=a.length-1;i>0;i--){t=(Math.imul(t,1664525)+1013904223)>>>0;const j=Math.floor(t/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const dayOf=chapter=>chapter+1;
 const phaseOf=chapter=>chapter%2?'夜':'日';
 const label=chapter=>'第'+(Math.floor(chapter/2)+1)+(chapter%2?'夜':'日');
 function assignStrengths(c,stock,seed){for(const r of c.rx){if(r.key||r.unclear)continue;const base=stock.find(p=>p.sku===r.inn);if(!base?.strengthFamily)continue;const variants=stock.filter(p=>p.strengthFamily===base.strengthFamily);if(variants.length>1)r.key=variants[hash(seed,c.id,r.inn,'strength')%variants.length].sku}return c}
 function assignAppearances(patients,seed,keepThrough=-1){
  const used=new Set(patients.slice(0,keepThrough+1).map(p=>p.avatar&255)),bag=shuffle(Array.from({length:256},(_,i)=>i).filter(i=>!used.has(i)),hash(seed,'appearance-bag'));
  for(let i=keepThrough+1;i<patients.length;i++){const recent=patients.slice(Math.max(0,i-6),i).map(p=>p.avatar&31),previousHair=i?(patients[i-1].avatar&7):-1;let next=bag.findIndex(v=>!recent.includes(v&31)&&(v&7)!==previousHair);if(next<0)next=bag.findIndex(v=>(v&31)!==(patients[i-1]?.avatar&31));if(next<0)next=0;patients[i].avatar=bag.splice(next,1)[0]|(patients[i].gender==='女'?256:0)}
 }
 function create(seed,bases,pools=N.POOLS,stock=[]){
  const regions=Object.values(pools),patients=[];
  for(let i=0;i<TOTAL*PER;i++){
   let base=clone(bases[i%bases.length]);
   if(i%PER===PER-1&&patients.slice(i-PER+1).every(p=>p.gender===base.gender)){const alternate=bases.find(p=>p.gender!==base.gender);if(alternate)base=clone(alternate)}
   const p=regions[hash(seed,i,'region')%regions.length];
   const names=p.names.filter((_,n)=>n%2===(base.gender==='女'?1:0));
   base.template=base.id;base.id='P'+String(i+1).padStart(4,'0');base.name=names[hash(seed,i,'name')%names.length];base.region=p.region;base.avatar=hash(seed,i,'avatar');
   base.seriousRisk=i%41===23;base.specialistReview=base.seriousRisk;
   if(base.seriousRisk)base.extra+="；個案危機團隊隨訪已安排";
   if(base.issue==='identity'){base.rxName=p.names[(hash(seed,i,'wrong-name')+1)%p.names.length];if(base.rxName===base.name)base.rxName=p.names[(p.names.indexOf(base.name)+1)%p.names.length];base.extra='檔案姓名：'+base.name+'；單據姓名：'+base.rxName;base.note='單據姓名：'+base.rxName+'。請核對身份。'}else delete base.rxName;
   assignStrengths(base,stock,seed);patients.push(base);
  }
  assignAppearances(patients,seed);
  configureFox(patients,stock);

  const state={shiftDesignVersion:1,version:VERSION,balanceVersion:B.VERSION,timerRulesVersion:2,appearanceVersion:2,seed:seed>>>0,chapter:0,cursor:0,day:1,phase:'intro',stats:{h:50,p:50,m:10},patients,records:[],chapters:[],batches:[],pendingBatch:null,ending:null,unlocked:{},timer:{patientId:null,remaining:45000},cabinetOpens:0,metrics:{handled:0,exact:0,validRefers:0,unsafe:0,over:0,under:0,timeout:0,streak:0,longestExact:0,fastest:null,helped:0,goodTotal:0,badTotal:0,badAttributed:0,seriousAttributed:0,reportsRead:0,reportsSkipped:0,earlyChapters:0,forcedDays:0,forms:[],peakPressure:50,breathUses:0,audits:0,highPressureCorrect:0,foxFast:false},daily:{day:1,handled:0,over:0,under:0,timeout:0,forced:false},dayHistory:[]};B.init(state,bases,stock);N.assign(state);state.foxChallenge={attempts:0,retryIndex:null};Story?.init(state);Thread?.init(state,{stock});return state;
 }
 function validate(s){return Boolean(s&&s.version===VERSION&&Number.isInteger(s.seed)&&Number.isInteger(s.chapter)&&s.chapter>=0&&s.chapter<=TOTAL&&Number.isInteger(s.cursor)&&s.cursor>=0&&s.cursor<=PER&&Array.isArray(s.patients)&&s.patients.length===TOTAL*PER&&Array.isArray(s.records)&&Array.isArray(s.chapters)&&Array.isArray(s.batches)&&s.metrics&&s.daily&&s.unlocked&&s.stats&&['h','p','m'].every(k=>Number.isFinite(s.stats[k])&&s.stats[k]>=0&&s.stats[k]<=(s.balanceVersion>=8?85:100))&&s.records.every(r=>r&&typeof r.patientId==='string'&&Number.isInteger(r.dueDay)&&r.snapshot&&r.assessment))}
 function patient(s){return s.patients[s.chapter*PER+s.cursor]||null}
 function profile(c){const inns=c.rx.map(r=>r.inn);return inns.includes('lithium')?'lithium':inns.includes('clozapine')?'clozapine':inns.some(x=>['lorazepam','zolpidem','eszopiclone','diazepam','clonazepam','alprazolam','oxazepam','temazepam'].includes(x))?'sedative':inns.some(x=>x&&x.startsWith('tcm-'))?'tcm':'general'}
 function inspect(c,tray,action,reason,stock=[]){
  if(action==='timeout')return {kind:'timeout',safe:false,severity:0.8,over:0,under:0,wrong:0,form:0,issue:0};
  if(action==='refer'){const safe=Boolean(c.issue&&reason===c.issue);return{kind:safe?'refer':'unnecessaryRefer',safe,severity:safe?0:0.6,over:0,under:0,wrong:0,form:0,issue:0}}
  const expected=Object.fromEntries(c.rx.map(r=>[r.key||r.inn,r.qty]));let total=0,over=0,under=0,wrong=0,form=0,strength=0,doseDistance=0;const strengthDetails=[];
  for(const [k,n]of Object.entries(expected)){total+=n;over+=Math.max(0,(tray[k]||0)-n);under+=Math.max(0,n-(tray[k]||0))}
  for(const [k,n]of Object.entries(tray))if(!(k in expected)&&n>0){const base=k.split('@')[0],same=c.rx.filter(r=>r.inn===base),given=stock.find(p=>p.sku===k);if(same.length){const wanted=same.map(r=>stock.find(p=>p.sku===(r.key||r.inn))).filter(Boolean),matched=wanted.find(p=>p.strengthFamily&&p.strengthFamily===given?.strengthFamily);if(matched&&given.strengthValue!==matched.strengthValue){const ratio=given.strengthValue/matched.strengthValue;strength++;doseDistance+=Math.abs(Math.log2(ratio));strengthDetails.push({expectedSKU:matched.sku,actualSKU:k,expected:matched.strengthLabel,actual:given.strengthLabel,ratio})}else form++}else wrong++}
  over/=Math.max(total,1);under/=Math.max(total,1);
  // Wrong ingredient/form is not charged again as the missing expected package.
  const continuity=wrong||form||strength?0:under;
  const issue=({allergy:2.8,monitor:2.2,signature:1.2,expired:.9,identity:3,unclear:1.6})[c.issue]||0;
  const extraWeight=profile(c)==='lithium'?.55:profile(c)==='sedative'?.5:.35;
  const severity=clamp(2.4*wrong+1.6*form+.9*Math.min(doseDistance,3)+.6*continuity+extraWeight*over+issue,0,5);
  const safe=!wrong&&!form&&!strength&&!over&&!under&&!issue;
  return {kind:safe?'exact':wrong?'wrong':form?'form':issue?'unresolved':strength?'strength':over&&under?'mixed':over?'over':'under',safe,severity:round(severity),over:round(over),under:round(under),wrong,form,strength,doseDistance:round(doseDistance),strengthDetails,issue};
 }
 function achievements(s){
  const m=s.metrics,all=s.chapters.length===TOTAL&&s.chapters.every(c=>!c.skipped),completed=i=>s.chapters.some(c=>c.index===i&&!c.skipped);
  const pairWithoutTimeout=s.dayHistory.some(d=>d.day%2===1&&d.handled>0&&d.timeout===0&&!d.forced&&s.dayHistory.some(n=>n.day===d.day+1&&n.handled>0&&n.timeout===0&&!n.forced));
  const predicates={help100:m.helped>=100,rest:s.dayHistory.some(d=>!d.forced&&d.peak<B.FORCE&&d.handled>0),timeout:m.timeout>0,morality100:(s.balance?.mHighBest||0)>=30,over5:s.daily.over>=5||s.dayHistory.some(d=>d.over>=5),firstGood:m.helped>=1,firstBad:m.badAttributed>=1,sonic:m.fastest!==null&&m.fastest<=20000,under5:s.daily.under>=5||s.dayHistory.some(d=>d.under>=5),firstDay:completed(0),firstNight:completed(1),week1:s.chapters.filter(c=>c.index<14&&!c.skipped).length===14,week2:all,exact10:m.longestExact>=10,exact50:m.exact>=50,refer10:m.validRefers>=10,zeroTimeoutDay:pairWithoutTimeout,good10:m.helped>=10,good50:m.helped>=50,return7:m.reportsRead>=7,allForms:['tablet','capsule','liquid','tcm'].every(f=>m.forms.includes(f)),endSpring:s.ending==='spring',endBone:s.ending==='bone',endFog:s.ending==='fog',endNight:s.ending==='night',endWine:s.ending==='wine',endWorm:s.ending==='worm',fox:m.foxFast===true,fullRest:all&&m.forcedDays===0,composure:(m.highPressureCorrect||0)>=5,breath7:(m.breathUses||0)>=7,audit30:(m.audits||0)>=30};
  if(root.ExpandedAchievements)Object.assign(predicates,root.ExpandedAchievements.predicates(s));
  const fresh=[];for(const[id,yes]of Object.entries(predicates))if(yes&&!s.unlocked[id]){s.unlocked[id]={day:s.day,chapter:s.chapter,order:s.records.length};fresh.push(id)}return fresh;
 }
 function candle(s){if(s.stats.p>=B.FORCE&&(s.stats.h<10||s.stats.m<10)){if(!s.daily.forced){s.daily.forced=true;s.metrics.forcedDays++}s.ending='bone';s.phase='ending';return true}return false}
 function capacityStop(s){if(s.ending||(!s.daily.capacityReached&&s.stats.p<B.FORCE))return false;s.daily.capacityReached=true;B.closeOrder?.(s,'capacity');if(candle(s))return'ending';s.phase='chapterEnd';return'chapterEnd'}
 function handoff(stats){return round(clamp(.5+.25*stats.m/85+.15*stats.h/85-.25*Math.max(stats.p-40,0)/45,0,1))}
 function settle(s,c,options,content,stock){
  let {action,tray={},checks=[],elapsed=0,reason=null}=options;
  if(s.phase!=='playing'||!c||c.id!==patient(s)?.id)return{blocked:true,message:'當前沒有可提交的單據。',unlocks:[]};
  if(s.records.some(r=>r.patientId===c.id))return{blocked:true,message:'這份單據已經結算。',unlocks:[]};
  if(!['dispense','refer','timeout'].includes(action)||!Number.isFinite(elapsed)||elapsed<0)return{blocked:true,message:'無效操作。',unlocks:[]};
  elapsed=Math.max(elapsed,s.balance?.orderId===c.id?s.balance.orderMs:0);B.syncOrder(s,Math.min(elapsed,limit(s)));if(s.stats.p>=B.FORCE){capacityStop(s);return{blocked:true,capacity:true,ending:s.ending,message:'壓力已達交班線。未交出的藥袋由同事接手。',unlocks:[]}}
  const actual=elapsed>=limit(s)?'timeout':action,delivery=root.ShiftWork?.deliveryOrder(s,c);
  if(actual==='dispense'&&(Object.values(tray).some(n=>!Number.isInteger(n)||n<1||n>9)||Object.keys(tray).some(k=>!stock.some(p=>p.sku===k&&p.scope==='core'))))return{blocked:true,message:'托盤只能使用有效的封裝。',unlocks:[]};
  if(actual==='refer'&&!['allergy','monitor','signature','expired','identity','unclear'].includes(reason))return{blocked:true,message:'請選擇退回原因。',unlocks:[]};
  if(actual==='dispense'&&(!['identity','history','order'].every(k=>checks.includes(k))||new Set(checks).size!==3))return{blocked:true,message:'發藥前請完成三項核對標記。',unlocks:[]};
  B.closeOrder?.(s,'work');const a=inspect(c,tray,actual,reason,stock),m=s.metrics,day=s.daily,level=c.adaptive?.level||0,elapsedActive=Math.min(elapsed,limit(s)),snapshot=clone(s.stats),communication=handoff(snapshot);
  let timeoutStory=null,dh=0,dm=0,dp=1.6+level*.25+(s.chapter%2?.2:0);
  if(actual==='timeout'){timeoutStory=content.timeout[hash(s.seed,c.id,'timeout')%content.timeout.length];dh=Math.max(-8,timeoutStory.happiness);dm=-1.5;dp+=2.2+timeoutStory.stress*.35;m.timeout++;day.timeout++;m.streak=0}
  else if(a.safe){dh=1.8+.6*(1-elapsedActive/limit(s));dm=actual==='refer'?3.2:2.8;if(actual==='refer')m.validRefers++;else{m.exact++;m.streak++;m.longestExact=Math.max(m.longestExact,m.streak);m.fastest=m.fastest===null?elapsedActive:Math.min(m.fastest,elapsedActive);for(const k of Object.keys(tray)){const p=stock.find(p=>p.sku===k),form=p.category==='中成藥'?'tcm':['bottle','oral-vial','liquid','oral-liquid'].includes(p.form)?'liquid':p.strengthLabel.includes('粒')?'capsule':'tablet';if(!m.forms.includes(form))m.forms.push(form)}}}
  else{dh=-1.5-.5*a.severity;dm=-(a.wrong?8.5:a.form?7:a.issue?6:a.strength?5:actual==='refer'?2.5:3.5);dp+=2.4+.6*Math.min(a.severity,3);m.unsafe++;m.streak=0}
  if(actual==='dispense'&&a.over>0){m.over++;day.over++}if(actual==='dispense'&&a.under>0&&!a.wrong&&!a.form&&!a.strength){m.under++;day.under++}
  if(actual!=='timeout'&&elapsedActive>limit(s)*.75)dp+=.7;
  if(a.safe){if(snapshot.h>=65)dp-=.2;if(snapshot.m>=65)dp-=.3;if(snapshot.p>=70)m.highPressureCorrect=(m.highPressureCorrect||0)+1;if(c.fox&&actual==='dispense'&&elapsedActive<=10000)m.foxFast=true}
  m.handled++;day.handled++;B.reward(s,{h:dh,p:dp,m:dm},'order:'+c.id+':'+actual+':'+a.kind);m.peakPressure=Math.max(m.peakPressure,s.stats.p);day.peak=Math.max(day.peak||50,s.stats.p);
  const record={id:'R'+String(s.records.length+1).padStart(4,'0'),patientId:c.id,npcId:c.npcId,name:c.name,doctor:c.doctor,occupation:c.occupation||null,maritalStatus:c.maritalStatus||null,inquiry:c.inquiry?clone(c.inquiry):null,difficulty:level,chapter:s.chapter,day:s.day,dueDay:s.day+7,action:actual,tray:actual==='dispense'?clone(tray):{},reason:actual==='refer'?reason:null,checks:checks.slice(),elapsed:elapsedActive,snapshot,communication,assessment:a,orderIssue:c.issue,audited:Boolean(s.currentAudit),profile:profile(c),seriousRisk:c.seriousRisk,specialistReview:c.specialistReview,outcome:null,delta:{h:round(s.stats.h-snapshot.h),p:round(s.stats.p-snapshot.p),m:round(s.stats.m-snapshot.m)},timeoutStory:timeoutStory?.id||null};
  s.records.push(record);root.ShiftWork?.prepareDelivery(s,record,delivery);s.currentAudit=false;s.cursor++;s.timer={patientId:null,remaining:limit(s)};s.cabinetOpens=0;N.onSettle(s,record,stock);Thread?.onSettle(s,c,record);
  if(s.stats.p>=B.FORCE)s.daily.capacityReached=true;if(!candle(s))s.phase='receipt';const unlocks=achievements(s);return{record,timeoutStory,unlocks,forced:s.stats.p>=B.FORCE,ending:s.ending};
 }
 function followupRoll(seed,id,tag){let x=hash(seed,id,tag,'v15');x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);return((x^(x>>>16))>>>0)/4294967296}
 function resolve(s,r,content){
  if(r.outcome)return clone(r.outcome);
  const a=r.assessment,correction=a.severity>0&&r.action!=='timeout'&&followupRoll(s.seed,r.patientId,'correction')<.45+.15*r.communication;
  const effective=a.severity*(correction?.25:1);
  // The following are declared fictional weights, not empirical risk estimates.
  const bad=clamp(.02+.15*(1-Math.exp(-effective))+(a.severity>=2&&!correction?.08:0),.01,.65);
  const snap=r.snapshot||s.stats,support=clamp(.4*(snap.h||0)/85+.35*(snap.m||0)/85+.25*(1-(snap.p||0)/85),0,1);
  const good=clamp(Math.min(.98-bad,.44+.10*support-.12*effective),.05,.53);
  const u=followupRoll(s.seed,r.patientId,'outcome'),kind=u<bad?'bad':u<bad+good?'good':'stable';
  const attributed=kind==='bad'&&a.severity>=.5&&!correction&&r.action!=='timeout';
  const fatal=kind==='bad'&&a.severity>=3&&!correction&&r.seriousRisk&&r.specialistReview&&!s.records.some(x=>x.outcome?.fatal)&&followupRoll(s.seed,r.patientId,'rare-review')<.01;
  let choices=kind==='bad'?content.negative.filter(n=>fatal?n.requiresFlags?.length:!n.requiresFlags?.length):content.positive;
  if(kind==='good')choices=choices.filter(n=>(!n.tags?.includes('referral')||a.kind==='refer')&&(a.safe||correction||!n.tags?.some(t=>['adherence','supply','trust','verification'].includes(t))));
  if(kind==='bad'&&!fatal){
   choices=choices.filter(n=>!n.tags?.includes('seriousRisk')||r.seriousRisk);
   let compatible;
   if(a.safe)compatible=choices.filter(n=>n.tags?.includes('naturalCourse'));
   else if(['timeout','unnecessaryRefer'].includes(a.kind))compatible=choices.filter(n=>n.tags?.includes('handoverDelay'));
   else if(a.kind==='over')compatible=choices.filter(n=>n.tags?.includes('over'));
   else if(a.kind==='under')compatible=choices.filter(n=>n.tags?.includes('under')&&!n.tags?.includes('over'));
   else if(['form','strength'].includes(a.kind))compatible=choices.filter(n=>n.tags?.includes('verification')||n.tags?.includes('confusion'));
   else compatible=choices.filter(n=>!n.tags?.includes('naturalCourse')&&!n.tags?.includes('handoverDelay'));
   if(compatible?.length)choices=compatible;
  }
  if(!choices.length)choices=kind==='bad'?content.negative.filter(n=>!n.requiresFlags?.length):content.positive;
  const story=choices[hash(s.seed,r.patientId,'story')%choices.length];
  return {kind,attributed,serious:attributed&&a.severity>=2,correction,fatal,storyId:story.id,day:r.dueDay,probabilityModel:'fictional_balance_v0.15',weights:{good,bad,stable:1-good-bad},effective:round(effective),earlyReview:true};
 }
 function collect(s,day,content){
  const matured=s.records.filter(r=>!r.outcome&&r.dueDay<=day);if(!matured.length)return null;
  for(const r of matured){r.outcome=resolve(s,r,content);const o=r.outcome;if(o.kind==='good'){s.metrics.goodTotal++;if(r.assessment.safe)s.metrics.helped++;B.reward(s,{h:1.5},'followup:'+r.id+':good')}else if(o.kind==='bad'){s.metrics.badTotal++;if(o.attributed)s.metrics.badAttributed++;if(o.serious)s.metrics.seriousAttributed++;B.reward(s,{h:-(o.attributed?3:1)},'followup:'+r.id+':bad')}else B.reward(s,{h:.2},'followup:'+r.id+':stable')}
  const batch={id:'B'+day,day,records:matured.map(r=>r.id),ack:null};s.batches.push(batch);s.pendingBatch=batch.id;return batch;
 }
 function acknowledge(s,detailed){const batch=s.batches.find(b=>b.id===s.pendingBatch);if(!batch||batch.ack!==null)return[];Thread?.onAcknowledge(s,batch,detailed);batch.ack=detailed?'read':'summary';if(detailed)s.metrics.reportsRead++;else s.metrics.reportsSkipped++;s.pendingBatch=null;return achievements(s)}
 function startChapter(s,content){
  if(s.ending)return[];if(s.chapter>=TOTAL)return beginFinalReport(s,content);
  const day=dayOf(s.chapter);if(day!==s.day){s.day=day;B.overnight(s);s.daily={day,handled:0,over:0,under:0,timeout:0,forced:false,breathed:false}}
  root.HospitalRound?.applyCarry(s);collect(s,day,content);s.phase='intro';return achievements(s);
 }
 function canLeaveReceipt(s){const r=s.records.at(-1);return Thread?.canAdvance(s,r)!==false&&!root.ShiftWork?.needsDelivery(s,r)}
 function enter(s){if(s.ending||s.pendingBatch||s.chapter>=TOTAL||root.ShiftWork?.pending(s)||root.HospitalRound?.current(s)||root.HospitalRound?.needsArrival(s))return false;if(s.phase==='receipt'&&!canLeaveReceipt(s))return false;if(s.daily.capacityReached||s.stats.p>=B.FORCE){capacityStop(s);return false}const c=patient(s);if(!c)return false;B.prepare(s,c,s.stockCatalog||[]);Story?.decorate(s,c);Thread?.prepare(s,c,root.PACKAGES||s.stockCatalog||[]);B.beginOrder(s,c);s.phase='playing';s.timer.patientId=c.id;return true}
 function afterReceipt(s){if(s.ending)return'ending';if(s.phase==='receipt'&&!canLeaveReceipt(s))return'receipt';if(s.daily.capacityReached&&candle(s))return'ending';if(s.daily.capacityReached||s.stats.p>=B.FORCE||s.cursor>=PER){s.phase='chapterEnd';return'chapterEnd'}s.phase='playing';s.timer={patientId:patient(s)?.id,remaining:limit(s)};return'playing'}
 function finishChapter(s,forced=false){
  if(s.ending||root.ShiftWork?.pending(s)||root.HospitalRound?.current(s)||s.chapters.some(c=>c.index===s.chapter)||s.phase==='receipt'&&!canLeaveReceipt(s))return[];
  forced=forced||Boolean(s.daily.capacityReached)||s.stats.p>=B.FORCE;const early=s.cursor<PER&&!forced;
  s.chapters.push({index:s.chapter,day:s.day,shift:phaseOf(s.chapter),handled:s.cursor,forced,early,skipped:false,stats:clone(s.stats)});
  if(early&&s.cursor>0)s.metrics.earlyChapters++;if(!forced&&s.cursor>0)B.reward(s,{h:early?2.3:1.2},'shift:'+s.chapter+':recovery');
  if(forced){s.daily.forced=true;s.metrics.forcedDays++;}
  s.dayHistory.push({...clone(s.daily),peak:Math.max(s.daily.peak||50,s.stats.p)});s.chapter++;
  s.cursor=0;s.phase=s.chapter>=TOTAL?'finalReport':'intro';s.timer={patientId:null,remaining:limit(s)};return achievements(s);
 }
 function ending(s){if(s.ending)return s.ending==='candle'?'bone':s.ending;if(s.finalNight?.result&&root.FinalNight)return root.FinalNight.ending(s);return B.route(s,true)}
 function hiddenEligible(s){const avg=B.averages(s);return s.chapter===TOTAL&&s.records.length>=Math.ceil(162*.85)&&s.records.every(r=>r.assessment.safe)&&s.metrics.unsafe===0&&s.metrics.timeout===0&&s.metrics.helped>=60&&s.metrics.reportsRead>=14&&(s.metrics.breathUses||0)>=7&&s.stats.m>=70&&avg.m>=40&&avg.h>=45&&avg.p<=67}

 function beginFinalReport(s,content){if(s.chapter!==TOTAL)throw Error('主線未完成');if(s.batches.some(b=>b.final))return achievements(s);s.phase='finalReport';const horizon=Math.max(TOTAL,...s.records.map(r=>r.dueDay));let batch=collect(s,horizon,content);if(!batch){batch={id:'FINAL',day:TOTAL,records:[],ack:null};s.batches.push(batch);s.pendingBatch=batch.id}batch.final=true;batch.label='主線結束後的全部回訪彙整';return achievements(s)}
 function finishCampaign(s){if(s.pendingBatch)return[];if(s.chapter!==TOTAL||s.records.some(r=>!r.outcome))throw Error('主線或回訪尚未完成');s.ending=ending(s);s.phase='ending';return achievements(s)}
 function shiftClock(s,remaining=s.timer?.remaining??limit(s)){
  const chapter=Math.min(s.chapter,TOTAL-1),safeTime=n=>Number.isFinite(n)?clamp(n,0,limit(s)):0;
  const records=s.records.filter(r=>r.chapter===chapter),active=s.phase==='playing'&&s.timer?.patientId===patient(s)?.id;
  const slot=clamp(active?s.cursor:Math.max(0,records.length-1),0,PER-1),elapsed=active?limit(s)-safeTime(remaining):Math.max(0,Math.min(60000,records.at(-1)?.elapsed||0));
  const offset=slot*90+(slot?(hash(s.seed,chapter,slot,'wall-clock')%15)-7:0);
  const preciseMinutes=Math.min(chapter%2?29*60:17*60-1,(chapter%2?21:9)*60+offset+elapsed*SHIFT_CLOCK_RATE/60000),minutes=Math.floor(preciseMinutes),wrapped=minutes%(24*60);
  return {text:String(Math.floor(wrapped/60)).padStart(2,'0')+':'+String(wrapped%60).padStart(2,'0'),minutes,preciseMinutes,rolledOver:minutes>=24*60,elapsed,slot};
 }
 function limit(s){return Math.min(s.chapter,TOTAL-1)%2?30000:45000}
 function configureFox(patients,stock){
  if(!patients[37]||patients[37].fox)return;
  const medicines=['sertraline','aripiprazole','buspirone','hydroxyzine','zolpidem','tcm-wuling@tcm-wuling'];
  if(!medicines.every(sku=>stock.some(p=>p.sku===sku)))return;
  Object.assign(patients[37],{template:'FOX007',fox:true,name:'王文傑',gender:'？？？',age:'？？？',region:'？？？',avatar:patients[37].avatar&255,rxName:undefined,issue:null,allergy:'未報告藥物過敏',seriousRisk:false,specialistReview:true,diagnosis:'強迫症；廣泛性焦慮障礙；創傷後壓力症；失眠障礙',certificates:['強迫症診斷證明','廣泛性焦慮障礙診斷證明','創傷後壓力症診斷證明','失眠障礙診斷證明'],chiefComplaint:'來院辦理分療程藥品交接，持四份既往診斷證明。',presentIllness:'個案管理員陪同到院，已完成聯合會診。六項分屬不同療程與備用藥袋，須各自封裝；不代表同時服用或推薦聯用。',extra:'四份證明及分時交接附件齊全；專科醫師已複核。',story:'他把六個空紙袋攤開，按順序壓住袋口。',quote:'袋子上都寫了名字。',reply:'逐袋核對後交接。',thanks:'他又數了一遍，把袋子收進外套。',note:'分療程交接清單；各項分袋，不得自行合併服用。',rx:medicines.map(sku=>({inn:stock.find(p=>p.sku===sku).inn||sku.split('@')[0],key:sku,qty:1}))});
 }
 function upgrade(s,stock=[]){
  root.ShiftWork?.updateSima(s);
  const legacyCurrent=!s.threadStory&&s.balanceVersion>=8&&s.appearanceVersion>=2&&s.rosterVersion===1&&s.timerRulesVersion===2,activeIndex=s.chapter*PER+s.cursor,activeSaved=legacyCurrent&&s.phase==='playing'?clone(s.patients[activeIndex]):null;
  if(legacyCurrent&&s.ending){Thread?.init(s,{legacy:true,stock});return s}
  const previousLimit=s.balanceVersion>=5?(s.chapter%2?25000:30000):45000;
  if(s.timerRulesVersion!==2&&s.phase==='playing'&&s.timer?.remaining>0)s.timer.remaining=Math.max(0,limit(s)-(previousLimit-s.timer.remaining));
  s.timerRulesVersion=2;for(const[k,v]of Object.entries({breathUses:0,audits:0,highPressureCorrect:0,foxFast:false}))if(s.metrics[k]===undefined)s.metrics[k]=v;
  s.timer=s.timer||{patientId:null,remaining:limit(s)};s.timer.remaining=clamp(s.timer.remaining,0,limit(s));
  for(const p of s.patients)p.avatar=(p.avatar&255)|(p.gender==='女'?256:0);s.appearanceVersion=2;
  if(s.chapter*PER+s.cursor<=37)configureFox(s.patients,stock);
  if(s.ending==='candle')s.ending='bone';B.upgrade(s,root.CASES||[],stock);N.upgrade(s);const social=root.PatientSocial||(typeof require==='function'?require('./patient-social.js'):null);for(const c of s.patients)social?.decorate(c,s.seed);Story?.init(s,{legacy:true});Thread?.init(s,{legacy:true,stock});for(const c of s.patients)if(c.fox)Story?.redact(c);if(activeSaved)s.patients[activeIndex]=activeSaved;return s;
 }
 function breathe(s){
  if(!['intro','transition'].includes(s.phase)||s.daily.breathed||s.stats.h<8||s.ending)return false;
  B.reward(s,{h:-4,p:-8,m:.2},'shift:'+s.chapter+':breath');s.daily.breathed=true;s.metrics.breathUses=(s.metrics.breathUses||0)+1;return true;
 }
 function audit(s){if(s.phase!=='playing'||s.currentAudit||s.ending)return false;s.currentAudit=true;s.metrics.audits=(s.metrics.audits||0)+1;return true}
 function inquire(s,topic,elapsed=0){
  const c=patient(s);if(s.phase!=='playing'||s.ending||!c||c.inquiry||!['identity','attachments','recent'].includes(topic)||!Number.isFinite(elapsed)||elapsed<0)return{blocked:true};
  const charged=Math.min(limit(s),Math.max(elapsed,s.balance?.orderId===c.id?s.balance.orderMs:0)+3000);B.syncOrder(s,charged);s.timer.remaining=Math.max(0,limit(s)-charged);
  if(s.stats.p>=B.FORCE){capacityStop(s);return{blocked:true,capacity:true}}
  if(charged>=limit(s))return{blocked:true,expired:true};
  c.inquiry={topic,charged:3000,day:s.day};return{ok:true,inquiry:clone(c.inquiry)};
 }
 function reviewDelay(s){return s.stats.p>=70?(s.stats.m>=65?600:1200):0}

 const api={followupRoll,CAP:B.CAP,FORCE:B.FORCE,capacityStop,balance:B,limit,upgrade,configureFox,breathe,audit,inquire,reviewDelay,hiddenEligible,TOTAL,PER,LIMIT,VERSION,SHIFT_CLOCK_RATE,clamp,hash,roll,shuffle,dayOf,phaseOf,label,create,assignStrengths,assignAppearances,validate,patient,inspect,settle,resolve,collect,acknowledge,startChapter,enter,afterReceipt,finishChapter,ending,beginFinalReport,finishCampaign,achievements,handoff,shiftClock};
 root.Campaign=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
