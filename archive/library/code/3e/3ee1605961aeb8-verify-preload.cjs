'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function run(initial){const storage=new Map([['other','keep']]),calls=[],listeners={};let exposed;
 const electron={contextBridge:{exposeInMainWorld(name,api){assert.equal(name,'DesktopBridge');exposed=api}},ipcRenderer:{sendSync(k){assert.equal(k,'save:read');return initial},send(...v){calls.push(v)},invoke(...v){calls.push(v);return Promise.resolve(false)},on(k,fn){listeners[k]=fn}}};
 const window={addEventListener(){},dispatchEvent(){}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/desktop/preload.cjs','utf8'),{require:n=>{assert.equal(n,'electron');return electron},window,localStorage:{setItem:(k,v)=>storage.set(k,v)},Event:class{}},{filename:'preload.cjs'});
 return {storage,calls,api:exposed,listeners};
}
const text=JSON.stringify({settings:{options:'{"font":"CRT"}',audio:'{"ambientVolume":0.41}',unexpected:'do not restore'}}),test=run(text);
assert.equal(test.api.readSave(),text);assert.equal(test.storage.get('mental-balance-options-v1'),'{"font":"CRT"}');assert.equal(test.storage.get('精神配平師音樂v1'),'{"ambientVolume":0.41}');assert.equal(test.storage.get('other'),'keep');assert.equal(test.storage.has('unexpected'),false);
test.api.saveState('snapshot');assert.deepEqual(test.calls[0],['save:write','snapshot']);test.api.quit();assert.deepEqual(test.calls[1],['window:quit']);
test.api.commitSave('manual snapshot');assert.deepEqual(test.calls[2],['save:commit','manual snapshot']);
assert.ok(test.listeners['desktop:closing']);assert.ok(test.listeners['desktop:blur']);assert.ok(run('broken').api);assert.ok(run(null).api);
console.log('PASS preload: early settings restore, storage allowlist, immutable initial snapshot, narrow save/quit bridge and malformed-save fallback.');
