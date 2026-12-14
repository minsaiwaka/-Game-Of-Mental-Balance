/* Each stop has a repeatable use during ordinary handovers. */
(function(root){
 'use strict';
 const t=(zh,en,ja)=>[zh,en,ja];
 const options={
  canteen:[
   {id:'cover',label:t('請張強接下一班的開場來電','Ask Zhang to take the next shift’s first calls','次の勤務の最初の電話を張強に頼む'),
    result:t('張強把內線轉到他那一桌。下一班頭兩通電話他接。','Zhang routes the staff line to his table. He will take the first two calls next shift.','張強が内線を自分の席に回す。次の勤務の最初の二本は彼が受ける。'),
    delta:{h:.2,p:-.5,m:.3},carry:-2},
   {id:'cup',label:t('坐下喝完一杯','Sit down for one cup','腰を下ろして一杯飲む'),
    result:t('你把杯子喝空。窗外有人走過，沒敲門。','You finish the cup. Someone passes outside without knocking.','一杯を飲み終える。外を誰かが通るが、戸は叩かれない。'),
    delta:{h:2.2,p:-3,m:0}}
  ],
  terrace:[
   {id:'listen',label:t('聽張強說那幾位病人的近況','Hear how the waiting patients are doing','待っている患者の近況を張強に聞く'),
    result:t('張強說有人在門外等消息。前台已留了回電號碼，明天可以再確認。','Zhang says someone is waiting for word outside. Admissions left a callback number for tomorrow.','張強によれば外で連絡を待つ人がいる。受付の折返し番号で明日確認できる。'),
    delta:{h:.4,p:.4,m:.8},listen:true},
   {id:'air',label:t('靠欄杆站一會兒','Stand by the rail for a while','手すりのそばで少し休む'),
    result:t('風從袖口灌進去。過了一會兒，你才想起手裡還攥著那支筆。','Air gets into your sleeves. After a while you notice you are still gripping the pen.','袖口から風が入る。しばらくしてペンを握ったままだと気づく。'),
    delta:{h:.65,p:-4.2,m:0}}
  ],
  records:[
   {id:'repair',label:t('補發舊件的更正','Send a correction for an earlier slip','古い票の訂正を送る'),
    result:t('更正另附在舊聯後面。原日期保留，收件方拿到的是有來由的一份。','The correction is attached to the old copy. The earlier date remains and the recipient can trace the change.','訂正票を旧控えの後ろに添付する。日付を残すので受取側も訂正の経緯を追える。'),
    delta:{h:.2,p:1.8,m:1.4},repair:true},
   {id:'copy',label:t('抄存本班經手的原聯','Index this shift’s original','この勤務の原票を控える'),
    result:t('原聯按編號收好。上面保留你的經手時間，查得到是哪一班。','The original is filed by number with your handling time intact.','原票を番号順に保管する。担当時刻と勤務が追える。'),
    delta:{h:0,p:.8,m:.85},copy:true}
  ],
  ward:[
   {id:'handoff',label:t('把待回電的紙交到護理站','Hand the pending callback to the ward desk','折返し待ちの票を看護詰所に渡す'),
    result:t('護士把待回電的紙夾到下一班的交接板上，並在你這一聯簽了收件。','The nurse clips the callback to the next shift’s handover board and signs your copy.','看護師が折返し票を次の引継板に留め、あなたの控えに受領の署名をする。'),
    delta:{h:.55,p:-.65,m:.9},callback:true},
   {id:'seats',label:t('到走廊確認有沒有人還在等','Check the corridor for anyone still waiting','廊下にまだ待っている人がいないか確認'),
    result:t('你把還沒叫過的號交給護理站。這批人在下一班的開場點名裡。','You give the uncalled ticket numbers to the nurses. They will be checked at the next handover.','未呼出の番号を看護詰所に渡す。次の勤務の点呼に入る。'),
    delta:{h:.45,p:.45,m:.55},check:true}
  ]
 };
 const voices={
  fixed:t('「還有一件。」張強說，「要是病人已經約回來，告訴他哪天，不用讓他再問一遍自己是不是取消了。」','“One more thing,” Zhang says. “If a patient has a new appointment, tell them when. They shouldn’t have to ask whether they cancelled again.”','「もう一つ」張強が言う。「予約を戻したら時刻を教えて。自分が取り消したのか、また聞かせなくていい」'),
  open:t('「有些人找不到原聯，進門就在道歉。」張強問你，「是不是先讓他們把話說完？」','“Some people can’t find their receipt and apologise as soon as they come in.” Zhang asks, “Could we let them finish talking first?”','「原票をなくした人は入ってすぐ謝る」張強が言う。「先に話を最後まで聞けないか」')
 };
 const reply={
  cover:t('開窗前，張強在隔壁先接了電話。','Before the window opens, Zhang takes a call next door.','窓口が開く前に張強が隣で電話を取る。'),
  handoff:t('護理站已收件。待回電還在交接板上。','The ward has received it. The callback is on its board.','看護詰所で受領済み。折返し票は引継板にある。'),
  seats:t('護理站點了昨班沒叫過的號。','The ward calls the numbers missed last shift.','看護詰所が前回呼ばれなかった番号を確認する。')
 };
 const repairNames={
  receipt:t('018 夜診登記','018 night appointment','018 夜診予約'),
  correction:t('三筆複診取消','Three cancelled follow-ups','三件の再診取消'),
  master:t('07-C 版次','07-C revision','07-C 版次'),
  appointment:t('061 改約','061 rebooking','061 予約変更')
 };
 const text=(line,lang)=>line?.[lang==='en'?1:lang==='ja'?2:0]||'';
 function repairTarget(s){
  const handled=new Set((s.hospital.repairs||[]).map(item=>item.incident));
  return Object.values(s.hospital.decisions).find(item=>repairNames[item.incident]&&item.id!=='fixed'&&item.chapter<s.chapter&&!handled.has(item.incident))||null;
 }
 function callbackTarget(s){
  const sent=new Set((s.hospital.callbacks||[]).map(item=>item.reference));
  return s.records?.findLast(record=>record.chapter<=s.chapter&&(record.thread||!record.outcome)&&!sent.has(record.id))||null;
 }
 function copyTarget(s){
  const indexed=new Set((s.hospital.indexed||[]).map(item=>item.reference));
  return s.records?.findLast(record=>record.chapter===s.chapter&&!indexed.has(record.id))||null;
 }
 function choices(s,site){return (options[site]||[]).map(action=>{
  const target=action.repair?repairTarget(s):action.callback?callbackTarget(s):action.copy?copyTarget(s):null;
  return {...action,target,locked:Boolean((action.repair||action.callback||action.copy)&&!target)};
 })}
 function label(action,lang){
  const detail=action.repair?text(repairNames[action.target?.incident],lang):action.target?.id||'';
  return text(action.label,lang)+(detail?' · '+detail:'');
 }
 function record(s,action){
  if(action.repair)(s.hospital.repairs??=[]).push({incident:action.target.incident,chapter:s.chapter});
  if(action.callback)(s.hospital.callbacks??=[]).push({reference:action.target.id,chain:action.target.thread?.chain||null,chapter:s.chapter});
  if(action.copy)(s.hospital.indexed??=[]).push({reference:action.target.id,chapter:s.chapter});
 }
 function result(s,id,lang){
  if(id==='listen')return text(voices[s.hospital.decisions.receipt?.id==='fixed'?'fixed':'open'],lang);
  const action=Object.values(options).flat().find(item=>item.id===id);
  return text(action?.result,lang);
 }
 function briefing(s,lang){
  const round=s.hospital.history.findLast(entry=>entry.kind==='handover'&&entry.chapter===s.chapter-1);
  return (round?.visits||[]).map(item=>text(reply[item.id],lang)).filter(Boolean).join(' ');
 }
 function callback(s,chain,lang){
  const delivered=s.hospital?.callbacks?.findLast(item=>item.chain===chain&&item.chapter<s.chapter);
  return delivered?delivered.reference+' · '+text(reply.handoff,lang):'';
 }
 const api={choices,label,record,result,briefing,callback};
 root.ReviewPlaces=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
