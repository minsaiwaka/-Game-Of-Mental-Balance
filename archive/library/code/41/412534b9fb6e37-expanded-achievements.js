/* Achievement titles33–48 supplied by the user. No clinical claims. */
(function(root){
 'use strict';
 const specs=[
  ['strengthRange','在3個不同成分的規格系列中，各準確調配過至少兩種含量。','strength-range'],
  ['liquid5','累計正確調配5份含液體藥品的單據。','measure-cup'],
  ['tcm5','累計正確調配5份含中成藥的單據。','herb-box'],
  ['referVariety','正確退回至少3種不同問題的單據。','return-tabs'],
  ['recover5','一次操作差錯後，連續正確調配5張可調配單據；必要退回不打斷。','repair-line'],
  ['safeFullShift','一個普通班次的6份單據全部安全處理，且沒有超時。','six-stamps'],
  ['safeSevenShifts','累計7個普通班次的6份單據全部安全處理，且沒有超時。','seven-sheets'],
  ['selfHandover','終夜在幸福感或道德值低於35，或壓力至少70時，獨立封存自己的藥袋。','two-hands'],
  ['clinicSeat','首次坐進終夜會診室。','patient-chair'],
  ['selfThreeTopics','一次終夜會診中描述3項不同近況。','three-lines'],
  ['selfBoundary','在終夜會診中明確選擇暫時保留部分隱私。','closed-file'],
  ['selfReadBoth','完成終夜會診，領到寫著自己姓名的調配聯。','archive-pair'],
  ['selfClarify','在普通班次，對15份有疑點的單據先主動複核，再正確退回。','code-slip'],
  ['selfCorrectStrength','終夜曾取錯同成分規格，放回更正後準確封袋。','swap-boxes'],
  ['selfVerified','終夜獨立完成劑量核對，所選兩種成分都曾由自己正確調配。','sealed-bag'],
  ['readAllReports','完成一輪，並認真閱讀該輪全部回訪批次。','open-ledger']
 ];
 const titles=['矩陣','液斷','安慰劑','克制你的同情','欲速則不達','普通的一天','普通的一週','孤苦無依','梟','知我者謂我心憂','防禦','長夜將熄','校司郎','審慎','自醫','尖刀，也是良藥'];
 function definitions(){return specs.map(([id,description,icon],i)=>({id,description,icon,number:i+33,title:titles[i],namingStatus:'user_named'}))}
 function predicates(s,stock=root.PACKAGES||[]){
  const safe=s.records.filter(r=>r.assessment.safe&&r.action==='dispense'),families=new Map(),byKey=new Map(stock.map(p=>[p.sku,p]));
  let liquids=0,traditional=0;
  for(const r of safe){let liquid=false,tcm=false;for(const key of Object.keys(r.tray)){const p=byKey.get(key);if(!p)continue;if(p.strengthFamily){if(!families.has(p.strengthFamily))families.set(p.strengthFamily,new Set());families.get(p.strengthFamily).add(p.strengthValue)}if(p.category==='中成藥')tcm=true;if(['bottle','oral-vial','liquid','oral-liquid'].includes(p.form)&&p.category!=='中成藥')liquid=true}if(liquid)liquids++;if(tcm)traditional++}
  const full=s.chapters.filter(c=>c.index<27&&!c.skipped&&c.handled===6&&s.records.filter(r=>r.chapter===c.index).length===6&&s.records.filter(r=>r.chapter===c.index).every(r=>r.assessment.safe&&r.action!=='timeout')).length;
  let seenError=false,streak=0,recovered=false;for(const r of s.records){if(!r.assessment.safe){seenError=true;streak=0}else if(seenError&&r.action==='dispense'){if(++streak>=5)recovered=true}}
  const f=s.finalNight,result=f?.result;
  return {strengthRange:[...families.values()].filter(v=>v.size>=2).length>=3,liquid5:liquids>=5,tcm5:traditional>=5,referVariety:new Set(s.records.filter(r=>r.assessment.safe&&r.action==='refer').map(r=>r.reason)).size>=3,recover5:recovered,safeFullShift:full>=1,safeSevenShifts:full>=7,selfHandover:Boolean(result&&result.action==='dispense'&&(result.before.h<35||result.before.m<35||result.before.p>=70)),clinicSeat:Boolean(f&&f.stage!=='black'),selfThreeTopics:(f?.answers.length||0)>=3,selfBoundary:Boolean(f?.answers.some(a=>a.topic==='private'&&a.choice==='boundary')),selfReadBoth:Boolean(f?.rx?.length===2),selfClarify:s.records.filter(r=>r.audited&&r.action==='refer'&&r.assessment.safe).length>=15,selfCorrectStrength:Boolean(f?.correctedStrength&&result?.action==='dispense'&&result.assessment.safe),selfVerified:Boolean(result?.action==='dispense'&&result.assessment.safe&&result.verified),readAllReports:s.phase==='ending'&&s.chapter===28&&s.batches.some(b=>b.final)&&s.batches.every(b=>b.ack==='read')};
 }
 const api={definitions,predicates};root.ExpandedAchievements=api;if(root.STORY_CONTENT){const ids=new Set(root.STORY_CONTENT.achievements.map(a=>a.id));root.STORY_CONTENT.achievements.push(...definitions().filter(a=>!ids.has(a.id)))}if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
