'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('DesktopBridge',{
 readSave:()=>ipcRenderer.sendSync('save:read'),
 saveState:text=>ipcRenderer.send('save:write',text),
 quit:()=>ipcRenderer.send('window:quit'),
 toggleFullscreen:()=>ipcRenderer.invoke('window:fullscreen'),
 isFullscreen:()=>ipcRenderer.invoke('window:is-fullscreen'),
 openSaveFolder:()=>ipcRenderer.invoke('save:open-folder'),
 ready:status=>ipcRenderer.send('game:ready',status)
});
ipcRenderer.on('desktop:closing',()=>window.dispatchEvent(new Event('desktop-closing')));
ipcRenderer.on('desktop:blur',()=>window.dispatchEvent(new Event('desktop-blur')));
window.addEventListener('error',e=>ipcRenderer.send('game:error',String(e.message).slice(0,500)));
window.addEventListener('unhandledrejection',e=>ipcRenderer.send('game:error',String(e.reason).slice(0,500)));
