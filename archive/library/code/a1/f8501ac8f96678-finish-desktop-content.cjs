const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../outputs/night-window');
function edit(file,fn){const p=path.join(root,file);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
edit('dist/index.html',s=>s.replace('id="order-timer">60 秒','id="order-timer">45 秒'));
edit('dist/app.js',s=>{
 const a=s.indexOf(' function endChapterPanel('),b=s.indexOf(' function reportPanel(',a);
 const block=` function endChapterPanel(forced=false){
  freeze();const f=forced||s.stats.p>=90;if(s.ending)return showEnding();const records=s.records.filter(r=>r.chapter===s.chapter),accurate=records.filter(r=>r.assessment.safe).length,timeout=records.filter(r=>r.action==='timeout').length,errors=records.length-accurate-timeout;
  open('<span class="result-tag">'+C.label(s.chapter)+'</span><h2 class="modal-title">交班記錄</h2><div class="shift-summary"><span>值班員　'+esc(profile.nickname||'未登記')+'</span><span>已接診　'+records.length+'人</span></div><div class="stats-grid"><div><strong>'+accurate+'</strong>核對無誤</div><div><strong>'+errors+'</strong>調配差異</div><div><strong>'+timeout+'</strong>超時轉交</div></div><p class="welcome-copy">'+(f?'壓力已達90%，請交班。':s.cursor<6?'餘下'+(6-s.cursor)+'位患者轉往其他窗口。':'本班單據已收齊。')+'</p><div class="modal-actions">'+(!f&&s.cursor<6?'<button class="secondary" id="continue-chapter">繼續接診</button>':'')+'<button class="primary" id="finish-chapter">確認交班 →</button></div>','值班簿','chapterEnd');
  if($('#continue-chapter'))$('#continue-chapter').onclick=()=>{s.phase='playing';modal.close();render();runClock()};$('#finish-chapter').onclick=()=>{unlock(C.finishChapter(s,f));if(s.chapter>=28)unlock(C.beginFinalReport(s,T));else unlock(C.startChapter(s,T));save();resetWorkbench();intro()};
 }
`;
 s=s.slice(0,a)+block+s.slice(b);
 return s.replace('每單60秒','每單45秒').replace('hasProgress:()=>s.records.length>0','hasProgress:()=>s.records.length>0||s.phase===\'playing\'').replace('profile.history.push({seed:s.seed','profile.history.push({operator:profile.nickname,seed:s.seed').replace('{version:2,seed:s.seed','{version:2,operator:profile.nickname,seed:s.seed').replace("'窗口外的'+esc(c.name)","esc(c.name)").replace('壓力≥90%，且幸福感或道德值低於10%。未到期資料保留，不虛構已完成回訪。','本次值班中止，未到期回訪仍保留在值班記錄。').replace('虛構早期隨訪，不是臨床發生率或治癒結論。</p>','</p>');
});
edit('verify-campaign.cjs',s=>s.replaceAll('elapsed:60000','elapsed:C.LIMIT').replace('60s race','45s race').replace("s.timer.remaining=45000;assert.equal(C.shiftClock(s).text,'09:01');assert.equal(C.shiftClock(s,40000).text,'09:02')","s.timer.remaining=30000;assert.equal(C.shiftClock(s).text,'09:01');assert.equal(C.shiftClock(s,25000).text,'09:02')").replace('C.shiftClock(s,55000)','C.shiftClock(s,C.LIMIT-5000)'));
edit('verify-offline.cjs',s=>s.replaceAll('scripts.length,14','scripts.length,15').replace('14 parsed scripts','15 parsed scripts'));
edit('package.json',s=>{const p=JSON.parse(s);p.version='0.4.0';p.main='desktop/main.cjs';p.scripts.verify+=' && node verify-profile.cjs && node verify-native-save.cjs';p.scripts['build:desktop']='node build-desktop.cjs';return JSON.stringify(p,null,2)+'\n'});
edit('dist/menu.js',s=>s.replace("if(D)D.ready({version:'0.4.0',title:document.title,medicines:document.getElementById('catalog-count').textContent,controls:['nickname','fullscreen','quit','save'],loaded:true})","if(D)document.fonts.ready.then(()=>D.ready({version:'0.4.0',title:document.title,medicines:document.getElementById('catalog-count').textContent,limit:Campaign.LIMIT,controls:['nickname','fullscreen','quit','save'],nodeExposed:typeof window.require!=='undefined',fontsReady:true,loaded:true}))"));
for(const file of ['../精神配平師-數值設計.md','../精神配平師-遊玩說明.md'])edit(file,s=>s.replaceAll('0.3','0.4').replaceAll('60秒','45秒').replaceAll('60000','45000').replaceAll('16:43','16:42').replaceAll('t>45秒','t>33.75秒').replaceAll('晚於45秒','晚於33.75秒').replaceAll('且45秒內','且33.75秒內'));
console.log('Updated45s timing, compact handover, nickname records and version0.4.');
