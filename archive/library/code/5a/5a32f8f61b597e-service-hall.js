(function(root){
 'use strict';
 const words={
  'zh-Hant':{hall:'側廊',tray:'文件架',speaker:'對講機',back:'回窗口',close:'收起',day:'日班',night:'夜班',source:'原件'},
  en:{hall:'Service hall',tray:'File rack',speaker:'Intercom',back:'Back to window',close:'Put away',day:'Day shift',night:'Night shift',source:'Original'},
  ja:{hall:'業務通路',tray:'書類棚',speaker:'内線',back:'窓口へ',close:'しまう',day:'昼勤務',night:'夜勤務',source:'原票'}
 };
 const turns=[
  {at:0,tray:['日班送出的藥袋放左格，夜班接手的留右格。右格下面多了一個沒有寫名字的抽屜。','Day shift bags on the left. Night handovers on the right. Beneath the right slot is a drawer with no name.','昼の薬袋は左。夜への引き継ぎは右。右の下に名前のない引き出しが一つある。'],speaker:['「七號，來了按一下。」你按下去，樓上響了一聲。','“Seven, press once when you get here.” You press it. Something rings upstairs.','「七番、来たら一度押して」押すと上の階で鳴った。']},
  {at:7,tray:['窗口聯寫「已收」。人事取走的副聯寫「照原班上工」。同一個章，印在兩張紙的同一個地方。','Window copy: received. The one Personnel took: work the original shift. Same stamp, same spot on both sheets.','窓口票には「受領済」。人事が持ち出した控えには「元の勤務に出る」。二枚とも同じ位置に同じ印。'],speaker:['「改白班的那張在你那裡嗎？」對方等了幾秒。「底下寫了代領。我這邊打不回原欄。」','“Do you have the request for a day appointment?” A few seconds pass. “Our copy says proxy collection. I can’t change the original field from here.”','「昼の予約にする申請、そちらにありますか」少し間が空く。「こちらは代理受領です。元の欄に戻せません」']},
  {at:15,tray:['最下面的表格對著燈。白天用鉛筆寫過的「另約」還留著凹痕。夜班的副聯那裡印的是「無異議」。','Held up to the light, the bottom form still shows the groove of a pencilled RESCHEDULE. The night copy says NO OBJECTION in that spot.','一番下の票を灯りへ。鉛筆の「再予約」が押し跡で残る。夜の控えではそこが「異議なし」。'],speaker:['「有一封要退回原簽名。」另一頭翻了幾頁。「白天名冊上有這個人。晚上的沒有。」','“One needs to go back to the original signer.” Pages turn on the other end. “They’re on the day list. Not the night list.”','「元の署名者に返すものが一件」向こうで紙がめくれる。「昼の名簿にはいます。夜の方にはいません」']},
  {at:23,tray:['抽屜終於貼了標籤。第一行是「經手人轉呈」。第二行的職稱被刮掉，改印成「就診人」。','The drawer finally has a label. First line: SUBMITTED BY HANDLER. The job title on the second line has been scraped off and replaced with PATIENT.','引き出しにようやく札が付いた。一行目は「担当者から転送」。二行目の職名は削られ、「受診者」と刷り直されている。'],speaker:['「原件收得到嗎？」你才開口，樓上的鈴就響了。「收到了，請上來。」','“Can you receive the original?” The bell upstairs rings before you finish. “Received. Come up, please.”','「原票は届きますか」言い終わる前に上でベルが鳴った。「届きました。お上がりください」']}
 ];
 const langIndex=lang=>lang==='en'?1:lang==='ja'?2:0;
 const stage=s=>turns.findLast(t=>t.at<=s.chapter);

 function available(s){return Boolean(s&&s.phase==='intro'&&!s.pendingBatch&&!s.ending&&s.chapter<27)}
 function inspect(s,side,lang='zh-Hant'){
  if(!available(s)||!['tray','speaker'].includes(side))return null;
  const chapter=stage(s);
  const origin=side==='tray'?'worker':'caregiver';
  const record=s.records.findLast(r=>r.thread?.chain===origin&&r.chapter<s.chapter);
  const key=chapter.at+':'+side;
  if(!s.hallVisits)s.hallVisits={};
  if(!s.hallVisits[key])s.hallVisits[key]={act:chapter.at,chapter:s.chapter,side,recordId:record?.id||null};
  return {text:chapter[side][langIndex(lang)],reference:s.hallVisits[key].recordId};
 }
 function echo(s,lang='zh-Hant'){
  const visit=Object.values(s.hallVisits||{}).find(e=>e.act===23&&e.side==='tray'&&e.recordId&&s.records.some(r=>r.id===e.recordId));
  if(!visit)return null;
  return {label:words[lang]?.source||words['zh-Hant'].source,recordId:visit.recordId};
 }
 function show({state,open,save,back},side=null){
  if(!available(state))return false;
  const lang=root.L10n?.locale||'zh-Hant',copy=words[lang]||words['zh-Hant'],esc=root.GameUI.esc;
  const detail=side&&inspect(state,side,lang);
  if(detail)save();
  const route=(key,label)=>'<button class="hall-hotspot" type="button" data-hall-route="'+key+'">'+esc(label)+'</button>';
  open('<section class="service-hall" data-hall-view="'+(side||'junction')+'" data-hall-night="'+(state.chapter%2===1)+'" data-l10n-keep><div class="hall-scene">'+(!detail?route('tray',copy.tray)+route('speaker',copy.speaker):'')+'</div>'+(detail?'<article class="hall-evidence"><small>'+esc(copy[side])+(detail.reference?' · '+esc(detail.reference):'')+'</small><p>'+esc(detail.text)+'</p><button id="hall-close" class="secondary">'+esc(copy.close)+'</button></article>':'')+'<button id="hall-back" class="secondary">'+esc(copy.back)+'</button></section>',copy.hall,'service-hall');
  root.document.querySelectorAll('[data-hall-route]').forEach(button=>button.onclick=()=>{
   root.MusicDirector?.playEffect(button.dataset.hallRoute==='tray'?'paper':'arrival');
   show({state,open,save,back},button.dataset.hallRoute);
  });
  const close=root.document.querySelector('#hall-close');if(close)close.onclick=()=>show({state,open,save,back});
  root.document.querySelector('#hall-back').onclick=back;
  return true;
 }
 const api={available,inspect,echo,show};root.ServiceHall=api;
 if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
