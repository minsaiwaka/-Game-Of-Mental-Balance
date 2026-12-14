'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),G=require('./test-support/game.cjs'),UI=require('./dist/ui-library.js');
const root=__dirname,html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8'),source=fs.readFileSync(path.join(root,'dist/app.js'),'utf8');
const extract=name=>{const a=source.indexOf(' function '+name+'('),b=source.indexOf('\n function ',a+2);assert.ok(a>=0);return source.slice(a,b<0?source.length:b)};
// Unlike an ID-map stub, textContent on a parent actually removes its children.
const nodes=new Map(),all=[],stack=[];
class Node{constructor(tag,id){this.tagName=tag.toUpperCase();this.id=id;this.children=[];this.attrs={};this._text='';this.isConnected=true;this.hidden=false;this.classList={toggle(){}}}set textContent(v){for(const c of this.children)c.disconnect();this.children=[];this._text=String(v)}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}disconnect(){this.isConnected=false;for(const c of this.children)c.disconnect()}set innerHTML(v){this.textContent='';this._html=v}get innerHTML(){return this._html||''}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}getContext(){return{clearRect(){}}}}
for(const token of html.split('<script')[0].match(/<[^>]+>|[^<]+/g)||[]){if(token.startsWith('</')){stack.pop();continue}if(token.startsWith('<!'))continue;if(token[0]==='<'){const tag=/^<([\w-]+)/.exec(token)?.[1];if(!tag)continue;const id=/\bid="([^"]+)"/.exec(token)?.[1],n=new Node(tag,id);if(stack.length)stack.at(-1).children.push(n);all.push(n);if(id)nodes.set('#'+id,n);if(!/^(meta|link|img|input|br|hr|image)$/i.test(tag)&&!token.endsWith('/>'))stack.push(n)}else if(stack.length)stack.at(-1)._text+=token}
const $=key=>{const n=nodes.get(key);return n?.isConnected?n:null};
const descendants=node=>node.children.flatMap(child=>[child,...descendants(child)]);
const title=$('#title-screen');
assert.ok(!descendants(title).some(node=>node.tagName==='IMG'));
for(const id of ['title-start','title-history','title-achievements','title-options','title-credits','title-exit'])assert.ok(descendants(title).includes($('#'+id)));
assert.ok(!html.includes('scene-light-text')&&!source.includes('scene-light-text'));
const paperScroll=['dossier','prescription'].map(id=>$('#'+id).children[1]);
for(const [i,id] of ['dossier','prescription'].entries()){
 const [header,body]=$('#'+id).children;
 assert.equal(header.tagName,'HEADER');
 assert.ok(descendants(header).includes($('#'+id+'-detail')));
 assert.ok(descendants(body).includes($(i?'#rx-lines':'#patient-illness')));
}
assert.ok($('#prescription').children.includes($('#checklist')));
const checks=[{value:'identity'},{value:'allergy'},{value:'complete'}];
const s=G.make(42),env={window:{},patientMark:UI.esc,C:G.C,s,GameUI:UI,esc:UI.esc,bySku:new Map(G.stock.map(p=>[p.sku,p])),$,$$:q=>q==='#checklist input'?checks:q==='#documents .paper-scroll'?paperScroll:[],MusicDirector:{setScene(){}},Scene:{setShift(){},setPresent(){},setPatient(){},drawPortrait(){}},NarrativeUI:{questionPortrait(){}},audioScene:()=> 'day',renderTray(){},stats(){},syncLock(){},tick(){}};
vm.createContext(env);vm.runInContext(['render','resetWorkbench','beginPatient'].map(extract).join('\n'),env);
const routineNotes=new Set(['按已確認的教學藥品單調配。','按已確認的藥品單調配。','會診單與檔案需同時核對。','請核對包裝數量。','僅核對本張已確認的調配單。','本關為已確認的教學組合，非治療建議。','請按單核對盒數。','按單核對。','請核對藥名與包裝數量。','已確認的教學調配單。','依已確認的教學單據調配封裝藥品。']);
for(let i=0;i<162;i++){
 s.chapter=Math.floor(i/6);s.cursor=i%6;s.phase='intro';env.render();
 for(const id of ['patient-occupation','patient-marital','patient-inquiry'])assert.ok($('#'+id),'Cleared parent removed '+id);
 assert.ok($('#patient-inquiry').textContent.trim(),'Inquiry caption removed');
 s.phase='playing';const p=G.C.patient(s);env.render();assert.equal($('#patient-name').textContent,p.name);assert.equal($('#documents').inert,false);
 assert.ok(paperScroll.every(body=>body.scrollTop===0));
 paperScroll.forEach(body=>body.scrollTop=45);env.render();assert.ok(paperScroll.every(body=>body.scrollTop===45));
 assert.ok($('#patient-meta').textContent.trim());assert.ok($('#patient-occupation').textContent.includes(p.occupation));assert.ok($('#patient-marital').textContent.includes(p.maritalStatus));
 for(const id of ['patient-complaint','patient-illness','patient-diagnosis','patient-allergy','patient-story','rx-number','rx-date','rx-doctor','rx-signature','rx-note'])assert.ok($('#'+id).textContent.trim(),`${i}: empty ${id}`);
 assert.equal(Boolean($('#rx-note').hidden),!p.note||routineNotes.has(p.note),`${i}: clinical note hidden or routine boilerplate exposed`);
 assert.ok($('#rx-lines').innerHTML.includes('rx-line'));
 for(const phase of ['receipt','transition','chapterEnd']){
  s.phase=phase;env.render();assert.equal($('#documents').inert,true);assert.equal($('#patient-name').textContent,'');assert.equal($('#rx-lines').innerHTML,'');
  assert.ok($('#patient-occupation'));assert.ok($('#patient-marital'));assert.ok($('#patient-inquiry').textContent.trim());
 }
}
assert.ok(!html.includes('paper-dock')&&!source.includes('PaperDock'));
const oldCampaign=G.make(71), pack=G.stock[0];
Object.assign(env,{s:oldCampaign,tray:{},cabinetOpen:false,renderCabinet(){},rawClose(){},save(){},resumeClock(){}});
env.beginPatient();
const arrived=G.C.patient(oldCampaign);assert.equal($('#patient-name').textContent,arrived.name);assert.ok($('#rx-lines').innerHTML.includes('rx-line'));
oldCampaign.workbench={patientId:arrived.id,tray:{[pack.sku]:2},cabinetOpen:true,checks:['identity'],shelfScroll:35,drawn:{dossier:false,prescription:false}};
env.resetWorkbench(true);
assert.equal($('#documents').inert,false);assert.equal($('#patient-id').textContent,arrived.id);assert.ok($('#rx-lines').innerHTML.includes('rx-line'));
assert.equal(env.tray[pack.sku],2);assert.equal(checks[0].checked,true);assert.equal($('#shelves').scrollTop,35);
// Ordinary and terminal trays share row markup but expose their own controls and dose labels.
const items={scrollTop:70,innerHTML:''};
UI.paintTray(items,{[pack.sku]:2},()=>pack);
assert.ok(items.innerHTML.includes('data-remove')&&items.innerHTML.includes('tray-pack-thumb')&&items.innerHTML.includes('<b>×2</b>'));
UI.paintTray(items,{[pack.sku]:1},()=>pack,{doseLabel:()=> '10 mg',final:true});
assert.ok(items.innerHTML.includes('data-self-remove')&&items.innerHTML.includes('10 mg')&&!items.innerHTML.includes(UI.form(pack)));
assert.equal(items.scrollTop,70);
const notes=require('./dist/medicine-notes.js').data;assert.equal(Object.keys(notes).length,50);for(const lang of ['zh','en','ja']){assert.equal(new Set(Object.values(notes).map(n=>n[lang])).size,50);for(const n of Object.values(notes)){assert.ok(n[lang].length>20);assert.ok(n.source.startsWith('https://'));assert.equal(n.checked,'2026-10-21')}}
assert.ok(!source.includes(`$$('[id^="patient-"]')`));assert.ok(source.includes('Math.floor(Date.now()/720)'));assert.ok(!source.includes('if(n)n.textContent=C.PER'));
const css=fs.readFileSync(path.join(root,'dist/experience.css'),'utf8'),splash=fs.readFileSync(path.join(root,'dist/splash.js'),'utf8');assert.ok(css.includes('#brand-splash.ready .brand-signature'));assert.ok(!css.includes('#brand-splash.ready #brand-splash'));assert.ok(!css.includes('.medicine>b,#stage .medicine>small{display:none}'));assert.ok(splash.includes('setTimeout(finish,4200)'));assert.ok(!splash.includes("addEventListener('click'"));assert.ok(!html.includes('id="title-studio"'));assert.ok(html.includes('<p data-l10n-keep>PASSERIFORMES</p>'));
const fonts=fs.readFileSync(path.join(root,'dist/fonts.css'),'utf8'),covered=new Set();for(const m of fonts.matchAll(/U\+([\dA-F]+)(?:-([\dA-F]+))?/g)){for(let n=parseInt(m[1],16),end=parseInt(m[2]||m[1],16);n<=end;n++)covered.add(n)}
const missing=new Set();for(const f of fs.readdirSync(path.join(root,'dist')))if(/\.(js|css|html)$/.test(f))for(const ch of fs.readFileSync(path.join(root,'dist',f),'utf8'))if(ch.codePointAt(0)>=128&&!/\s/u.test(ch)&&!covered.has(ch.codePointAt(0)))missing.add(ch);
assert.deepEqual([...missing],[],'Authored characters outside bundled outline coverage');for(const ch of '墊囊喹唑酞')assert.ok(covered.has(ch.codePointAt(0)));
console.log('PASS UI regressions: 162 document refreshes across handover phases preserve child elements and all fields; 50 unique sourced notes in three languages; pixel outline coverage of all authored source text; cabinet labels, ticket animation and timed uppercase startup logo.');

