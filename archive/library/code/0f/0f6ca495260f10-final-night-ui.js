(function(){
 'use strict';
 const F=FinalNight,$=x=>document.querySelector(x),esc=GameUI.esc;
 const tx=value=>F.text(value,window.L10n?.locale||'zh-Hant');
 const doctor=()=>'<span data-l10n-keep data-patient-name="'+F.DOCTOR+'">'+esc(F.doctorName(session.state,window.L10n?.locale||'zh-Hant'))+'</span>';
 let session=null,view=null,faceRequest=null,faceLast=null,facePaint=-Infinity,facePaused=false,faceEnabled=true,portrait=null;
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');let reduced=Boolean(motion?.matches);
 function stopFace(){if(faceRequest!==null)window.cancelAnimationFrame(faceRequest);faceRequest=null;faceLast=null}
 function doctorVisible(){return active()&&['topics','branch','reply'].includes(session.state.finalNight.stage)&&!document.hidden&&!$('#modal')?.open&&!facePaused}
 function drawDoctor(canvas){
  if(!portrait){portrait=document.createElement('canvas');portrait.width=128;portrait.height=160}
  const state=session.state,f=state.finalNight,ms=faceEnabled?f.faceElapsed*(reduced?.85:1):0,c=canvas.getContext('2d');
  if(window.LowPoly&&window.DepthArt?.clinic(canvas)){
   const cycle=ClinicFace.frame(state.seed,ms),phase=ms%ClinicFace.CYCLE;
   const face=cycle.fault&&!reduced?((cycle.to+11)%48):phase>=2200&&phase<3850?(cycle.to+1)%48:0;
   const pose={nod:faceEnabled?Math.round(Math.sin(ms*.0017)*1.6):0,blink:faceEnabled&&ms%4600>4210};
   const variant=faceEnabled?['front','eyes','cheek','mouth'][Math.floor(ms/1450)%4]:'front';
   if(!window.PaintedPortraits?.paint(portrait,'wang',{transparent:true,pose,variant})){
    window.LowPoly.paint(portrait,ClinicFace.parts(state.seed,face,f.doctorAvatar),{transparent:true,pose});
   }
   c.imageSmoothingEnabled=true;c.drawImage(portrait,168,94,225,285);
   window.DepthArt.deskEdge(c);return;
  }
  ClinicFace.paint(portrait,state.seed,ms,{glitch:!reduced&&faceEnabled,avatar:f.doctorAvatar});
  c.imageSmoothingEnabled=false;c.drawImage(portrait,214,128,160,200);
 }
 function faceLoop(ts){faceRequest=null;if(!faceEnabled||!doctorVisible())return;const f=session.state.finalNight;f.faceElapsed+=faceLast===null?0:Math.min(100,Math.max(0,ts-faceLast));faceLast=ts;if(f.faceElapsed-facePaint>=100){drawDoctor($('#fn-room'));facePaint=f.faceElapsed}faceRequest=window.requestAnimationFrame(faceLoop)}
 function startFace(){stopFace();facePaint=-Infinity;if(faceEnabled&&doctorVisible())faceRequest=window.requestAnimationFrame(faceLoop)}
 function pauseFace(value){facePaused=Boolean(value);if(facePaused)stopFace();else startFace()}
 function setFaceEnabled(value){const next=Boolean(value);if(next===faceEnabled)return;faceEnabled=next;stopFace();if(doctorVisible()){drawDoctor($('#fn-room'));startFace()}}
 function hide(){stopFace();host().hidden=true}
 motion?.addEventListener?.('change',e=>{reduced=e.matches;stopFace();if(doctorVisible()){drawDoctor($('#fn-room'));startFace()}});
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stopFace();else startFace()});window.addEventListener?.('blur',stopFace);window.addEventListener?.('focus',startFace);

 const host=()=>$('#final-night');
 function active(){return Boolean(session&&!host().hidden)}
 function show(options){stopFace();session=options;view=null;facePaused=false;const f=F.init(session.state);if(!Number.isFinite(f.faceElapsed))f.faceElapsed=0;session.state.phase='selfNight';$('#game').hidden=true;$('#title-screen').hidden=true;$('#ending-screen').hidden=true;host().hidden=false;Scene.setPresent(false);Scene.pause(true);MusicDirector.setScene('selfNight');MusicDirector.setPaused(false);render();if(f.result)session.complete(f.result);else session.save()}
 function header(title){return '<header class="fn-header"><div><small>臨港精神衛生中心 / 第28章</small><h1>'+title+'</h1></div><div class="fn-nav"><span>'+GameUI.person(session.employee?.name)+'</span><button id="fn-slots">存檔／讀檔</button><button id="fn-options">選項</button><button id="fn-title">返回標題</button></div></header>'}
 function bindHeader(){$('#fn-slots')?.addEventListener('click',()=>{pauseFace(true);TitleMenu.slots()});$('#fn-title')?.addEventListener('click',()=>session.title());$('#fn-options')?.addEventListener('click',()=>{pauseFace(true);TitleMenu.settings()})}
 function change(fn){if(fn()===false)return;view=null;session.save();render()}
 function room(canvas,doctor=true){
  canvas.width=560;canvas.height=480;if(window.DepthArt?.clinic(canvas)){if(doctor)drawDoctor(canvas);return}if(window.NextArt?.clinic(canvas,doctor)){if(doctor)drawDoctor(canvas);return}
  const c=canvas.getContext('2d');canvas.width=560;canvas.height=480;c.imageSmoothingEnabled=false;c.fillStyle='#fff';c.fillRect(0,0,560,480);const r=(x,y,w,h,col='#000')=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  r(0,0,560,6);r(0,0,6,480);r(554,0,6,480);r(0,474,560,6);for(let y=70;y<360;y+=70)r(0,y,560,2);r(44,55,148,182);r(50,61,136,170,'#fff');r(116,61,4,170);r(50,142,136,4);for(let y=65;y<231;y+=8)for(let x=54;x<184;x+=8)if((x+y)%3)r(x,y,2,2);r(418,102,90,152);r(424,108,78,140,'#fff');r(460,126,6,36);r(445,141,36,6);r(380,28,142,34);c.fillStyle='#fff';c.font='20px BestTenDOT,ArkPixel';c.fillText(window.L10n?.text(doctor?'會診室':'藥房內側')||(doctor?'會診室':'藥房內側'),394,53,120);
  const clock=document.createElement('canvas');clock.width=96;clock.height=96;PixelArt.clock(clock,1260);c.drawImage(clock,215,24,72,72);
  r(240,236,120,150);r(246,242,108,138,'#fff');if(doctor)drawDoctor(canvas);
  r(40,330,480,14);r(40,344,480,108);r(50,350,460,92,'#fff');r(54,356,452,3);r(70,452,16,22);r(472,452,16,22);r(110,304,86,24);r(115,309,76,14,'#fff');r(390,294,42,36);r(394,299,34,25,'#fff');for(let i=0;i<4;i++)r(120,313+i*3,54,1);r(432,288,4,42);r(240,350,80,26);c.fillStyle='#fff';c.font='14px BestTenDOT,ArkPixel';c.fillText(window.L10n?.text(doctor?'值班醫師':'無人值守')||(doctor?'值班醫師':'無人值守'),250,369,64);
 }
 function clinic(content){const lang=window.L10n?.locale||'zh-Hant',direct=window.HospitalRound?.usesStory(session.state),first=session.state.finalNight.stage==='topics'&&!session.state.finalNight.answers.length,plain=first&&window.HospitalRound?.terminal(session.state,lang);if(plain)content=plain.map(line=>'<p class="shift-dialogue" data-l10n-keep>'+esc(line)+'</p>').join('')+content;const trace=!direct&&window.CaseThread?.enabled(session.state)&&session.state.finalNight.stage==='topics'&&!session.state.finalNight.answers.length?window.CaseThread.terminal(session.state,window.L10n?.locale||'zh-Hant'):null;if(trace){const lang=window.L10n?.locale||'zh-Hant',opening=window.ShiftWork?.active(session.state)?window.WorkStory?.opening(lang):'',table=window.CaseThreadUI?.form(window.CaseThread.terminalSlip?.(session.state,lang)),echo=window.ServiceHall?.echo(session.state,lang);content=(opening?'<p class="shift-dialogue" data-l10n-keep>'+esc(opening)+'</p>':'')+(table||'<aside class="fn-thread-trace" data-l10n-keep><p>'+esc(trace.paragraphs?.at(-1)||'')+'</p></aside>')+(echo?'<p class="fn-route-echo" data-l10n-keep>'+esc(echo.label+' · '+echo.recordId)+'</p>':'')+content;}host().innerHTML=header('終夜 · 會診')+'<main class="fn-clinic"><div class="fn-room"><canvas id="fn-room" aria-label="從患者座位看向會診室"></canvas><p>就診人：'+GameUI.person(session.employee?.name)+'</p><small>值班醫師：'+doctor()+'</small></div><section class="fn-dialogue">'+content+'</section></main>';room($('#fn-room'));bindHeader();startFace()}
 function prescription(f){return '<article class="fn-paper"><div class="fn-paper-top">臨港精神衛生中心 / 會診後調配聯</div><h2>藥品調配單</h2><div class="fn-person"><span>'+GameUI.person(session.employee?.name)+'</span><span>'+esc(GameUI.date(27))+'</span></div>'+f.rx.map((r,i)=>'<section class="fn-rx"><b>0'+(i+1)+'</b><div><strong>？？？</strong><small>???</small><p>'+esc(r.dose)+'</p></div><span>× '+r.qty+'</span></section>').join('')+'<div class="fn-sign">'+doctor()+' · 已簽名</div></article>'}
 function render(){
  stopFace();const s=session.state,f=F.init(s);if(view?.type==='confirm')return confirmation();
  if(f.stage==='black'){host().innerHTML='<main class="fn-black"><small>'+esc(GameUI.date(27))+' / 終夜</small><p data-l10n-keep>'+esc(tx(F.blackLines(s,window.L10n?.locale||'zh-Hant')[f.line]))+'</p><button id="fn-advance">繼續</button></main>';$('#fn-advance').onclick=()=>change(()=>F.advance(s));return}
  if(f.stage==='topics'){const choices=F.topics.filter(t=>!f.answers.some(a=>a.topic===t.id));clinic('<small>會診記錄 / '+(f.answers.length?'補充描述':'初次描述')+'</small><h2>'+(f.answers.length?'還有什麼想說？':'最近，什麼最讓你困擾？')+'</h2><div class="fn-choices">'+choices.map(t=>'<button data-topic="'+t.id+'">'+esc(t.label)+'</button>').join('')+'</div>'+(f.answers.length?'<button id="fn-finish-talk" class="fn-primary">先說到這裡</button>':''));host().querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>change(()=>F.chooseTopic(s,b.dataset.topic)));$('#fn-finish-talk')?.addEventListener('click',()=>change(()=>F.buildPrescription(s,session.stock)));return}
  if(f.stage==='branch'){const t=F.topics.find(t=>t.id===f.topic);clinic('<small>會診記錄</small><h2>'+esc(t.prompt)+'</h2><div class="fn-choices">'+t.choices.map(a=>'<button data-answer="'+a.id+'">'+esc(a.text)+'</button>').join('')+'</div>');host().querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>change(()=>F.answer(s,b.dataset.answer)));return}
  if(f.stage==='reply'){clinic('<small>'+doctor()+' / 值班醫師</small><p class="fn-response" data-l10n-keep>'+esc(tx(f.reply))+'</p><div class="fn-choices">'+(f.answers.length<3?'<button id="fn-more">還有一件事。</button>':'')+'<button class="fn-primary" id="fn-rx-next">先說到這裡。</button></div>');$('#fn-more')?.addEventListener('click',()=>change(()=>F.more(s)));$('#fn-rx-next').onclick=()=>change(()=>F.buildPrescription(s,session.stock));return}
  if(f.stage==='prescription'){host().innerHTML=header('終夜 · 調配聯')+'<main class="fn-prescription">'+prescription(f)+'<section class="fn-dialogue"><h2>姓名是你的。</h2><p class="fn-response">最後一張紙沒有遞過玻璃。它一直在你手裡。</p><div class="fn-choices"><button class="fn-primary" id="fn-self-start">回到窗口內側</button></div></section></main>';bindHeader();$('#fn-self-start').onclick=()=>change(()=>F.dispense(s));return}
  if(f.stage==='dispensing')return pharmacy();
  if(f.stage==='complete'){host().innerHTML=header('終夜 · 歸檔')+'<main class="fn-black"><p>交接單已收存。</p><small>你也在這份記錄裡。</small></main>';bindHeader()}
 }
 function pharmacy(){host().innerHTML=header('終夜 · 窗口內側')+'<main class="fn-pharmacy"><section class="fn-own-order">'+prescription(session.state.finalNight)+'<p class="fn-quiet">窗口外沒有下一位。</p></section><section class="fn-stock"><div class="fn-stock-head"><h2>封裝架</h2></div><div class="fn-medicines" id="fn-medicines"></div><section class="fn-tray" id="fn-tray"><div class="tray-label"><b>調配托盤</b></div><div class="fn-tray-items" id="fn-tray-items" tabindex="0" role="region" aria-label="調配托盤"></div></section><button class="fn-primary" id="fn-check-self">封袋 →</button></section></main>';bindHeader();$('#fn-check-self').onclick=()=>{view={type:'confirm'};render()};renderStock();renderTray()}
 function renderStock(){const stock=session.stock,ordered=Campaign.shuffle(stock,Campaign.hash(session.state.seed,'self-rack'));$('#fn-medicines').innerHTML=ordered.map(p=>'<button class="fn-medicine" data-self-sku="'+esc(p.sku)+'"><img src="'+esc(window.PackageArt?.url(p)||p.image)+'" alt="'+esc(p.name)+'"><b>'+esc(p.name)+'</b><span>'+esc(F.dose(p)?.label||'')+'</span></button>').join('');host().querySelectorAll('[data-self-sku]').forEach(b=>{b.oncontextmenu=e=>e.preventDefault();b.onclick=()=>{if(F.take(session.state,b.dataset.selfSku,stock)){MusicDirector.playEffect('take');session.save();renderTray()}}})}
 function renderTray(){const f=session.state.finalNight;window.DeskFeedback?.sync(f.tray);GameUI.paintTray($('#fn-tray-items'),f.tray,key=>session.stock.find(p=>p.sku===key),{doseLabel:p=>F.dose(p)?.label||'',final:true});host().querySelectorAll('[data-self-remove]').forEach(b=>b.onclick=()=>{F.remove(session.state,b.dataset.selfRemove);MusicDirector.playEffect('return');session.save();renderTray()})}
 function confirmation(){const f=session.state.finalNight;host().innerHTML=header('最後核對')+'<main class="fn-confirm">'+prescription(f)+'<section class="fn-dialogue"><h2>這份藥袋交給你。</h2>'+Object.entries(f.tray).map(([k,n])=>{const p=session.stock.find(p=>p.sku===k);return'<p class="fn-summary">'+esc(p.name)+'<br><small>'+esc(F.dose(p)?.label||'')+' × '+n+'</small></p>'}).join('')+(!Object.keys(f.tray).length?'<p>托盤為空。</p>':'')+'<div class="fn-choices"><button id="fn-back-stock">放回，再核對一次</button><button class="fn-primary" id="fn-seal">封存這份調配</button></div></section></main>';bindHeader();$('#fn-back-stock').onclick=()=>{view=null;render()};$('#fn-seal').onclick=()=>complete('dispense')}
 function complete(action){const result=F.finish(session.state,action,session.stock);if(!result)return;view=null;render();session.complete(result)}
 window.addEventListener?.('languagechange',()=>{if(active())render()});
 window.addEventListener?.('nextartready',()=>{if(doctorVisible())room($('#fn-room'))});
 window.FinalNightUI={show,active,hide,pause:pauseFace,setFaceEnabled};
})();
