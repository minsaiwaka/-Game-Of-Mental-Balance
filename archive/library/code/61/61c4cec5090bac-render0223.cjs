'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'outputs/精神配平師-0.22.3/dist'),qa=path.join(__dirname,'render0223');
const original=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const html=(qaMode)=>original.replace('<head>','<head><base href="'+pathToFileURL(dist+path.sep).href+'"><script>window.__issues=[];window.addEventListener("error",e=>__issues.push(e.message||e.target.src||e.target.href),true);window.addEventListener("unhandledrejection",e=>__issues.push(String(e.reason)));</script>').replace('</body>',`<script>
(async()=>{
 const mode=${JSON.stringify(qaMode)}, checks={},q=selector=>document.querySelector(selector),click=s=>q(s).click();
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 function assert(ok,text){if(!ok)throw Error(text)}
 function result(value){const p=document.createElement('meta');p.id='qa-result';p.content=JSON.stringify(value);document.head.append(p)}
 const images=(canvas)=>canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
 const hash=canvas=>{let h=2166136261;for(const v of images(canvas))h=Math.imul(h^v,16777619);return h>>>0};
 const ink=d=>{
  const n={black:0,white:0,clear:0,colored:0};
  for(let i=0;i<d.length;i+=4){
   const r=d[i],g=d[i+1],b=d[i+2],a=d[i+3];
   if(!a)n.clear++;
   else if(r===0&&g===0&&b===0)n.black++;
   else if(r===255&&g===255&&b===255)n.white++;
   else n.colored++;
  }
  return n;
 };
 const twoTone=(d,transparent=true)=>{const n=ink(d);return n.black>200&&n.white>200&&(!transparent||n.clear>500)&&n.colored===0};
 try{
  while(!window.BrandSplash||BrandSplash.active)await wait(125);
  await DepthArt.ready;
  assert(!window.CharacterArt&&!window.LowPoly&&!window.PaintedPortraits,'Original portrait renderer only');
  click('#title-start');
  assert(q('#identity-canvas').width===320,'Editor missing');
  const input=q('#nickname-input');input.value='測試員';input.dispatchEvent(new Event('input'));
  assert(q('#identity-proof-name').textContent==='測試員','Employee proof on entry');
  const photo=()=>q('#identity-canvas');
  assert(twoTone(images(photo())),'Employee sprite should be black and white with transparent edges');
  const registered=q('.identity-proof'),frame=q('#modal');
  assert(getComputedStyle(q('.employee-editor')).backgroundImage==='none','No console texture');
  assert(getComputedStyle(registered).backgroundColor==='rgb(255, 255, 255)','White proof paper');
  assert(getComputedStyle(frame).backgroundColor==='rgb(0, 0, 0)','Black editor frame');
  assert(getComputedStyle(q('[data-part]')).backgroundImage==='none','No textured keycaps');
  if(mode==='01-employee-editor'){
   let previous=hash(photo());
   for(const field of IdentityArt.FIELDS){
    click('[data-part="'+field+'"][data-step="1"]');
    const next=hash(photo());assert(next!==previous,'Live picture control '+field);previous=next;
   }
   click('[data-part="outfit"][data-step="-1"]');
   click('[data-camera="-1"]');const turn=hash(photo());
   click('[data-camera="0"]');assert(hash(photo())!==turn,'Front/turned frames must differ');
   const front=hash(photo());
   click('[name="gender"][value="1"]');assert(hash(photo())!==front,'Female profile must differ');
   assert(twoTone(images(photo())),'Female black/white asset');
   result({pass:true,checks,errors:__issues});return;
  }
  for(const species of ['cat','dog','human']){
   const select=q('#identity-species');select.value=species;select.dispatchEvent(new Event('change'));
   if(species!=='human'){
    let prior=hash(photo());
    click('[data-breed="6"]');
    assert(prior!==hash(photo()),'Breed must replace the sprite');
    assert(twoTone(images(photo())),'Animal must be black-white with transparent edges');
    if(mode==='01-'+species){result({pass:true,checks,errors:__issues});return}
   }
  }
  q('#employee-form').requestSubmit();click('#employee-issue');
  for(let i=0;i<7;i++)click('#onboarding-next');
  assert(q('.hospital-plate'),'Hospital omitted the scene layer');
  await Promise.all(['reception','canteen','terrace','records','ward'].map(site=>new Promise((resolve,reject)=>{
   const image=new Image();image.onload=resolve;image.onerror=reject;image.src='assets/hospital/'+site+'.png';
  })));
  checks.rooms=[];
  for(const site of ['reception','canteen','terrace','records','ward']){
   click('[data-hospital-site="'+site+'"]');
   const plate=q('.hospital-plate');
   while(!plate.complete)await wait(30);
   assert(plate.naturalWidth>256&&plate.getBoundingClientRect().width>900&&plate.src.endsWith('/'+site+'.png'),'Different and visible stage '+site);
   assert(getComputedStyle(q('.hospital-caption h2')).color==='rgb(240, 244, 237)','Legible room name');
   checks.rooms.push(site);
  }
  if(mode==='02-ward'){result({pass:true,checks,errors:__issues});return}
  click('[data-hospital-site="reception"]');
  click('[data-hospital-action="sign"]');
  click('#hospital-finish');
  click('#begin-chapter');
  await wait(750);
  NightGame.suspend();
  assert(q('#patient-name').textContent,'Name missing');
  const scene=q('#scene').getContext('2d');
  const waiting=scene.getImageData(405,380,220,300).data;
  let pale=0;for(let i=0;i<waiting.length;i+=4)if(waiting[i]>196&&waiting[i+1]>196&&waiting[i+2]>196)pale++;
  checks.window={patient:ink(scene.getImageData(920,125,385,535).data),waiting:pale,room:ink(scene.getImageData(1305,90,360,560).data)};
  assert(checks.window.patient.white>9000&&checks.window.waiting>600,'Both patients need visible face pixels: '+JSON.stringify(checks.window));
  assert(checks.window.room.colored>90000,'Scene still has color');
  checks.portrait=ink(images(q('#portrait')));
  assert(twoTone(images(q('#portrait')),false),'Original portrait expected in case file');
  const cv=document.createElement('canvas');cv.width=128;cv.height=160;
  const sima={npcId:'NPC-SIMA',avatar:72,gender:'男'};
  const simaParts=IdentityArt.patientParts(sima);
  assert(simaParts.hair===8&&simaParts.accessory===1,'Sima still uses fringe and glasses');
  Scene.drawPortrait(cv,72,simaParts);assert(twoTone(images(cv),false),'Sima case file art');
  if(mode==='04-terminal'){
   const state=Campaign.create(21051,CASES);state.chapter=27;
   FinalNightUI.show({state,employee:{name:'測試員'},stock:[],save(){},complete(){},title(){}});
   for(let i=0;i<5&&q('#fn-advance');i++)click('#fn-advance');
   const terminal=q('#fn-room');
   assert(terminal&&q('.fn-room').textContent.includes('王文傑'),'Terminal doctor is missing');
   const frame=ink(images(terminal));
   assert(frame.white>3500&&frame.black>3500&&frame.colored>50000,'Doctor cutout plus colored room');
   ClinicFace.paint(cv,state.seed,0,{transparent:true,avatar:state.finalNight.doctorAvatar});const initial=hash(cv);
   assert(twoTone(images(cv)),'Original doctor asset is black and white with alpha');
   ClinicFace.paint(cv,state.seed,2800,{transparent:true,avatar:state.finalNight.doctorAvatar});
   assert(hash(cv)!==initial,'Doctor face animation still changes');
   FinalNightUI.pause(true);
   checks.terminal=frame;
  }
  assert(__issues.length===0,__issues.join(' | '));
  result({pass:true,checks,errors:__issues});
 }catch(e){result({pass:false,error:e.stack,checks,errors:__issues})}
})();
</script></body>`);
function run(mode){
 return new Promise((resolve,reject)=>{
  const profile=fs.mkdtempSync(path.join(qa,'browser-')),file=path.join(qa,mode+'.html');
  fs.writeFileSync(file,html(mode),'utf8');
  const browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
   '--headless=new','--no-sandbox','--disable-gpu','--disable-background-networking','--no-first-run',
   '--no-default-browser-check','--allow-file-access-from-files','--disable-renderer-backgrounding','--force-device-scale-factor=1',
   '--window-size=1920,1080','--user-data-dir='+profile,'--virtual-time-budget=27000','--dump-dom',
   '--screenshot='+path.join(qa,mode+'.png'),pathToFileURL(file).href
  ],{windowsHide:true,stdio:['ignore','pipe','pipe']});
  let page='',stderr='';
  browser.stdout.on('data',d=>page+=d);
  browser.stderr.on('data',d=>stderr+=d);
  const timer=setTimeout(()=>browser.kill(),45000);
  browser.on('error',reject);
  browser.on('exit',status=>{
   clearTimeout(timer);
   const match=page.match(/<meta id="qa-result" content="([^"]*)">/);
   const details=match?.[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
   if(status!==0||!details){fs.writeFileSync(path.join(qa,mode+'-dump.html'),page);return reject(Error(mode+' incomplete: '+status+' '+stderr.slice(-900)))}
   const outcome=JSON.parse(details);
   if(!outcome.pass||outcome.errors.length)return reject(Error(mode+' '+JSON.stringify(outcome)));
   console.log(mode,JSON.stringify(outcome));resolve();
  });
 });
}
Promise.all((process.argv.slice(2).length?process.argv.slice(2):['01-employee-editor','01-cat','01-dog','02-ward','03-window','04-terminal']).map(run)).catch(e=>{console.error(e);process.exitCode=1});

