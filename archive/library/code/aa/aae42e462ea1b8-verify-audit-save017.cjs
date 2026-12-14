'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),G=require('./test-support/game.cjs'),Slots=require('./dist/save-slots.js'),Store=require('./desktop/save-store.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
const make=name=>{const b=Slots.migrate(null);Slots.put(b,0,G.make(42),{nickname:name,unlocked:{},history:[]});return b};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 const dir=path.join(__dirname,'work/audit-save017-'+Date.now()),errors=[],uncaught=[],recoveries=[],store=new Store(dir,{onError:error=>errors.push(error),onRecovered:()=>recoveries.push('saved')}),original=JSON.stringify(make('baseline'));
 assert.ok(store.queue(original));store.flush();
 const newer=make('unsaved working progress'),newText=JSON.stringify(newer),realRename=fs.renameSync;
 const fail=(source,target)=>{if(target===store.file){const e=Error('Disk temporarily refuses replacement');e.code='EPERM';throw e}return realRename(source,target)};
 const onUncaught=error=>uncaught.push(error);process.on('uncaughtException',onUncaught);fs.renameSync=fail;
 try{assert.ok(store.queue(newText));await wait(300);assert.equal(uncaught.length,0,'Automatic disk failure must not escape the scheduled callback');assert.equal(errors.length,1,'Automatic save failure must reach its host callback');assert.equal(errors[0].code,'EPERM');assert.equal(store.pending,newText,'Keep newest unsaved progress available for retry');assert.equal(fs.readFileSync(store.file,'utf8'),original,'Failure must not replace last valid file');
  assert.ok(store.queue(newText));await wait(300);assert.equal(errors.length,1,'Repeated identical failures must not flood the player');
 }finally{fs.renameSync=realRename;process.removeListener('uncaughtException',onUncaught)}
 assert.equal(store.commit(newText),true);assert.equal(store.pending,null);assert.equal(store.lastError,null);assert.equal(recoveries.length,1);assert.equal(JSON.parse(fs.readFileSync(store.file,'utf8')).slots[0].profile.nickname,'unsaved working progress');
 console.log('PASS automatic save disk refusal is contained, reported once, retains memory, preserves disk and can retry.');
 const pending=make('previous pending autosave'),pendingText=JSON.stringify(pending),manual=make('manual snapshot must roll back'),manualText=JSON.stringify(manual);assert.ok(store.queue(pendingText));fs.renameSync=fail;
 try{assert.throws(()=>store.commit(manualText),/temporarily/);assert.equal(store.pending,pendingText,'Failed manual transaction must restore prior pending autosave');assert.equal(JSON.parse(fs.readFileSync(store.file,'utf8')).slots[0].profile.nickname,'unsaved working progress');}finally{fs.renameSync=realRename}
 store.flush();assert.equal(JSON.parse(fs.readFileSync(store.file,'utf8')).slots[0].profile.nickname,'previous pending autosave');assert.equal(store.commit('bad JSON'),false);assert.equal(store.pending,null);assert.equal(recoveries.length,2);assert.equal(store.commit(pendingText),true);assert.equal(recoveries.length,2,'Ordinary writes do not send recovery notifications');
 console.log('PASS failed manual save restores the old pending transaction, so later flush cannot revive a rolled-back snapshot.');
 const events=[],listeners={},api={},electron={contextBridge:{exposeInMainWorld(_name,value){Object.assign(api,value)}},ipcRenderer:{sendSync(){return null},send(){},invoke(){return Promise.resolve({ok:true})},on(name,callback){listeners[name]=callback}}};
 const window={addEventListener(){},dispatchEvent:event=>events.push(event)},Event=class{constructor(type){this.type=type}},CustomEvent=class extends Event{constructor(type,opts){super(type);this.detail=opts.detail}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'desktop/preload.cjs'),'utf8'),{require:name=>{assert.equal(name,'electron');return electron},window,localStorage:{setItem(){}},Event,CustomEvent});
 assert.equal(typeof listeners['save:error'],'function');listeners['save:error']({}, {message:'存檔未能寫入，請重試。',code:'EPERM'});assert.equal(events.at(-1).type,'desktop-save-error');assert.equal(events.at(-1).detail.code,'EPERM');assert.ok(events.at(-1).detail.message);listeners['save:error']({},null);assert.equal(events.length,1,'Ignore malformed host feedback');listeners['save:recovered']({});assert.equal(events.at(-1).type,'desktop-save-recovered');
 const main=fs.readFileSync(path.join(__dirname,'desktop/main.cjs'),'utf8');assert.ok(main.includes('store.commit(text)'));assert.ok(/onError/.test(main)&&/save:error/.test(main));
 console.log('PASS native auto-save failure is bridged as a bounded player-visible event; malformed feedback is ignored.');
 const startup=[],boot={app:{setName(){},setAppUserModelId(){},setPath(){},getPath(){return path.join(dir,'blocked')},requestSingleInstanceLock(){return true},on(){},whenReady(){return Promise.resolve()},exit(code){startup.push(['exit',code])}},Menu:{setApplicationMenu(){}},dialog:{showErrorBox(title,message){startup.push(['dialog',title,message])}}};
 class RefusedStore{constructor(){const error=Error('Unable to create data directory');error.code='EACCES';throw error}}
 vm.runInNewContext(main,{require:name=>name==='electron'?boot:name==='./save-store.cjs'?RefusedStore:require(name),process:{argv:['game.exe'],env:{},versions:{},platform:'win32'},__dirname:path.join(__dirname,'desktop'),setTimeout,clearTimeout});await wait(20);
 assert.equal(startup[0][0],'dialog');assert.match(startup[0][2],/Unable to create data directory/);assert.deepEqual(startup[1],['exit',1]);
 console.log('PASS a refused save-directory startup reports its cause and exits, rather than leaving an invisible process.');
 const hostHandlers={},hostSent=[],hostExits=[];let hostQueueResult=false,hostStore;
 class HostStore{constructor(){hostStore=this}queue(){return hostQueueResult}read(){return null}flush(){}commit(){return true}}
 class HostWindow{constructor(){this.webContents={setWindowOpenHandler(){},on(){},session:{setPermissionRequestHandler(){}},send:(...args)=>hostSent.push(args),getLastWebPreferences(){return{sandbox:true}}}}once(){}on(){}isDestroyed(){return false}loadFile(){return Promise.resolve()}}
 const host={app:{setName(){},setAppUserModelId(){},setPath(){},getPath(){return dir},requestSingleInstanceLock(){return true},on(){},whenReady(){return Promise.resolve()},exit(code){hostExits.push(code)}},BrowserWindow:HostWindow,Menu:{setApplicationMenu(){}},screen:{getPrimaryDisplay(){return{workAreaSize:{width:1920,height:1080}}}},ipcMain:{on(name,fn){hostHandlers[name]=fn},handle(name,fn){hostHandlers[name]=fn}},dialog:{showErrorBox(){throw Error('Diagnostic refusal must not display startup-failure dialog')}}};
 const deniedFS={...fs,writeFileSync(){throw Error('Diagnostics directory is read only')},appendFileSync(){throw Error('Diagnostics append refused')}};
 const runtime={require:name=>name==='electron'?host:name==='./save-store.cjs'?HostStore:name==='node:fs'?deniedFS:require(name),process:{argv:['game.exe','--qa-ui'],env:{MENTAL_BALANCE_QA_DATA:dir},versions:{},platform:'win32'},__dirname:path.join(__dirname,'desktop'),setTimeout,clearTimeout};
 vm.runInNewContext(main+';this.auditErrors=errors;',runtime);await wait(20);assert.equal(typeof hostHandlers['game:ready'],'function');assert.doesNotThrow(()=>hostHandlers['game:ready']({}, {loaded:true,medicines:'50'}));assert.doesNotThrow(()=>hostHandlers['audio:status']({}, {scene:'day'}));assert.equal(hostExits.length,0);assert.equal(runtime.auditErrors.filter(x=>x.startsWith('diagnostic ')).length,2);assert.equal(hostSent.length,0,'Diagnostic failure is not a player-save failure');
 hostHandlers['save:write']({},'invalid');assert.equal(hostSent.at(-1)[0],'save:error');assert.equal(hostSent.at(-1)[1].code,'INVALID_SAVE');assert.equal(hostStore.lastError.code,'INVALID_SAVE');const count=hostSent.length;hostQueueResult=undefined;hostHandlers['save:write']({},'stub');assert.equal(hostSent.length,count,'Only strict false is a rejected queue');
 console.log('PASS noncritical startup/audio diagnostics cannot crash normal play; rejected autosaves notify instead of silently dropping data.');


})().catch(error=>{console.error(error);process.exitCode=1});
