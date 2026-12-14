from pathlib import Path
p=Path('outputs/精神配平師-0.11.0/dist/app.js');s=p.read_text(encoding='utf-8')
s=s.replace('panelReturn=null;','panelReturn=null,slotContext=null;',1)
a=s.index(' function save(){');b=s.index('\n function ',a+2)
s=s[:a]+''' function saveText(){if(s.phase==='playing'&&s.timer.patientId===C.patient(s)?.id)s.workbench={patientId:s.timer.patientId,tray:{...tray},checks:$$('#checklist input:checked').map(i=>i.value),cabinetOpen,shelfScroll:$('#shelves').scrollTop};if(bundle.slots[slot]||profile.employee)SaveSlots.put(bundle,slot,s,profile);try{bundle.settings={options:localStorage.getItem('mental-balance-options-v1'),audio:localStorage.getItem('精神配平師音樂v1')}}catch{}return JSON.stringify(bundle)}
 function save(){const text=saveText();if(D)D.saveState(text);else try{localStorage.setItem(KEY,text)}catch{}}
 async function saveSnapshot(index){
  if(!profile.employee||!Number.isInteger(index)||index<0||index>=SaveSlots.COUNT)return false;freeze();const previous=bundle.slots[index];
  try{SaveSlots.snapshot(bundle,index,s,profile);const text=saveText();if(D){const result=await D.commitSave(text);if(!result?.ok)throw Error('Save failed')}else localStorage.setItem(KEY,text);return true}
  catch{bundle.slots[index]=previous;notify('存檔未能寫入，請重試。');return false}
 }
 function beginSlots(){slotContext={title:!$('#title-screen').hidden,ending:!$('#ending-screen').hidden,final:FinalNightUI.active(),paused,back:returnForPanel(mode)};freeze();if(!slotContext.title){paused=true;FinalNightUI.pause(true);MusicDirector.setPaused(true)}}
 function endSlots(){const from=slotContext||{title:true};slotContext=null;rawClose();if(from.title||!profile.employee)return TitleMenu.show();if(from.final){paused=from.paused;FinalNightUI.pause(false);MusicDirector.setScene('selfNight');MusicDirector.setPaused(false);return}if(from.ending||s.ending)return showEnding();paused=from.paused;if(paused)return pausePanel();if(from.back)return from.back();resumeClock();syncLock()}
 function readSlot(index){if(!Number.isInteger(index)||index<0||index>=SaveSlots.COUNT||!bundle.slots[index])return false;freeze();FinalNightUI.hide();load(index);slotContext=null;rawClose();resetWorkbench(true);save();return true}
''' + s[b:]
s=s.replace("if(mode==='options')return endSettings();","if(mode==='slots')return endSlots();if(mode==='options')return endSettings();")
s=s.replace("!['info','pause','options'].includes(mode)","!['info','pause','options','slots'].includes(mode)")
s=s.replace('renderCabinet();render()}','renderCabinet();render();if(w)$(\'#shelves\').scrollTop=Number(w.shelfScroll)||0}',1)
s=s.replace('<button class="secondary" id="pause-options">選項</button>','<button class="secondary" id="pause-slots">存檔／讀檔</button><button class="secondary" id="pause-options">選項</button>')
s=s.replace("$('#pause-options').onclick=()=>TitleMenu.settings();","$('#pause-slots').onclick=()=>TitleMenu.slots();$('#pause-options').onclick=()=>TitleMenu.settings();")
s=s.replace('window.NightGame={audioScene,start,','window.NightGame={audioScene,start,saveSnapshot,canSnapshot:()=>Boolean(profile.employee),beginSlots,endSlots,readSlot,')
s=s.replace('selectSlot:i=>{freeze();load(i);','selectSlot:i=>{if(!Number.isInteger(i)||i<0||i>=SaveSlots.COUNT)return false;freeze();load(i);')
p.write_text(s,encoding='utf-8');print('Updated game save/load lifecycle')
