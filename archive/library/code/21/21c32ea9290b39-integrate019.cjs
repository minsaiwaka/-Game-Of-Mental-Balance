'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../outputs/精神配平師-0.19.0'),dir=path.join(root,'dist');
const edit=(base,file,fn)=>{const p=path.join(base,file);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))};
function replace(s,a,b){assert.ok(s.includes(a),a.slice(0,160));return s.replace(a,b)}
for(const f of ['package.json','build-desktop.cjs','verify-desktop.cjs','desktop/PortableLauncher.cs','dist/menu.js','dist/index.html'])edit(root,f,s=>s.replaceAll('0.18.0','0.19.0'));
edit(dir,'index.html',s=>{
 s=replace(s,'<link rel="stylesheet" href="paper-dock.css">','<link rel="stylesheet" href="paper-dock.css"><link rel="stylesheet" href="depth.css">');
 s=replace(s,'<script src="scene.js">','<script src="low-poly.js"></script><script src="depth-art.js"></script><script src="service-hall.js"></script><script src="scene.js">');
 s=s.replace('黑白像素醫院玻璃窗口，一位患者站在窗口外','藥房窗口與候診走廊');
 s=s.replace('<p>進度已保存在本機。你可以關閉此分頁。</p>','');
 s=s.replace('<span hidden></span></div>\n <section class="workspace">','<span hidden></span></div>\n <section class="workspace">');
 return s;
});
edit(dir,'id-portrait.js',s=>replace(s,' function paint(canvas,input,options={}){',' function paint(canvas,input,options={}){\n  if(root.LowPoly)return root.LowPoly.paint(canvas,input,options);'));
edit(dir,'scene.js',s=>{
 s=replace(s,'  if(window.NextArt?.scene(ctx,w,h,night)){',`  const art=window.DepthArt;
  if(art?.scene(ctx,w,h,night,reduce)){
   if(!reduce)art.tear(ctx,w,h,night);
   if(present){
    const offset=typeof patientIndex==='number'?patientIndex:0;
    if(!night)window.LowPoly.person(ctx,231,68,.58,offset+73,posture(offset+73,elapsed));
    window.LowPoly.person(ctx,372,1,1.37,patientIndex,posture(patientIndex,elapsed,true));
   }
   art.foreground(ctx,w,h,night);
   ctx.restore();return;
  }
  if(window.NextArt?.scene(ctx,w,h,night)){`);
 const anchor=" window.addEventListener?.('nextartready',()=>draw());";
 return replace(s,anchor,anchor+`
 window.addEventListener?.('depthready',()=>draw());
 canvas.parentElement?.addEventListener('pointermove',event=>{
  const rect=canvas.getBoundingClientRect();
  if(rect.width&&rect.height)window.DepthArt?.aim((event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1)
 });
 canvas.parentElement?.addEventListener('pointerleave',()=>window.DepthArt?.aim());`);
});
edit(dir,'final-night-ui.js',s=>{
 const a=s.indexOf(' function drawDoctor('),b=s.indexOf('\n function faceLoop(',a);
 assert.ok(a>=0&&b>a);
 s=s.slice(0,a)+` function drawDoctor(canvas){
  if(!portrait){portrait=document.createElement('canvas');portrait.width=128;portrait.height=160}
  const state=session.state,f=state.finalNight,ms=faceEnabled?f.faceElapsed*(reduced?.85:1):0,c=canvas.getContext('2d');
  if(window.LowPoly&&window.DepthArt?.clinic(canvas)){
   const cycle=ClinicFace.frame(state.seed,ms),phase=ms%ClinicFace.CYCLE;
   const face=cycle.fault&&!reduced?((cycle.to+11)%48):phase>=2200&&phase<3850?(cycle.to+1)%48:0;
   const pose={nod:faceEnabled?Math.round(Math.sin(ms*.0017)*1.6):0,blink:faceEnabled&&ms%4600>4210};
   window.LowPoly.paint(portrait,ClinicFace.parts(state.seed,face,f.doctorAvatar),{transparent:true,pose});
   c.imageSmoothingEnabled=true;c.drawImage(portrait,168,94,225,285);
   window.DepthArt.deskEdge(c);return;
  }
  ClinicFace.paint(portrait,state.seed,ms,{glitch:!reduced&&faceEnabled,avatar:f.doctorAvatar});
  c.imageSmoothingEnabled=false;c.drawImage(portrait,214,128,160,200);
 }`+s.slice(b);
 s=replace(s,'canvas.width=560;canvas.height=480;if(window.NextArt?.clinic(canvas,doctor))','canvas.width=560;canvas.height=480;if(window.DepthArt?.clinic(canvas)){if(doctor)drawDoctor(canvas);return}if(window.NextArt?.clinic(canvas,doctor))');
 s=replace(s,"table=window.CaseThreadUI?.form(window.CaseThread.terminalSlip?.(session.state,lang));content=(table||", "table=window.CaseThreadUI?.form(window.CaseThread.terminalSlip?.(session.state,lang)),echo=window.ServiceHall?.echo(session.state,lang);content=(table||");
 return replace(s,"esc(trace.paragraphs?.at(-1)||'')+'</p></aside>')+content;","esc(trace.paragraphs?.at(-1)||'')+'</p></aside>')+(echo?'<p class=\"fn-route-echo\" data-l10n-keep>'+esc(echo.label+' · '+echo.recordId)+'</p>':'')+content;");
});
edit(dir,'app.js',s=>{
 const a="function wallClock(){PixelArt.clock($('#wall-clock'),C.shiftClock(s,remaining()).preciseMinutes)}";
 s=replace(s,a,"function wallClock(){const minute=C.shiftClock(s,remaining()).preciseMinutes;if(window.DepthArt?.active())window.DepthArt.clock($('#wall-clock'),minute);else PixelArt.clock($('#wall-clock'),minute)}");
 s=replace(s,"'info','pause','options','slots'].includes(mode);if(!modal.open)", "'info','pause','options','slots','service-hall'].includes(mode);if(!modal.open)");
 s=replace(s," function close(){if(mode==='slots')"," function close(){if(mode==='service-hall'){rawClose();return intro()}if(mode==='slots')");
 const before="<span>'+GameUI.person(profile.nickname,'')+'</span><span>候診序號";
 s=replace(s,before,"<span>'+GameUI.person(profile.nickname,'')+'</span><span>候診序號");
 s=replace(s,"<button class=\"secondary\" id=\"intro-title\">返回標題</button><button class=\"primary\" id=\"begin-chapter\">", "<button class=\"secondary\" id=\"intro-title\">返回標題</button>'+(window.ServiceHall?.available(s)?'<button class=\"secondary\" id=\"intro-hall\">側廊</button>':'')+'<button class=\"primary\" id=\"begin-chapter\">");
 s=replace(s,"$('#intro-title').onclick=()=>TitleMenu.show();$('#begin-chapter')","$('#intro-title').onclick=()=>TitleMenu.show();const hall=$('#intro-hall');if(hall)hall.onclick=()=>window.ServiceHall.show({state:s,open,save,back:()=>{rawClose();intro()}});$('#begin-chapter')");
 return s.replace('發藥前請完成三項核對標記。','發藥前請完成三項核對標記。');
});
edit(dir,'desk-feedback.js',s=>replace(s,'tray[card.dataset.sku]','tray[card.dataset.sku??card.dataset.selfSku]'));
edit(dir,'locale-data.js',s=>s+'\nObject.assign(window.LOCALE_DATA.en,{"側廊":"Service hall","藥房窗口與候診走廊":"Dispensing window and waiting corridor"});\nObject.assign(window.LOCALE_DATA.ja,{"側廊":"業務通路","藥房窗口與候診走廊":"受薬窓口と待合通路"});\n');
const build=fs.readFileSync(path.join(__dirname,'build0180.cjs'),'utf8').replaceAll('0.18.0','0.19.0').replaceAll('0180','0190').replace(/features:\[[^\]]*\]/,"features:['millennial 2.5D art','articulated low-poly character meshes','dual-route corridor','story handoff and compact desk']");
fs.writeFileSync(path.join(__dirname,'build0190.cjs'),build);
