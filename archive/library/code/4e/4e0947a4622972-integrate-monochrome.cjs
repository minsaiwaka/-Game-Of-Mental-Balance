const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const root=path.resolve(__dirname,'../outputs/night-window'),file=path.join(root,'dist/app.js');let s=fs.readFileSync(file,'utf8');
const start=s.indexOf(' function beep('),end=s.indexOf(' function freeze()');if(start<0||end<0)throw Error('Audio replacement boundaries missing');
s=s.slice(0,start)+` function beep(){}
 async function toggleSound(){const enabled=!MusicDirector.getSettings().enabled;MusicDirector.setEnabled(enabled);if(enabled){const ok=await MusicDirector.unlock();$('#sound-btn').dataset.audioState=ok?'running':'locked'}$('#sound-btn').textContent='音樂 '+(enabled?'開':'關');$('#sound-btn').setAttribute('aria-pressed',String(enabled))}
`+s.slice(end);
s=s.replace("deadline=Date.now()+s.timer.remaining;Scene.pause(false);tick()","deadline=Date.now()+s.timer.remaining;Scene.pause(false);MusicDirector.setPaused(false);tick()");
s=s.replace("function render(){\n", "function render(){\n  MusicDirector.setScene(s.ending||(s.chapter%2?'night':'day'));\n");
s=s.replace("function intro(){freeze();", "function intro(){freeze();MusicDirector.setPaused(false);");
s=s.replace("function showEnding(){\n  freeze();", "function showEnding(){\n  freeze();MusicDirector.setPaused(false);MusicDirector.setScene(s.ending||C.ending(s));");
s=s.replace("if(s.phase!=='playing')return intro();freeze();open", "if(s.phase!=='playing')return intro();freeze();MusicDirector.setPaused(true);open");
s=s.replace("window.NightGame={start,", "window.NightGame={audioScene:()=>s.ending||(s.chapter%2?'night':'day'),start,");
s=s.replaceAll('夜班藥窗','精神配平師').replaceAll('NIGHT DISPENSARY','MENTAL BALANCE');
s=s.replace('你沒有留下調配差錯，但本輪的服務覆蓋與照護銜接仍有缺口。其他窗口接手了未接診者，這些人不被直接計為受到傷害。','你沒有留下調配差錯。報表的空格同樣整齊；沒有寫進去的，是交給其他窗口的工作。沒接診的人仍有人接手，缺口也依舊是缺口。');
s=s.replace('這份結算記錄的是尚未完成的工作，不是對一個人的道德判決。留下可追蹤的記錄，接受支持，再補上那些缺口。','系統沒有替你判定一生，它只把缺口留在下一頁。沒有一張表格會替另一扇窗口加班。你把記錄留下，這次沒有把空白解釋成平靜。');
new vm.Script(s);fs.writeFileSync(file,s);
let scene=fs.readFileSync(path.join(root,'dist/scene.js'),'utf8');scene=scene.replace('if(ts-last>100){draw(ts);','if(!paused&&ts-last>100){draw(ts);').replace('pause(v){paused=v}','pause(v){paused=v;if(v)draw()}');fs.writeFileSync(path.join(root,'dist/scene.js'),scene);
let menu=fs.readFileSync(path.join(root,'dist/menu.js'),'utf8');menu=menu.replace("document.addEventListener('fullscreenchange',fit);", "$('#modal').addEventListener('close',()=>{if(!title.hidden){M.setScene('menu');M.setPaused(false)}});document.addEventListener('fullscreenchange',fit);");fs.writeFileSync(path.join(root,'dist/menu.js'),menu);
console.log('Monochrome stage and seven-scene audio integrated.');
