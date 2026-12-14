'use strict';
const {contextBridge,ipcRenderer}=require('electron');
const audioQA=typeof process!=='undefined'&&process.argv.includes('--mental-balance-qa-audio');
const initialSave=ipcRenderer.sendSync('save:read');
try{const saved=JSON.parse(initialSave);for(const [field,key]of [['options','mental-balance-options-v1'],['audio','精神配平師音樂v1']])if(typeof saved?.settings?.[field]==='string')localStorage.setItem(key,saved.settings[field])}catch{}
contextBridge.exposeInMainWorld('DesktopBridge',{
 nativeAudio:true,
 audioQA,
 audioStatus:status=>ipcRenderer.send('audio:status',status),
 readSave:()=>initialSave,
 saveState:text=>ipcRenderer.send('save:write',text),
 commitSave:text=>ipcRenderer.invoke('save:commit',text),
 quit:()=>ipcRenderer.send('window:quit'),
 toggleFullscreen:()=>ipcRenderer.invoke('window:fullscreen'),
 isFullscreen:()=>ipcRenderer.invoke('window:is-fullscreen'),
 openSaveFolder:()=>ipcRenderer.invoke('save:open-folder'),
 ready:status=>ipcRenderer.send('game:ready',status)
});
ipcRenderer.on('save:recovered',()=>window.dispatchEvent(new Event('desktop-save-recovered')));
ipcRenderer.on('save:error',(_event,status)=>{if(status&&typeof status.message==='string'&&status.message.length<=200)window.dispatchEvent(new CustomEvent('desktop-save-error',{detail:{message:status.message,code:String(status.code||'WRITE_FAILED').slice(0,40)}}))});
ipcRenderer.on('desktop:closing',()=>window.dispatchEvent(new Event('desktop-closing')));
ipcRenderer.on('desktop:blur',()=>window.dispatchEvent(new Event('desktop-blur')));
window.addEventListener('error',e=>ipcRenderer.send('game:error',String(e.message).slice(0,500)));
window.addEventListener('unhandledrejection',e=>ipcRenderer.send('game:error',String(e.reason).slice(0,500)));
