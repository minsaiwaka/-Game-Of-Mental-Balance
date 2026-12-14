(function(root){
 'use strict';
 const VERSION=1,DAY_ROUTES=['window','ward','hold'];
 const SIMA_STATUS='已婚';
 const ACTIONS=['dispense','refer','timeout'],CONSENTS=['none','pickup','handover','work','night'];
 const BALANCE=()=>root.Balance||(typeof require==='function'?require('./balance.js'):null);
 const t=(zh,en,ja)=>({'zh-Hant':zh,en,ja});
 const labels={
  window:t('窗口本人領取','Collect at Window 07','07番窓口で本人受領'),
  ward:t('送病區，同事轉交','Send to the ward','病棟へ引き継ぐ'),
  hold:t('留窗口保管','Hold at the window','窓口で保管'),
  dispense:t('發出封裝','Packages issued','包装を交付'),
  refer:t('退回會診','Returned to consultation','診察へ差し戻し'),
  timeout:t('超時轉交','Transferred on timeout','時間切れで引き継ぎ'),
  none:t('無其他同意','No further consent','その他の同意なし'),
  pickup:t('同意本人領取','Agreed to collect in person','本人受領に同意'),
  handover:t('同意送病區','Agreed to ward delivery','病棟への引き継ぎに同意'),
  work:t('同意照原班工作','Agreed to keep prior work shifts','元の勤務を継続することに同意'),
  night:t('同意改為夜間到院','Agreed to attend at night','夜間来院への変更に同意'),
  cancel:t('本人取消複診','Follow-up cancelled by patient','本人が再診を取消')
 };
 const instructions={
  window:t('本人還在等候，藥袋由07號窗口交給本人。','The person is waiting. Give the bag to them at Window 07.','本人は待合にいる。薬袋は07番窓口で本人に渡す。'),
  ward:t('本人已回病區，封裝交病區值班員轉送。','The person is back on the ward. Route the bag to the ward clerk.','本人は病棟へ戻った。薬袋は病棟当番へ引き継ぐ。'),
  hold:t('本人臨時離院，同事不得代領。藥袋留在07號窗口。','The person has left and nobody is authorised to collect for them. Keep the bag at Window 07.','本人は一時外出中。代理受領は不可。薬袋は07番窓口で保管。')
 };
 const display=(value,lang='zh-Hant')=>value?.[lang]??value?.['zh-Hant']??'';
 const text=(key,lang)=>display(labels[key],lang);
 const active=s=>s?.shiftWork?.version===VERSION&&s.chapter>=s.shiftWork.from;
 const reviewConsents=s=>root.ReviewCase?.active(s)?[...CONSENTS,'cancel']:CONSENTS;
 function enable(s){
  if(!s||s.ending||s.shiftWork?.version===VERSION)return false;
  const current=s.phase==='intro'&&s.cursor===0&&!(s.records||[]).some(r=>r.chapter===s.chapter);
  s.shiftWork={version:VERSION,from:s.chapter+(current?0:1),dispatches:{},reviews:{}};
  if(s.chapter===0&&(s.cursor===0||s.cursor===1&&s.phase!=='playing')){
   const sima=s.patients[1];installSima(sima);
   if(sima?.npcId==='NPC-SIMA'&&root.ReviewCase?.active(s)){
    sima.quote='門診說我取消了。我的簡訊只有一句，晚上上班，能不能改到白天。';
    sima.story='他把手機放在窗口邊，打開昨晚寄出的那條簡訊。';
   }
  }
  return true;
 }
 function installSima(patient){
  if(!patient||patient.fox)return;
  Object.assign(patient,{
   featured:'sima',name:'司馬梓豪',npcId:'NPC-SIMA',avatar:72,gender:'男',age:23,region:'中國',
   occupation:'書店店員',maritalStatus:SIMA_STATUS,template:'C-SIMA',diagnosis:'思春症',
   chiefComplaint:'經常反覆回想一段對話，值班期間難以專心。',
   presentIllness:'近兩週睡得比平時晚；談及對方時停頓，請求另約面談。',
   allergy:'未報告藥物過敏',extra:'聯絡方式：只通知本人。',
   story:'他把等候號碼捏得很皺，叫到名字才鬆手。',
   quote:'我想問清楚這算什麼。回電打給我就行，別打到店裡。',
   reply:'本次只登記會診。',thanks:'他抄走會診室電話，把店裡的號碼劃掉。',
   issue:'signature',doctor:'',note:'會診聯未簽名。',rx:[],seriousRisk:false,specialistReview:false,
   adaptive:{level:0,size:24,prepared:true}
  });
  delete patient.rxName;
 }
 function updateSima(s){
  if(s.patients?.[1]?.npcId==='NPC-SIMA')s.patients[1].maritalStatus=SIMA_STATUS;
  for(const record of s.records||[])if(record.npcId==='NPC-SIMA')record.maritalStatus=SIMA_STATUS;
 }
 function deliveryOrder(s,c){
  if(!active(s)||!c||c.fox||c.issue||s.chapter>=27||s.chapter%2||s.cursor<2||s.shiftWork.dispatches[s.chapter])return null;
  const offset=Number(c.id.match(/\d+$/)?.[0])||0;
  const route=DAY_ROUTES[(Math.floor(s.chapter/2)+offset+(s.seed%3))%DAY_ROUTES.length];
  return {route,instruction:instructions[route]};
 }
 function prepareDelivery(s,record,order){
  if(!order||record.action!=='dispense'||!record.assessment.safe)return false;
  record.dispatch={route:order.route,selected:null,result:null};
  s.shiftWork.dispatches[s.chapter]=record.id;
  return true;
 }
 function needsDelivery(s,record){
  return Boolean(active(s)&&record?.dispatch&&!record.dispatch.result&&record.chapter===s.chapter);
 }
 function deliver(s,id,selected){
  const record=s.records.at(-1);
  if(s.phase!=='receipt'||record?.id!==id||s.ending||!needsDelivery(s,record)||!DAY_ROUTES.includes(selected))return false;
  const correct=selected===record.dispatch.route;
  record.dispatch.selected=selected;
  record.dispatch.result=correct?'correct':'recalled';
  const B=BALANCE();
  B.reward(s,correct?{h:.55,m:.22,p:.1}:{h:-.65,m:-.35,p:1.4},'dispatch:'+id+':'+record.dispatch.result);
  if(s.stats.p>=B.FORCE)s.daily.capacityReached=true;
  return true;
 }
 function rows(s){
  if(!active(s)||s.chapter>=27||!(s.chapter%2)||s.chapter-1<s.shiftWork.from)return [];
  const day=s.records.filter(r=>r.chapter===s.chapter-1),first=day.find(r=>r.dispatch),latest=[...day].reverse();
  const sima=day.find(r=>r.patientId==='P0002'&&r.npcId==='NPC-SIMA');
  const ranked=[...new Set([sima,first,latest.find(r=>r.thread),...latest].filter(Boolean))];
  const length=sima||s.chapter>=13?2:1;
  return ranked.slice(0,length).map((r,i)=>{
   const dispatch=r.dispatch,handled=dispatch?.result==='correct'?dispatch.route:null;
   const consent=handled==='ward'?'handover':handled==='window'?'pickup':'none';
   const filedAction=r.action==='dispense'&&(s.chapter+i)%5===0?'timeout':'dispense';
   const reviewCase=root.ReviewCase?.active(s);
   const filedConsent=reviewCase&&r.thread?'cancel':(s.chapter+i)%3===0?'night':'work';
   if(root.Docket?.active(s)&&r===sima){
    const withdrawn=root.Docket.filed(s,'receipt')?.id==='fixed';
    return {id:r.id,patient:r.name,chain:null,action:r.action,consent,dispatch:handled,sima:true,
     filedAction:withdrawn?r.action:'dispense',filedConsent:withdrawn?consent:reviewCase?'cancel':'night'};
   }
   return {id:r.id,patient:r.name,chain:r.thread?.chain||null,action:r.action,consent,dispatch:handled,
    filedAction,filedConsent};
  });
 }
 function pending(s){return s?.phase==='intro'&&!s.pendingBatch&&!s.ending&&rows(s).length>0&&!s.shiftWork.reviews[s.chapter]}
 function review(s,selection){
  if(!pending(s)||!selection||!['edit','forward','defer'].includes(selection.mode))return false;
  const candidates=rows(s),changes=[];
  for(const source of candidates){
   const values=selection.changes?.[source.id];
   if(selection.mode==='edit'&&(!ACTIONS.includes(values?.action)||!reviewConsents(s).includes(values?.consent)))return false;
   const action=selection.mode==='defer'?null:selection.mode==='forward'?source.filedAction:values.action;
   const consent=selection.mode==='defer'?null:selection.mode==='forward'?source.filedConsent:values.consent;
   changes.push({id:source.id,chain:source.chain,action,consent,result:selection.mode==='defer'?'pending':action===source.action&&consent===source.consent?'corrected':'mismatch'});
  }
  s.shiftWork.reviews[s.chapter]={chapter:s.chapter,mode:selection.mode,changes};
  const count=changes.filter(r=>r.result==='corrected').length,wrong=changes.filter(r=>r.result==='mismatch').length;
  BALANCE().reward(s,{h:count*.30-wrong*.45,p:count*.65-wrong*.55,m:count*.55-wrong*.9},'night-register:'+s.chapter);
  return s.shiftWork.reviews[s.chapter];
 }
 function echo(s,chain=null){
  const table=s?.shiftWork?.reviews||{};
  for(const batch of Object.values(table).reverse()){
   if(batch.chapter>=s.chapter)continue;
   const entry=[...batch.changes].reverse().find(r=>r.chain===chain||chain===null);
   if(entry)return entry;
  }
  return null;
 }
 function evaluation(s){
  const entries=Object.values(s?.shiftWork?.reviews||{}).flatMap(v=>v.changes);
  if(!entries.length)return 0;
  const scores={corrected:1,pending:0,mismatch:-1};
  const mean=entries.reduce((sum,v)=>sum+(scores[v.result]||0),0)/entries.length;
  return Math.round((mean<0?mean*3:mean*2)*100)/100;
 }
 const api={enable,updateSima,active,deliveryOrder,prepareDelivery,needsDelivery,deliver,rows,pending,review,echo,evaluation,reviewConsents,DAY_ROUTES,ACTIONS,CONSENTS,instructions,text,display};
 root.ShiftWork=api;
 if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
