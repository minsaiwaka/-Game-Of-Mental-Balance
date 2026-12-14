/* Fictional work simulation. These numbers predict neither illness nor drug effects. */
(function(root){
 'use strict';
 const CAP=85,FORCE=82,STEP=.25,VERSION=9,clamp=(n,a=0,b=CAP)=>Math.max(a,Math.min(b,n)),copy=x=>JSON.parse(JSON.stringify(x));
 const game=()=>root.Campaign||(typeof require==='function'?require('./campaign.js'):null);
 function pin(s){for(const k of ['h','p','m'])s.stats[k]=clamp(Number(s.stats[k])||0);return s.stats}
 function init(s,bases,stock){pin(s);if(!s.balance||s.balance.version!==VERSION){const old=s.balance||{};s.balance={seconds:0,workSeconds:0,restSeconds:0,highPressureSeconds:0,mHighSeconds:0,mHighBest:0,orderId:null,orderMs:0,gapId:null,gapMs:0,...old,version:VERSION,integral:{h:0,p:0,m:0,...old.integral},pending:{work:0,rest:0,...old.pending}}}if(bases?.length&&!s.caseLibrary)s.caseLibrary=copy(bases);if(stock?.length&&!s.stockCatalog)s.stockCatalog=stock.filter(p=>p.scope==='core').map(p=>({sku:p.sku,inn:p.inn,ingredientId:p.ingredientId||p.id,strengthFamily:p.strengthFamily,strengthValue:p.strengthValue,strengthLabel:p.strengthLabel,dosageForm:p.dosageForm,releaseType:p.releaseType,scope:p.scope}));s.balanceVersion=VERSION;return s.balance}
 // The seed fixes phases, not a new roll each frame. Only active work/gap time
 // advances the clock. Differencing a bounded wave prevents random-walk drift.
 function rhythm(s){const tau=2*Math.PI,phase=tag=>game().hash(s.seed,'balance-rhythm',tag)/4294967296*tau,ph={h:phase('h'),p:phase('p'),m:phase('m'),slow:phase('slow')};return t=>{const p=2.4*Math.sin(tau*t/64+ph.p)+.45*Math.sin(tau*t/113+ph.slow);return{p,h:1.7*Math.sin(tau*t/76+ph.h)-.25*p,m:1.4*Math.sin(tau*t/88+ph.m)-.12*p+.2*Math.sin(tau*t/137+ph.slow)}}}
 function reward(s,delta){pin(s);const before={...s.stats};for(const k of ['h','p','m']){const d=delta[k]||0,v=s.stats[k],factor=d>0?(k==='p'?.35+.65*(1-v/CAP):1-(v/CAP)**2):1;s.stats[k]=clamp(v+d*factor)}return{h:s.stats.h-before.h,p:s.stats.p-before.p,m:s.stats.m-before.m}}
 function advance(s,seconds,mode='work'){
  const b=init(s);if(s.ending||!Number.isFinite(seconds)||seconds<=0||!['work','rest'].includes(mode))return false;if(mode==='work'&&s.phase==='playing'&&s.stats.p>=FORCE){game().capacityStop(s);return false}b.pending[mode]+=Math.min(seconds,3600);const n=Math.floor((b.pending[mode]+1e-8)/STEP);b.pending[mode]-=n*STEP;const wave=rhythm(s);
  for(let i=0;i<n;i++){
   const h=s.stats.h,p=s.stats.p,m=s.stats.m,last=s.records.slice(-10),accuracy=last.length?last.filter(r=>r.assessment.safe).length/last.length:.5,level=s.adaptive?.level||0;
   let dp,dh,dm;
   if(mode==='work'){dp=.024+(s.chapter%2?.009:0)+level*.006+.00045*(55-h)+.00025*(45-m)-.001*(p-50);dh=.0006*(52-h)-.00035*(p-42)-.003*(level/3)+.002;dm=.00025*(12+50*accuracy-.12*Math.max(0,p-50)-m)-.00015*Math.max(0,h-72);b.workSeconds+=STEP}
   else{dp=-.31-.0012*Math.max(0,p-45);dh=.025+.001*(55-h);dm=.0008*(30+35*accuracy-m);b.restSeconds+=STEP}
   const from=wave(b.seconds),to=wave(b.seconds+STEP);
   s.stats.h=clamp(h+dh*STEP+to.h-from.h);s.stats.p=clamp(p+dp*STEP+to.p-from.p);s.stats.m=clamp(m+dm*STEP+to.m-from.m);b.seconds+=STEP;
   for(const k of ['h','p','m'])b.integral[k]+=((k==='h'?h:k==='p'?p:m)+s.stats[k])*.5*STEP;
   if(s.stats.p>=70)b.highPressureSeconds+=STEP;
   b.mHighSeconds=s.stats.m>=78?b.mHighSeconds+STEP:0;b.mHighBest=Math.max(b.mHighBest,b.mHighSeconds);
   s.daily.peak=Math.max(s.daily.peak||50,s.stats.p);s.metrics.peakPressure=Math.max(s.metrics.peakPressure||50,s.stats.p);
   // A delayed frame must not skip a crossing and resume after the wave recedes.
   if(mode==='work'&&s.phase==='playing'&&s.stats.p>=FORCE){game().capacityStop(s);break}
  }return n>0;
 }
 function beginOrder(s,c){const b=init(s);if(b.orderId!==c.id){b.orderId=c.id;b.orderMs=0}return b}
 function syncOrder(s,milliseconds){const b=init(s),c=game().patient(s);if(!c||s.phase!=='playing')return false;beginOrder(s,c);const target=clamp(milliseconds,0,game().limit(s)),extra=Math.max(0,target-b.orderMs);b.orderMs=Math.max(b.orderMs,target);return advance(s,extra/1000,'work')}
 function syncGap(s,milliseconds){const b=init(s),id=s.records.at(-1)?.id||'empty';if(id!==b.gapId){b.gapId=id;b.gapMs=0}const target=clamp(milliseconds,0,3200),extra=Math.max(0,target-b.gapMs);b.gapMs=Math.max(b.gapMs,target);return advance(s,extra/1000,'rest')}
 function difficulty(s){const a=s.stats,wellness=(clamp(a.h/70,0,1)+clamp(a.m/65,0,1)+clamp((CAP-a.p)/45,0,1))/3,progress=Math.min(s.chapter,26)/26,recent=s.records.slice(-4),errors=recent.filter(r=>!r.assessment.safe).length;let level=Math.min(3,Math.floor((.4*progress+.45*wellness+.15*Math.min((s.metrics.streak||0)/10,1))*4));if(a.h>=60&&a.m>=55&&a.p<=60)level=Math.min(3,level+1);if(a.p>=72||a.h<25||a.m<15)level=Math.min(level,1);if(errors>=2)level=Math.max(0,level-2);return level}
 function prepare(s,c,stock=s.stockCatalog||[]){
  if(c.adaptive)return c.adaptive;const C=game(),target=difficulty(s),previous=s.adaptive?.level??target,level=target>previous?Math.min(target,previous+1):target;s.adaptive={level,order:c.id};
  if(!c.fox&&s.caseLibrary?.length){const ranges=[[1,1],[1,2],[2,3],[3,4]],range=ranges[level],same=s.caseLibrary.filter(x=>x.gender===c.gender&&x.rx?.length>=range[0]&&x.rx.length<=range[1]),choices=same.length?same:s.caseLibrary.filter(x=>x.gender===c.gender);if(choices.length){const base=choices[C.hash(s.seed,c.id,level,'adaptive-template')%choices.length];for(const k of ['age','diagnosis','chiefComplaint','presentIllness','allergy','extra','story','quote','reply','thanks','note','rx','issue'])if(base[k]!==undefined)c[k]=copy(base[k]);c.issue=base.issue||null;c.template=base.template||base.id}}
  C.assignStrengths(c,stock,s.seed);
  if(!c.fox&&level>=2){
   // Multiple sealed historical-course bags, never a generated concurrent regimen.
   const wanted=level===3?3+C.hash(s.seed,c.id,'line-count')%2:2+C.hash(s.seed,c.id,'line-count')%2,used=new Set(c.rx.map(r=>r.key||r.inn)),group=String(c.diagnosis||'').split(/[；;、]/)[0],related=(s.caseLibrary||[]).filter(x=>String(x.diagnosis||'').includes(group)).flatMap(x=>x.rx||[]),candidates=C.shuffle([...related,...(s.caseLibrary||[]).flatMap(x=>x.rx||[])],C.hash(s.seed,c.id,'course-bags'));
   for(const r of candidates){if(c.rx.length>=wanted)break;const key=r.key||r.inn,p=stock.find(p=>p.sku===key);if(!p||used.has(key))continue;used.add(key);c.rx.push({key,inn:p.inn,qty:1});if(c.rx.length>=wanted)break}
   c.stagedBags=true;c.note=(c.note||'')+' 附聯分袋交接；各袋分屬獨立療程。';c.presentIllness=(c.presentIllness||'')+' 本次另辦理既往療程封裝交接，不代表同時服用。';
  }
  if(!c.fox)for(let i=0;i<c.rx.length;i++){const r=c.rx[i];if(level<2)r.qty=1;else r.qty=1+C.hash(s.seed,c.id,i,'sealed-quantity')%(level===3?3:2)}
  if(c.seriousRisk&&!String(c.extra).includes('危機團隊'))c.extra=(c.extra||'')+'；個案危機團隊隨訪已安排（虛構情節）';
  c.adaptive={level,size:[24,36,52,67][level],prepared:true};const N=root.NPCs||(typeof require==='function'?require('./npc.js'):null);N?.decorate(c,s.seed);return c.adaptive;
 }
 function cabinet(s,stock,opens=0){const C=game(),c=C.patient(s),a=c?.adaptive||{level:0,size:24},required=new Set((c?.rx||[]).map(r=>r.key||r.inn));for(const key of [...required]){const p=stock.find(p=>p.sku===key);if(p?.strengthFamily){const similar=stock.filter(x=>x.strengthFamily===p.strengthFamily&&x.sku!==key);for(const x of similar.slice(0,a.level+1))required.add(x.sku)}}const rest=C.shuffle(stock.filter(p=>!required.has(p.sku)),C.hash(s.seed,c?.id,'cabinet-pool')),selected=[...stock.filter(p=>required.has(p.sku)),...rest.slice(0,Math.max(0,(a.size||24)-required.size))];return C.shuffle(selected,C.hash(s.seed,c?.id,opens,'cabinet-order'))}
 function overnight(s){reward(s,{h:.08*(55-s.stats.h),m:.03*(48-s.stats.m)});s.stats.p=50;pin(s)}
 function averages(s){const b=s.balance;if(!b?.seconds)return{...s.stats};return{h:b.integral.h/b.seconds,p:b.integral.p/b.seconds,m:b.integral.m/b.seconds}}
 function regulation(s){const a=averages(s),b=s.balance,rate=b?.seconds?b.highPressureSeconds/b.seconds:0;return clamp(100*(.45*a.m/CAP+.30*a.h/CAP+.25*(1-a.p/CAP))-Math.min(18,(s.metrics.forcedDays||0)*2)-12*rate,0,100)}
 function evaluation(s,self=s.finalNight?.result?.score??70){const rs=s.records,handled=rs.length,safe=rs.filter(r=>r.assessment.safe).length,accuracy=handled?safe/handled:0,coverage=Math.min(1,handled/162),batches=s.batches.filter(b=>b.ack!==null),review=batches.length?batches.filter(b=>b.ack==='read').length/batches.length:0,work=clamp(100*(.60*accuracy+.25*coverage+.15*review)-Math.min(20,s.metrics.seriousAttributed*5),0,100),strain=regulation(s);return{work,self,strain,regulation:strain,total:.50*work+.30*self+.20*strain,coverage,accuracy,unsafeRate:handled?1-accuracy:0,averages:averages(s)}}
 function route(s,selfSafe=true){const C=game(),q=evaluation(s),r=s.finalNight?.result;if(s.chapter!==28||s.pendingBatch||s.chapters.length!==28)return'bone';if(C.hiddenEligible(s)&&s.resigned&&selfSafe&&q.self>=80)return'fog';if(s.metrics.seriousAttributed>=2||(!selfSafe&&(r?.assessment.severity||0)>=2&&q.unsafeRate>=.1))return'bone';if(q.total>=85&&q.work>=94&&q.coverage>=.85&&q.accuracy>=.97&&selfSafe&&q.self>=90&&s.metrics.helped>=100&&s.metrics.seriousAttributed===0&&s.stats.m>=64&&s.stats.h>=42&&s.stats.p<=80&&q.averages.m>=40)return'spring';if(q.total>=72&&q.work>=80&&q.coverage>=.55&&q.accuracy>=.88&&selfSafe&&s.stats.m>=45&&s.stats.h>=25&&s.metrics.seriousAttributed<=1)return'night';if(s.stats.h>=62&&(s.stats.m<42||q.unsafeRate>=.18))return'wine';if(q.work>=50||s.stats.m>=40||q.coverage<.65)return'worm';return'bone'}
 function upgrade(s,bases,stock){if(!s.caseLibrary){const distinct=new Map((bases?.length?bases:s.patients).filter(x=>!x.fox).map(x=>[x.template||x.id,x]));s.caseLibrary=copy([...distinct.values()])}const old=!s.balance||s.balance.version!==VERSION,hadOrder=Boolean(s.balance?.orderId===game().patient(s)?.id&&Number.isFinite(s.balance?.orderMs));init(s,null,stock);if(old&&s.phase==='playing'){const c=game().patient(s);if(c){c.adaptive=c.adaptive||{level:0,size:67,prepared:true,migrated:true};if(!hadOrder){s.balance.orderId=c.id;s.balance.orderMs=Math.max(0,game().limit(s)-(s.timer?.remaining||0))}}}return s}
 const api={CAP,FORCE,VERSION,pin,init,reward,advance,beginOrder,syncOrder,syncGap,difficulty,prepare,cabinet,overnight,averages,regulation,evaluation,route,upgrade};root.Balance=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
