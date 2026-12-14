
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile=fs.mkdtempSync(path.join(process.cwd(),'work','chrome0212-'));
const host=spawn(chrome,['--headless=new','--disable-gpu','--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check','--window-size=1920,1080','--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{windowsHide:true,stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn){for(let i=0;i<40;i++){const value=await fn();if(value)return value;await wait(200)}throw Error('Timed out');}
let socket;
(async()=>{
 const f=path.join(profile,'DevToolsActivePort');await until(()=>fs.existsSync(f));
 const port=fs.readFileSync(f,'utf8').split(/\r?\n/)[0];
 const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const target=targets.find(x=>x.type==='page');
 socket=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
 const pending=new Map();let sequence=0;const thrown=[];
 socket.onmessage=e=>{const data=JSON.parse(e.data);if(data.method==='Runtime.exceptionThrown')thrown.push(data.params.exceptionDetails);const reply=pending.get(data.id);if(reply){pending.delete(data.id);if(data.error)reply.reject(Error(data.error.message));else reply.resolve(data.result)}};
 function send(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(pending.delete(id))reject(Error(method+' timed out'))},6500).unref()})}
 async function evalPage(fn){const wrapped=await send('Runtime.evaluate',{expression:'('+String(fn)+')()',returnByValue:true,awaitPromise:true});if(wrapped.exceptionDetails)throw Error(wrapped.exceptionDetails.exception?.description||wrapped.exceptionDetails.text);return wrapped.result.value;}
 await send('Page.enable');await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 const page=pathToFileURL(path.resolve('outputs/精神配平師-0.21.2/dist/index.html')).href;
 await send('Page.navigate',{url:page});await until(()=>evalPage(()=>!!window.NightGame&&document.readyState==='complete'));
 const output=await evalPage(async()=>{
  await Promise.all([DepthArt.ready,NextArt.ready,document.fonts.ready]);
  const $=q=>document.querySelector(q),stock=PACKAGES.filter(p=>p.scope==='core');
  const campaign=Campaign.create(428,CASES,PATIENT_NAME_POOLS,stock);
  const employee={name:'測試員',number:'LG-07-00042',employer:IdentityArt.EMPLOYER,parts:IdentityArt.normalize({})};
  ShiftWork.enable(campaign);
  Campaign.enter(campaign);
  const pt=Campaign.patient(campaign);
  const selected=Object.fromEntries(stock.slice(0,2).map((pack,i)=>[pack.sku,2-i]));
  campaign.timer={patientId:pt.id,remaining:43000};
  campaign.workbench={patientId:pt.id,checks:[],cabinetOpen:true,shelfScroll:0,tray:selected,drawn:{dossier:false,prescription:false}};
  Object.assign(NightGame.slots(),{0:{id:0,campaign,profile:{nickname:employee.name,employee,history:[],unlocked:{}}}});
  NightGame.readSlot(0);
  $('#title-screen').hidden=true;
  $('#game').hidden=false;
  NightGame.start();
  const dossier=$('#dossier'),rx=$('#prescription'),items=$('#tray-items'),tray=items.parentElement;
  const full=dossier.getBoundingClientRect().height>200&&rx.getBoundingClientRect().height>200&&getComputedStyle(dossier).visibility==='visible'&&getComputedStyle(rx).visibility==='visible';
  const current=$('#patient-id').textContent;
  const rows=items.querySelectorAll('.tray-chip');
  const trayRendered=rows.length===2&&[...rows].every(n=>n.querySelector('img')?.naturalWidth&&n.querySelector('b')&&n.querySelector('button'));
  $('#dossier-detail').click();const zoom=$('#modal').open;NightGame.close();
  const text=$('#patient-name').textContent;
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const trayRows=[...items.querySelectorAll('.tray-chip')];
  return {full,current,text,zoom,rows:trayRows.length,images:trayRows.map(n=>n.querySelector('img')?.naturalWidth),trayRendered,background:getComputedStyle(tray).backgroundImage,scrollbar:getComputedStyle(items).scrollbarWidth,heights:trayRows.map(n=>n.getBoundingClientRect().height),box:items.getBoundingClientRect().toJSON()};
 });
 console.log(JSON.stringify({output,thrown}));
 assert.equal(output.full,true);assert.ok(output.current);assert.equal(output.zoom,true);assert.equal(output.rows,2);assert.ok(output.images.every(n=>n>0));assert.match(output.background,/dispensing-tray\.png/);assert.equal(output.scrollbar,'none');
 await until(()=>evalPage(()=>getComputedStyle(document.querySelector('#brand-splash')).display==='none'));
 const shot=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync('work/desk0212-verification.png',Buffer.from(shot.data,'base64'));
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{socket?.close();host.kill();});