for(const f of fs.readdirSync(path.join(root,'dist')))if(f.endsWith('.css'))assert.ok(!fs.readFileSync(path.join(root,'dist',f),'utf8').includes('#stage .medicine>b,#stage .medicine>small{display:none}'),'A later stylesheet hides medicine labels: '+f);assert.ok(source.includes('class="medicine-label"'));assert.ok(source.includes('class="medicine-name"'));assert.ok(source.includes('class="medicine-strength"'));
assert.ok(!html.includes('id="shift-label"')&&html.includes('<nav class="workbench-tools">'));
assert.ok($('#pause-btn')&&$('#title-screen'));
const medicine=G.stock[0];let detail='';
const drugEnv={window:{},packages:[medicine],GameUI:UI,esc:UI.esc,
 MedicationNotes:{get:()=>({zh:'留意嗜睡。',source:'https://example.com/note',extraSource:'https://example.com/pack'})},
 KNOWLEDGE_BASE:{},open:html=>{detail=html},$:()=>({}),archive(){}};
vm.createContext(drugEnv);
vm.runInContext(extract('drug'),drugEnv);
drugEnv.drug({id:medicine.ingredientId,name:medicine.name,usage:'用於遊戲中的藥物分類。',usageSource:'https://example.com/guide'});
assert.ok(detail.includes('留意嗜睡。')&&detail.includes(medicine.strengthLabel));
assert.ok(!/<a\s|https:\/\//.test(detail),'The drug detail does not render source links');
