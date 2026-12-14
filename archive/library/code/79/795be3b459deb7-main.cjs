'use strict';
const {app,BrowserWindow,Menu,ipcMain,shell,screen,dialog}=require('electron'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url'),SaveStore=require('./save-store.cjs');
const verify=process.argv.includes('--verify'),qaDirectory=process.env.MENTAL_BALANCE_QA_DATA,errors=[];
app.setName('精神配平師');app.setAppUserModelId('org.mentalbalance.game');
app.setPath('userData',(verify||process.argv.includes('--qa-ui'))&&qaDirectory?qaDirectory:path.join(app.getPath('appData'),'精神配平師'));
let win,store,closing=false,verifyTimer,verified=false;
function reportSaveError(error){errors.push('save: '+error.message);if(win&&!win.isDestroyed())win.webContents.send('save:error',{message:'存檔未能寫入，請重試。',code:String(error.code||'WRITE_FAILED').slice(0,40)})}
function reportSaveRecovered(){if(win&&!win.isDestroyed())win.webContents.send('save:recovered')}
function writeVerification(status){if(!verify||verified)return;verified=true;clearTimeout(verifyTimer);const file=process.env.MENTAL_BALANCE_QA_OUTPUT||path.join(os.tmpdir(),'mental-balance-verification.json');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify({status:errors.length?'failed':status,version:app.getVersion(),packaged:app.isPackaged,electron:process.versions.electron,platform:process.platform,errors,...win?.verificationStatus},null,2));store?.flush();app.exit(errors.length||status!=='passed'?1:0)}
if(!verify&&!app.requestSingleInstanceLock()){app.quit()}else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
 app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);store=new SaveStore(app.getPath('userData'),{onError:reportSaveError,onRecovered:reportSaveRecovered});const area=screen.getPrimaryDisplay().workAreaSize,scale=Math.min(1,(area.width-48)/1920,(area.height-72)/1080);
  win=new BrowserWindow({width:Math.round(1920*scale),height:Math.round(1080*scale),useContentSize:true,minWidth:960,minHeight:540,title:'精神配平師',backgroundColor:'#000000',show:false,autoHideMenuBar:true,titleBarStyle:'hidden',titleBarOverlay:{color:'#14252b',symbolColor:'#e2efe7',height:34},icon:path.join(__dirname,'icon.png'),webPreferences:{additionalArguments:process.argv.includes('--qa-ui')&&qaDirectory?['--mental-balance-qa-audio']:[],preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,devTools:false,spellcheck:false,autoplayPolicy:'no-user-gesture-required'}});
  const index=path.join(__dirname,'../dist/index.html'),allowedURL=pathToFileURL(index).href;
  win.webContents.setWindowOpenHandler(({url})=>{try{const target=new URL(url);if(target.protocol==='https:')shell.openExternal(url)}catch{}return{action:'deny'}});
  win.webContents.on('will-navigate',(event,url)=>{if(url!==allowedURL)event.preventDefault()});
  win.webContents.session.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
  win.webContents.on('render-process-gone',(_event,details)=>{errors.push('renderer: '+details.reason+' / '+details.exitCode);if(verify)writeVerification('failed');else{dialog.showErrorBox('精神配平師','遊戲畫面未能啟動。\n'+details.reason+' / '+details.exitCode);app.exit(1)}});
  win.webContents.on('did-fail-load',(_event,code,description)=>{errors.push('load: '+code+' '+description);if(verify)writeVerification('failed')});
  win.once('ready-to-show',()=>{if(!verify)win.show()});win.on('blur',()=>{if(!closing)win.webContents.send('desktop:blur')});
  win.on('close',event=>{if(!verify&&!closing){event.preventDefault();closing=true;win.webContents.send('desktop:closing');setTimeout(()=>{try{store.flush()}catch(error){errors.push('save: '+error.message)}finally{win.destroy();app.quit()}},300)}});
  ipcMain.on('save:read',event=>{event.returnValue=store.read()});ipcMain.on('save:write',(_event,text)=>{try{if(store.queue(text)===false){const error=Error('Save data was rejected');error.code='INVALID_SAVE';store.lastError=error;reportSaveError(error)}}catch(error){reportSaveError(error)}});
  ipcMain.handle('save:commit',(_event,text)=>{try{return{ok:store.commit(text)}}catch(error){reportSaveError(error);return{ok:false}}});
  ipcMain.on('window:quit',()=>win.close());ipcMain.handle('window:fullscreen',()=>{win.setFullScreen(!win.isFullScreen());return win.isFullScreen()});ipcMain.handle('window:is-fullscreen',()=>win.isFullScreen());ipcMain.handle('save:open-folder',()=>shell.openPath(app.getPath('userData')));
  if(process.argv.includes('--qa-ui')&&qaDirectory)ipcMain.on('audio:status',(_event,status)=>{try{const file=path.join(app.getPath('userData'),'audio-status.jsonl');if(status&&typeof status==='object')fs.appendFileSync(file,JSON.stringify({at:new Date().toISOString(),...status}).slice(0,3000)+'\n')}catch(error){errors.push('diagnostic audio: '+error.message)}});
  ipcMain.on('game:error',(_event,message)=>errors.push(String(message).slice(0,500)));
  ipcMain.on('game:ready',(_event,status)=>{win.verificationStatus={...status,sandboxed:win.webContents.getLastWebPreferences().sandbox};if(verify){if(!status?.loaded||status.medicines!=='50')errors.push('Incomplete renderer');setTimeout(()=>writeVerification('passed'),500)}else try{fs.writeFileSync(path.join(app.getPath('userData'),'startup-status.json'),JSON.stringify({timestamp:new Date().toISOString(),...win.verificationStatus},null,2))}catch(error){errors.push('diagnostic startup: '+error.message)}});
  if(verify)verifyTimer=setTimeout(()=>{errors.push('Renderer did not become ready');writeVerification('failed')},30000);
  return win.loadFile(index);
 }).catch(error=>{errors.push('startup: '+error.message);if(verify)writeVerification('failed');else{dialog.showErrorBox('精神配平師','遊戲未能啟動。\n'+String(error.message).slice(0,300));app.exit(1)}});
 app.on('window-all-closed',()=>app.quit());app.on('before-quit',()=>{try{store?.flush()}catch{}});
}
