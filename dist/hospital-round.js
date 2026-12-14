(function(root){
 'use strict';
 const S=root.HospitalStory||(typeof require==='function'?require('./hospital-story.js'):null);
 const D=root.Docket||(typeof require==='function'?require('./docket.js'):null);
 const R=root.ReviewCase||(typeof require==='function'?require('./review-case.js'):null);
 const P=root.ReviewPlaces||(typeof require==='function'?require('./review-places.js'):null);
 const B=()=>root.Balance||(typeof require==='function'?require('./balance.js'):null);
 const PHASE='hospitalRound',LIMIT={arrival:1,handover:2};
 const effects={fixed:{h:.45,p:2.4,m:2.2},sent:{h:.6,p:-1.3,m:-2.5},held:{h:0,p:.35,m:.65}};
 const text=S.text,siteNames=Object.keys(S.places);
 function enable(s){
  if(!s||s.ending||s.hospital?.version===1)return false;
  const fresh=s.phase==='intro'&&s.chapter===0&&s.cursor===0&&!s.records?.length&&!s.narrative?.active&&!Object.keys(s.narrative?.seen||{}).length;
  s.hospital={version:1,direct:fresh,docket:fresh?2:0,signed:!fresh,round:null,history:[],decisions:{},carry:null};
  return true;
 }
 const usesStory=s=>Boolean(s?.hospital?.direct);
 const current=s=>s?.phase===PHASE&&s.hospital?.round?.chapter===s.chapter&&!s.ending?s.hospital.round:null;
 const needsArrival=s=>s?.phase==='intro'&&s.chapter===0&&s.cursor===0&&usesStory(s)&&!s.hospital.signed;
 const sceneAt=(s,chapter)=>(R?.active(s)?R.scenes:D?.active(s)?D.scenes:S.scenes).find(scene=>scene.chapter===chapter)||null;
 const incident=s=>current(s)?.kind==='handover'&&usesStory(s)?sceneAt(s,s.chapter):null;
 const pending=s=>{const scene=incident(s);return scene&&!s.hospital.decisions[scene.id]?scene:null};
 function begin(s,kind,forced=false){
  if(!s||s.ending||s.pendingBatch||s.chapter>=27||current(s)||!Object.hasOwn(LIMIT,kind))return false;
  enable(s);
  if(kind==='arrival'&&!needsArrival(s))return false;
  if(kind==='handover'&&(!['playing','transition','chapterEnd'].includes(s.phase)||
   s.hospital.history.some(entry=>entry.kind===kind&&entry.chapter===s.chapter)))return false;
  const scene=kind==='handover'&&usesStory(s)?sceneAt(s,s.chapter):null;
  s.hospital.round={chapter:s.chapter,kind,forced:Boolean(forced||s.daily?.capacityReached),site:scene?.place||'reception',visited:{},spent:0,pressure:0,previous:[]};
  s.phase=PHASE;
  return true;
 }
 function move(s,site){
  const r=current(s);
  if(!r||!Object.hasOwn(S.places,site)||r.site===site)return false;
  r.site=site;
  return true;
 }
 const available=s=>{const r=current(s);return r?LIMIT[r.kind]-r.spent:0};
 const canFinish=s=>Boolean(current(s)&&!pending(s)&&(current(s).kind!=='arrival'||s.hospital.signed));
 function choices(s){
  const r=current(s);
  if(!r)return [];
  if(r.kind==='arrival'&&r.site==='reception'&&!s.hospital.signed)return [{id:'sign',label:S.words.sign}];
  if(r.visited[r.site]||available(s)<1)return [];
  const due=pending(s);
  if(due?.place===r.site)return due.options.map(([id,label])=>({id,label,locked:id==='fixed'&&
   (due.task?r.activity?.result!=='verified':Boolean(due.proof)&&!r.proof)}));
  if(due&&available(s)===1)return [];
  const side=R?.active(s)&&r.kind==='handover'?P?.choices(s,r.site):null;
  return side?.length?side:[{id:'task',label:S.places[r.site].task}];
 }
 function caseReference(s,scene){
  if(!scene?.ref)return null;
  return s.records?.findLast(r=>r.thread?.chain===scene.ref&&r.chapter<=s.chapter)?.id||null;
 }
 function toggleExhibit(s,id){
  const r=current(s),scene=pending(s);
  if(!r||scene?.place!==r.site||!scene.exhibits?.some(([key])=>key===id)||r.proof)return false;
  const marked=r.marked||[];
  if(!marked.includes(id)&&marked.length>=2)return false;
  r.marked=marked.includes(id)?marked.filter(item=>item!==id):[...marked,id];
  r.mismatch=false;
  return true;
 }
 function compareExhibits(s){
  const r=current(s),scene=pending(s);
  if(!r||scene?.place!==r.site||!scene.proof||r.proof||r.marked?.length!==2)return false;
  r.mismatch=!scene.proof.every(key=>r.marked.includes(key));
  if(!r.mismatch)r.proof=[...scene.proof];
  return true;
 }
 function setActivityField(s,id,value){
  const r=current(s),scene=pending(s);
  if(!r||!scene?.task||scene.place!==r.site||r.activity?.result==='verified')return false;
  const field=scene.task.fields.find(item=>item.id===id);
  if(!field?.options.some(([key])=>key===value)&&value!=='')return false;
  if(!field)return false;
  const activity=r.activity??={values:{},result:null};
  activity.values[id]=value;
  activity.result=null;
  return true;
 }
 function submitActivity(s){
  const r=current(s),scene=pending(s);
  const task=scene?.task,activity=r?.activity;
  if(!task||scene.place!==r?.site||!activity||activity.result==='verified'||
     !task.fields.every(field=>activity.values[field.id]))return false;
  activity.result=task.fields.every(field=>activity.values[field.id]===field.answer)?'verified':'retry';
  return true;
 }
 function activityView(scene,round,lang){
  const task=scene?.task;
  if(!task)return null;
  const status=round.activity?.result,values=round.activity?.values||{};
  const fields=task.fields.map(field=>({id:field.id,label:text(field.label,lang),value:values[field.id]||'',
   options:field.options.map(([id,label])=>({id,label:text(label,lang)}))}));
  return {type:task.type,title:text(task.heading,lang),object:text(scene.object,lang),documents:scene.documents.map(line=>text(line,lang)),
   fields,placeholder:text(R.words.placeholder,lang),submit:text(task.submit,lang),status,
   message:text(status==='verified'?task.success:status==='retry'?task.error:null,lang)};
 }
 function fileView(scene,round,lang){
  if(!scene?.exhibits)return null;
  const hasProof=Array.isArray(round.proof);
  return {
   question:text(scene.question,lang),checked:round.marked||[],solved:hasProof,canCompare:!hasProof&&round.marked?.length===2,
   slips:scene.exhibits.map(([id,label])=>({id,label:text(label,lang)})),
   action:text(D.words.check,lang),hint:text(hasProof?scene.finding:round.mismatch?D.words.mismatch:D.words.pairs,lang)
  };
 }
 function inspect(s,lang){
  const r=current(s);
  if(!r)return null;
  const data=S.places[r.site],scene=incident(s),ownScene=scene?.place===r.site?scene:null;
  const result=r.previous.findLast(item=>item.site===r.site),review=R?.active(s);
  const placeNames={ward:['病區走廊','Ward corridor','病棟廊下'],canteen:['咖啡區','Cafeteria','喫茶室']};
  const name=id=>text((review&&placeNames[id])||S.places[id].name,lang);
  return {round:r,place:name(r.site),sites:siteNames.map(id=>({id,name:name(id)})),
   description:text(r.kind==='arrival'&&r.site==='reception'&&!s.hospital.signed?S.words.checkIn:(s.chapter%2?data.night:data.day),lang),
   incident:ownScene&&{heading:text(ownScene.heading,lang),scene:text(ownScene.line,lang),original:text(ownScene.original,lang),copy:text(ownScene.copy,lang),reference:caseReference(s,ownScene),evidence:fileView(ownScene,r,lang),activity:activityView(ownScene,r,lang)},
   due:pending(s)?.place||null,left:available(s),canFinish:canFinish(s),
   taskLabel:review&&pending(s)?text(R.words.objective,lang)+'：'+name(scene.place)+' · '+text(scene.heading,lang):'',
   choices:choices(s).map(action=>({id:action.id,label:action.delta?P.label(action,lang):text(action.label,lang),locked:action.locked})),
   result:result&&{text:text(result.id==='sign'?S.words.checked:result.id==='task'?data.result:ownScene?.options.find(([id])=>id===result.id)?.[1],lang)||
    (review?P?.result(s,result.id,lang):''),actual:result.actual}};
 }
 function perform(s,id){
  const r=current(s);
  const action=choices(s).find(item=>item.id===id&&!item.locked);
  if(!r||!action)return false;
  if(id==='sign'){
   s.hospital.signed=true;
   r.previous.push({site:r.site,id,actual:null});
   return true;
  }
  const event=pending(s),isPlot=event?.place===r.site;
  const delta=action.delta||(isPlot?effects[id]:S.places[r.site].delta);
  const actual=B().reward(s,delta,'hospital:'+r.site+':'+id);
  const record={id,site:r.site,chapter:r.chapter,kind:r.kind,incident:isPlot?event.id:null,reference:isPlot?caseReference(s,event):null,actual};
  if(isPlot&&r.proof)record.proof=[...r.proof];
  if(isPlot&&r.activity?.result==='verified')record.workflow={...r.activity.values};
  if(action.delta){
   P.record(s,action);
   if(action.carry)r.nextPressure=(r.nextPressure||0)+action.carry;
  }
  r.visited[r.site]=true;r.spent++;r.pressure+=actual.p;r.previous.push(record);
  if(isPlot)s.hospital.decisions[event.id]={...record};
  if(r.kind==='handover'&&s.stats.p>=B().FORCE){r.forced=true;if(s.daily)s.daily.capacityReached=true}
  return true;
 }
 function finish(s){
  if(!canFinish(s))return null;
  const r=current(s),d=s.hospital;
  if(r.kind==='handover'&&(r.pressure||r.nextPressure))d.carry={chapter:s.chapter+1,p:Math.max(-4,Math.min(4,Math.round(r.pressure*45)/100+(r.nextPressure||0)))};
  d.history.push({chapter:r.chapter,kind:r.kind,visits:r.previous});
  d.round=null;s.phase=r.kind==='arrival'?'intro':'chapterEnd';
  return {kind:r.kind,forced:r.forced};
 }
 function applyCarry(s){
  const d=s.hospital,carry=d?.carry;
  if(!carry||carry.chapter!==s.chapter)return false;
  d.carry=null;
  if(carry.p)B().reward(s,{p:carry.p},'hospital:handover-carry');
  return true;
 }
 function briefing(s,lang){
  if(!usesStory(s))return '';
  if(R?.active(s)&&s.chapter===0)return text(R.intro,lang);
  if(s.chapter===0)return text(D?.active(s)?D.arrival:['張強在窗口等你。「當班交藥袋。收班前和我去前台，今天的外送名冊還沒寄。」','Zhang waits at the window. “Hand out today’s bags. Come with me to Admissions before handover. The register hasn’t gone out.”','張強が窓口で待っている。「今日は薬袋の交付。終わったら受付へ。今日の送付名簿はまだ出していない」'],lang);
  const scene=sceneAt(s,s.chapter-1),decision=scene&&s.hospital.decisions[scene.id];
  const handover=decision?text(scene.next[decision.id],lang):'';
  return R?.active(s)?[handover,text(R.leads[s.chapter],lang),P?.briefing(s,lang)].filter(Boolean).join(' '):handover;
 }
 function evaluation(s){
  const decisions=Object.values(s.hospital?.decisions||{});
  if(!decisions.length)return {active:false,scope:true,quality:70,unresolved:0,adjustment:0};
  const final=s.hospital.decisions.summons;
  const fixed=decisions.filter(d=>d.id==='fixed').length,wrong=decisions.filter(d=>d.id==='sent').length;
  if(R?.active(s)){
   const repairs=new Set((s.hospital.repairs||[]).map(item=>item.incident));
   const unresolved=decisions.filter(item=>item.id==='sent'&&!repairs.has(item.incident)).length;
   const grades={fixed:94,held:70,sent:25};
   const quality=decisions.reduce((sum,item)=>sum+(repairs.has(item.incident)&&item.id!=='fixed'?82:grades[item.id]),0)/decisions.length;
   return {active:true,scope:unresolved===0,quality,unresolved,adjustment:Math.max(-5,Math.min(3,(quality-70)*.12))};
  }
  const unresolved=Math.max(0,wrong-(final?.id==='fixed'&&fixed>=3?1:0));
  const quality=(decisions.reduce((n,d)=>n+({fixed:94,held:70,sent:25})[d.id],0))/decisions.length;
  return {active:true,scope:unresolved===0,quality,unresolved,adjustment:Math.max(-5,Math.min(3,(quality-70)*.12))};
 }
 function hiddenReady(s){const d=s.hospital?.decisions;return Boolean(d?.summons?.id==='fixed'&&evaluation(s).scope&&Object.values(d).filter(v=>v.id==='fixed').length>=5)}
 function terminal(s,lang){return usesStory(s)?(R?.active(s)?R.terminal(s,lang):D?.terminal(s,lang)||[text(S.doctor,lang),briefing(s,lang)].filter(Boolean)):null}
 function terminalBlack(s,lang){return usesStory(s)?(R?.active(s)?R.black:S.black).map(line=>text(line,lang)):null}
 const api={PHASE,enable,usesStory,current,needsArrival,begin,move,inspect,toggleExhibit,compareExhibits,setActivityField,submitActivity,perform,finish,applyCarry,briefing,evaluation,hiddenReady,terminal,terminalBlack};
 root.HospitalRound=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
