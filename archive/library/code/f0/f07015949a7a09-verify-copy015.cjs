'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),G=require('./test-support/game.cjs'),UI=require('./dist/ui-library.js');
const source=fs.readFileSync(path.join(__dirname,'dist/app.js'),'utf8');
function extract(name){const a=source.indexOf(' function '+name+'(');assert.ok(a>=0,name);const b=source.indexOf('\n function ',a+2);return source.slice(a,b<0?source.length:b);}
const nodes=new Map(),get=key=>{if(!nodes.has(key))nodes.set(key,{hidden:false,textContent:'',innerHTML:'',classList:{toggle(){},add(){},remove(){}},setAttribute(){},removeAttribute(){},getContext:()=>({clearRect(){}})});return nodes.get(key);};
let panel='',ending,played=[];const s=G.make(42);G.C.enter(s);const profile={nickname:'測試員',history:[],employee:{name:'測試員'}};
const env={window:{L10n:{locale:'zh-Hant',patientName:value=>value}},L10n:{locale:'zh-Hant'},patientMark:UI.esc,C:G.C,s,profile,GameUI:UI,T:G.T,esc:UI.esc,bySku:new Map(G.stock.map(p=>[p.sku,p])),$:get,$$:()=>[],MusicDirector:{setScene(){},setPaused(){},playEffect(id){played.push(id)}},Scene:{setShift(){},setPresent(){},setPatient(){},drawPortrait(){},pause(){}},audioScene:()=> 'day',renderTray(){},stats(){},syncLock(){},tick(){},open(value){panel=value},close(){},freeze(){},rawClose(){},unlock(){},save(){},paused:false,EndingScreen:{story(value){ending=value}},Narrative:{closing:()=> '留存頁仍在。'},TitleMenu:{show(){}},showRecords(){},endingStats(){}};
vm.createContext(env);vm.runInContext(['render','documentDetails','showEnding'].map(extract).join('\n'),env);
const c=G.C.patient(s);
for(const note of ['按已確認的教學藥品單調配。','僅核對本張已確認的調配單。','本關為已確認的教學組合，非治療建議。','依已確認的教學單據調配封裝藥品。']){
 c.note=note;env.render();assert.equal(get('#rx-note').hidden,true,note);env.documentDetails('prescription');assert.ok(!panel.includes(note),'Enlarged paper repeats routine teaching boilerplate');
}
for(const note of ['醫師簽名欄為空。','本單需附已核對的監測回執。','請核對過敏記錄。','包裝數量欄空白。不要猜測。','指定包裝：利培酮口服液。僅按單核對，不做劑型替換。','調配單姓名：王文傑。請核對身份。']){
 c.note=note;env.render();assert.equal(get('#rx-note').hidden,false,note);env.documentDetails('prescription');assert.ok(panel.includes(note),'An actionable prescription note was hidden');
}
for(const id of ['spring','night','wine','fog']){
 s.ending=id;s.finalNight={result:{score:85,action:'dispense',assessment:{safe:true},verified:false}};env.showEnding();assert.deepEqual(Array.from(ending.paragraphs),[G.T.endings[id].paragraphs[0],G.T.endings[id].paragraphs[1],'留存頁仍在。']);
}
env.queue=[G.T.achievements[0].id];env.showing=false;env.PixelArt={icon(){}};env.requestAnimationFrame=()=>{};env.raiseAchievement=()=>{};env.setTimeout=()=>{};get('#achievement-toast').querySelector=()=>({});vm.runInContext(extract('showAchievement'),env);env.showAchievement();
assert.ok(get('#achievement-toast').innerHTML.includes(UI.esc(G.T.achievements[0].title)));assert.ok(!get('#achievement-toast').innerHTML.includes(UI.esc(G.T.achievements[0].description)));assert.deepEqual(played.slice(-1),['achievement']);
console.log('PASS UI copy: routine teaching notes hidden in normal/detail papers; six actionable issue notes preserved; original ending paragraphs retained without disclaimer appendix; concise achievement notification keeps its sound.');
// Execute the production keyboard registration, including its input-type guard.
let handler;const actions=[],keyDocument={activeElement:{tagName:'DIV'},addEventListener(type,fn){assert.equal(type,'keydown');handler=fn;}},keyGame={hidden:false};
const keyEnv={document:keyDocument,$:()=>keyGame,modal:{open:false},paused:false,close(){actions.push('close')},pause(){actions.push('pause')},documentDetails(kind){actions.push(kind)},commit(kind){actions.push(kind)},refer(){actions.push('refer')},guide(){actions.push('guide')}};
const keyStart=source.indexOf(" document.addEventListener('keydown'"),keyEnd=source.indexOf("\n $('#catalog-count')",keyStart);assert.ok(keyStart>=0&&keyEnd>keyStart);vm.runInNewContext(source.slice(keyStart,keyEnd),keyEnv);
function press(key,extra={}){actions.length=0;let prevented=false;handler({key,...extra,preventDefault(){prevented=true}});return{actions:[...actions],prevented};}
for(const type of ['checkbox','radio']){
 keyDocument.activeElement={tagName:'INPUT',type};assert.deepEqual(press('Escape'),{actions:['pause'],prevented:true});assert.deepEqual(press('1').actions,['dossier']);assert.deepEqual(press('2').actions,['prescription']);
 for(const key of [' ','Tab','Enter'])assert.deepEqual(press(key),{actions:[],prevented:false},type+' '+key+' must retain native behavior');
 for(const modifier of ['ctrlKey','metaKey','altKey'])assert.deepEqual(press('2',{[modifier]:true}),{actions:[],prevented:false});
 keyEnv.modal.open=true;assert.deepEqual(press('Escape'),{actions:['close'],prevented:true});keyEnv.modal.open=false;
}
for(const focused of [{tagName:'INPUT',type:'text'},{tagName:'INPUT',type:'number'},{tagName:'INPUT',type:'range'},{tagName:'TEXTAREA'},{tagName:'SELECT'},{tagName:'DIV',isContentEditable:true}]){
 keyDocument.activeElement=focused;for(const key of ['Escape','1','2','Enter'])assert.deepEqual(press(key),{actions:[],prevented:false},'Typing/select controls stay protected');
}
keyDocument.activeElement={tagName:'INPUT',type:'checkbox'};keyGame.hidden=true;assert.deepEqual(press('2'),{actions:[],prevented:false});
console.log('PASS actual keyboard handler: checkbox/radio Escape and document shortcuts work; Space/Tab/Enter stay native; text, number, range, select, textarea and editable content remain protected.');
