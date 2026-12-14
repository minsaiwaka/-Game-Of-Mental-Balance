'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../outputs/精神配平師-0.21.0');
function edit(name,fn){const p=path.join(root,name);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
function replace(s,from,to){assert.ok(s.includes(from),from.slice(0,140));return s.replace(from,to)}
edit('dist/index.html',s=>{
 s=replace(s,'<div id="stage-shell">','<header id="desktop-chrome" aria-hidden="true"><img src="assets/brand/mental-balance-logo.png" alt=""><span>精神配平師</span></header><div id="stage-shell">');
 s=replace(s,'<div class="rx-note" id="rx-note"></div>','<div class="rx-note" id="rx-note"></div><div id="dispatch-order" data-l10n-keep hidden></div>');
 s=replace(s,'<script src="campaign.js">','<script src="shift-work.js"></script><script src="work-story.js"></script><script src="campaign.js">');
 return replace(s,'<script src="app.js">','<script src="shift-work-ui.js"></script><script src="app.js">');
});
edit('dist/campaign.js',s=>{
 s=replace(s,"  const actual=elapsed>=limit(s)?'timeout':action;","  const actual=elapsed>=limit(s)?'timeout':action,delivery=root.ShiftWork?.deliveryOrder(s,c);");
 s=replace(s,'  s.records.push(record);s.currentAudit=false;','  s.records.push(record);root.ShiftWork?.prepareDelivery(s,record,delivery);s.currentAudit=false;');
 s=replace(s," function enter(s){if(s.ending||s.pendingBatch||s.chapter>=TOTAL)"," function canLeaveReceipt(s){const r=s.records.at(-1);return Thread?.canAdvance(s,r)!==false&&!root.ShiftWork?.needsDelivery(s,r)}\n function enter(s){if(s.ending||s.pendingBatch||s.chapter>=TOTAL||root.ShiftWork?.pending(s))");
 s=s.replaceAll("s.phase==='receipt'&&Thread?.canAdvance(s,s.records.at(-1))===false","s.phase==='receipt'&&!canLeaveReceipt(s)");
 s=replace(s,"return'receipt';if(s.daily.capacityReached","return'receipt';if(s.daily.capacityReached&&candle(s))return'ending';if(s.daily.capacityReached");
 return replace(s,"if(s.ending||s.chapters.some","if(s.ending||root.ShiftWork?.pending(s)||s.chapters.some");
});
edit('dist/balance.js',s=>replace(s,"+(story()?.evaluation(s).adjustment||0),0,100)","+(story()?.evaluation(s).adjustment||0)+(root.ShiftWork?.evaluation(s)||0),0,100)"));
edit('dist/case-thread.js',s=>{
 const a="   fields.note=c.issue?reasonText(c.issue,lang):'';";
 return replace(s,a,a+`
   if(root.ShiftWork?.active(s)&&root.WorkStory){
    fields.quote=root.WorkStory.patient(plan.chain,plan.visit,lang)||fields.quote;
    const returnCopy=root.WorkStory.returnNote(root.ShiftWork.echo(s,plan.chain),lang);
    if(returnCopy)fields.extra=fields.extra?fields.extra+' '+returnCopy:returnCopy;
   }`);
});
edit('dist/app.js',s=>{
 s=replace(s," function render(){MusicDirector.setScene", " function render(){window.ShiftWorkUI?.paper(s,s.phase==='playing'?C.patient(s):null);MusicDirector.setScene");
 s=replace(s," function start(){if(window.Onboarding", " function start(){if(window.ShiftWork?.enable(s))save();if(window.Onboarding");
 s=replace(s,"function intro(){freeze();","function intro(review=null){freeze();");
 s=replace(s,"if(s.chapter===27)return finalNight();render();open(","if(s.chapter===27)return finalNight();if(window.ShiftWorkUI?.night(s,{open,save,done:intro,title:()=>TitleMenu.show()}))return;const notice=window.ShiftWork?.active(s)?window.WorkStory?.note(s,window.L10n?.locale):'';open(");
 s=replace(s,"(window.CaseThreadUI?.brief(s,window.L10n?.locale)||'')","(notice?'<p class=\"shift-dialogue\" data-l10n-keep>'+esc(notice)+'</p>':(window.CaseThreadUI?.brief(s,window.L10n?.locale)||''))+(window.ShiftWorkUI?.reviewSummary(review||s.shiftWork?.reviews[s.chapter])||'')");
 s=replace(s,"canAdvance=window.CaseThreadUI?.canAdvance(s,r)!==false;","canAdvance=window.CaseThreadUI?.canAdvance(s,r)!==false&&!window.ShiftWork?.needsDelivery(s,r);");
 s=replace(s,"+'</p>'+reviewHtml(r)+thread+'<div class=\"delta-strip\">","+'</p>'+(window.ShiftWorkUI?.receipt(s,r)||'')+reviewHtml(r)+thread+'<div class=\"delta-strip\">");
 s=replace(s,"$('#receipt-next').onclick=()=>{if(window.CaseThreadUI?.canAdvance(s,r)===false)return;if(s.ending)return showEnding();if(C.afterReceipt(s)==='chapterEnd')endChapterPanel((s.stats.p>=C.FORCE||s.daily.capacityReached));else startGap()}","window.ShiftWorkUI?.bindReceipt(s,r,save,()=>{stats();receipt({record:r})});$('#receipt-next').onclick=()=>{if(!canAdvance)return;if(s.ending)return showEnding();const next=C.afterReceipt(s);if(next==='ending')showEnding();else if(next==='chapterEnd')endChapterPanel((s.stats.p>=C.FORCE||s.daily.capacityReached));else if(next!=='receipt')startGap()}");
 s=replace(s,"<button class=\"secondary\" id=\"retained-papers\">留底夾</button><button","<button class=\"secondary\" id=\"retained-papers\">留底夾</button>'+(s.shiftWork&&Object.keys(s.shiftWork.reviews).length?'<button class=\"secondary\" id=\"night-archive\">夜班外送名冊</button>':'')+'<button");
 s=replace(s,"$('#retained-papers').onclick=storyBook;$('#export-run')","$('#retained-papers').onclick=storyBook;const register=$('#night-archive');if(register)register.onclick=()=>window.ShiftWorkUI?.archive(s,{open,back:showRecords});$('#export-run')");
 return s;
});
edit('dist/final-night-ui.js',s=>replace(s,"const lang=window.L10n?.locale||'zh-Hant',table=window.CaseThreadUI?.form", "const lang=window.L10n?.locale||'zh-Hant',opening=window.ShiftWork?.active(session.state)?window.WorkStory?.opening(lang):'',table=window.CaseThreadUI?.form").replace("content=(table||","content=(opening?'<p class=\"shift-dialogue\" data-l10n-keep>'+esc(opening)+'</p>':'')+(table||"));
edit('dist/patient-names.js',s=>replace(s,'const p=data[name]||legacy[name];','const p=data[name]||legacy[name]||(name===\'司馬梓豪\'?{region:\'CN\',latin:\'Sima Zihao\'}:null);'));
edit('dist/menu.js',s=>{
 s=replace(s," function fit(){const a=Math.min(innerWidth/1920,innerHeight/1080),"," document.body.classList.toggle('desktop-ui',Boolean(D));\n let nativeFullscreen=false;\n function fit(){const nativeBar=D&&!nativeFullscreen?34:0;const a=Math.min(innerWidth/1920,(innerHeight-nativeBar)/1080),");
 s=replace(s,"if(D)await D.toggleFullscreen();","if(D){nativeFullscreen=await D.toggleFullscreen();document.body.classList.toggle('desktop-fullscreen',nativeFullscreen)}");
 return s;
});
edit('desktop/main.cjs',s=>replace(s,"show:false,autoHideMenuBar:true,icon:","show:false,autoHideMenuBar:true,titleBarStyle:'hidden',titleBarOverlay:{color:'#14252b',symbolColor:'#e2efe7',height:34},icon:"));
const locale={
 '思春症':['Lovesickness','恋煩い'],
 '經常反覆回想一段對話，值班期間難以專心。':['Keeps replaying a conversation and struggles to concentrate at work.','会話を何度も思い返し、勤務中に集中しづらい。'],
 '近兩週睡得比平時晚；談及對方時停頓，請求另約面談。':['Over two weeks, has slept later than usual. Pauses when discussing the other person and asks for another appointment.','二週間、普段より就寝が遅い。相手の話になると言葉が止まり、面談を別に予約したいとのこと。'],
 '聯絡方式：只通知本人。':['Contact: the patient only.','連絡先：本人のみ。'],
 '他把等候號碼捏得很皺，叫到名字才鬆手。':['He crumples the queue ticket in his hand and lets go when his name is called.','順番札を握りしめ、名前を呼ばれてから手を開いた。'],
 '我想問清楚這算什麼。回電打給我就行，別打到店裡。':['I want to ask what this is. Call me back, please. Don’t call the shop.','これが何なのか聞きたいです。折り返しは僕に。店には電話しないでください。'],
 '本次只登記會診。':['Consultation registration only.','今回は診察の登録のみ。'],
 '他抄走會診室電話，把店裡的號碼劃掉。':['He copies the consultation number and strikes out the shop’s.','診察室の電話番号を写し、店の番号に線を引いた。'],
 '會診聯未簽名。':['The consultation slip is unsigned.','診察票に署名なし。'],
 '書店店員':['Bookseller','書店員'],
 '夜班外送名冊':['Night dispatch register','夜間送付名簿'],
 '窗口外沒有下一位。':['Nobody else is waiting at the window.','窓口に次の人はいない。']
};
edit('dist/locale-data.js',s=>s+'\n'+['en','ja'].map((l,i)=>'Object.assign(window.LOCALE_DATA.'+l+','+JSON.stringify(Object.fromEntries(Object.entries(locale).map(([k,v])=>[k,v[i]])))+');').join('\n')+'\n');
for(const f of ['package.json','build-desktop.cjs','verify-desktop.cjs','desktop/PortableLauncher.cs','dist/menu.js','dist/index.html'])edit(f,s=>s.replaceAll('0.20.0','0.21.0'));
const script=fs.readFileSync(path.join(__dirname,'build0200.cjs'),'utf8').replaceAll('0.20.0','0.21.0').replaceAll('0200','0210').replace(/features:\[[^\]]*\]/,"features:['unified window and desktop chrome','day routing and night register gameplay','clear story with consequences','fixed first-day Sima Zihao case']");
fs.writeFileSync(path.join(__dirname,'build0210.cjs'),script);
