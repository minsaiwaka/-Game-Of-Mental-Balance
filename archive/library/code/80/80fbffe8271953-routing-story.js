(function(root){
 'use strict';
 const copy={
  'zh-Hant':{
   title:'07-C 複寫聯',field:'欄位',original:'07 窗口原聯',copy:'送達副聯',
   stamp:'印位 03',received:'窗口收件',agreed:'本人同意',signed:'07 核實',blank:'未填',
   roster:'班表',appointment:'複診時段',count:'封裝件數',worker:'沿用原班',caregiver:'改列夜間',printer:'原數已核',
   pending:'分列待核',retained:'原聯另附',accepted:'已送達',corrected:'更正另附',returned:'下次隨件',
   daytime:'白天',ownRoster:'申請換班',ownCount:'原聯件數待查',missing:'未取得原聯',
   intake:'本人陳述',transfer:'移交去向',clinic:'會診室',medicine:'取藥處置',noSource:'來源未到',
   holdHint:'不補簽空欄',acceptHint:'副聯送出',retainHint:'原聯另存'
  },
  en:{
   title:'07-C Carbon copy',field:'Field',original:'Window 07 original',copy:'Delivered copy',
   stamp:'Stamp position 03',received:'Received at window',agreed:'Personal consent',signed:'Verified by 07',blank:'Blank',
   roster:'Duty roster',appointment:'Appointment slot',count:'Package count',worker:'Original shift kept',caregiver:'Moved to night',printer:'Original count verified',
   pending:'Separate; pending',retained:'Original attached',accepted:'Sent',corrected:'Correction attached',returned:'Next visit',
   daytime:'Daytime',ownRoster:'Shift swap requested',ownCount:'Check original count',missing:'Original unavailable',
   intake:'Personal statement',transfer:'Sent to',clinic:'Consultation room',medicine:'Dispensing entry',noSource:'Source pending',
   holdHint:'Leave consent blank',acceptHint:'Send delivered copy',retainHint:'Keep window original'
  },
  ja:{
   title:'07-C 複写票',field:'欄',original:'07番窓口の原票',copy:'送達控え',
   stamp:'押印位置 03',received:'窓口受領',agreed:'本人同意',signed:'07確認済',blank:'空欄',
   roster:'勤務表',appointment:'再診時刻',count:'包装数',worker:'元の勤務を継続',caregiver:'夜間へ変更',printer:'元の数を確認済',
   pending:'別記・確認待ち',retained:'原票を別添',accepted:'送達済み',corrected:'訂正を別添',returned:'次回来院',
   daytime:'昼間',ownRoster:'勤務交替を希望',ownCount:'原票の数を確認',missing:'原票未着',
   intake:'本人の申告',transfer:'送付先',clinic:'診察室',medicine:'調剤の処置',noSource:'出所確認待ち',
   holdHint:'同意欄は空欄のまま',acceptHint:'控えを送達',retainHint:'窓口原票を保管'
  }
 };
 const words=lang=>copy[lang]||copy['zh-Hant'];
 const titles={worker:'roster',caregiver:'appointment',printer:'count'};
 const requests={worker:'ownRoster',caregiver:'daytime',printer:'ownCount'};

 function snapshot(previous,corrections){
  if(!previous)return null;
  const stamp=previous.thread?.reportStamp||previous.thread?.receiptStamp,source=previous.thread?.reportStamp?'report':'receipt';
  const corrected=corrections.get(previous.id+':'+source);
  return {recordId:previous.id,disposition:corrected?'corrected':({accept:'accepted',hold:'pending',retain:'retained'})[stamp?.kind]||null,correction:corrected?.recordId||null};
 }

 function alignment(packet,lang,originalAction){
  if(!packet?.routing||packet.visit<1||!packet.previous)return null;
  const w=words(lang),{recordId,disposition,correction}=packet.routing;
  const rows=[
   [w.medicine,originalAction,w.received],
   [w.stamp,w.received,w.agreed+' / '+w.signed],
   [w[titles[packet.chain]],w[requests[packet.chain]],w[packet.chain]]
  ];
  const following=disposition==='corrected'?w.corrected+' · '+correction:disposition?w[disposition]:'';
  return {title:w.title,head:[w.field,w.original,w.copy],rows,reference:recordId,following};
 }

 function terminalSlip(trace,lang){
  if(!trace?.routed)return null;
  const w=words(lang),{recordId,branch}=trace;
  const note={accepted:w.signed,held:w.blank,retained:w.retained,corrected:w.corrected}[branch]||w.noSource;
  return {title:w.title,head:[w.field,w.original,w.copy],reference:recordId,rows:[
   [w.stamp,w.received,branch==='accepted'?w.agreed:w.blank],
   [w.intake,w.blank,note],
   [w.transfer,'07',w.clinic]
  ]};
 }

 const api={words,snapshot,alignment,terminalSlip};
 root.RoutingStory=api;
 if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
