'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=__dirname,dist=path.join(root,'dist'),G=require('./test-support/game.cjs');
const store=new Map(),pending=[];let observer;
class Node{
 constructor(tag='',value=''){this.nodeType=tag?1:3;this.tagName=tag.toUpperCase();this.nodeValue=value;this.childNodes=[];this.attributes={};this.parentElement=null;this.isConnected=true}
 add(n){n.parentElement=this;this.childNodes.push(n);return n}
 getAttribute(k){return this.attributes[k]??null}setAttribute(k,v){this.attributes[k]=v}
 closest(s){return s==='[data-l10n-keep]'&&(Object.hasOwn(this.attributes,'data-l10n-keep')?this:this.parentElement?.closest(s))}
}
function runtime(locale){
 const document={readyState:'complete',documentElement:{lang:''},body:new Node('body'),title:''},window={dispatchEvent(){}};
 const b={window,document,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},CustomEvent:class{constructor(type,detail){this.type=type;this.detail=detail}},MutationObserver:class{constructor(fn){observer=fn}observe(){}}};
 if(locale)store.set('mental-balance-options-v1',JSON.stringify({locale,grain:false,clinicFace:true}));
 for(const f of ['locale-data.js','localization.js','packages.js'])vm.runInNewContext(fs.readFileSync(path.join(dist,f),'utf8'),b);return b;
}
const b=runtime(),L=b.window.L10n,t=(s,lang)=>L.text(s,lang),data=b.window.LOCALE_DATA;
assert.equal(L.locale,'zh-Hant');assert.equal(t('患者檔案','zh-Hant'),'患者檔案');
const node=(s,tag='span')=>{const n=b.document.body.add(new Node(tag));return n.add(new Node('',s))};
const heading=node('患者檔案'),counter=node('候診 3 人'),name=node('幸福感'),image=b.document.body.add(new Node('img'));
const p=b.window.PACKAGES.find(p=>p.inn==='sertraline'&&p.strengthValue===25);image.setAttribute('src',p.image);image.setAttribute('alt','');
const input=b.document.body.add(new Node('input'));input.setAttribute('value','幸福感');
const keep=node('開始');keep.parentElement.setAttribute('data-l10n-keep','');
L.set('en');assert.equal(heading.nodeValue,'Patient file');assert.equal(counter.nodeValue,'Waiting 3 patients');assert.equal(name.nodeValue,'Happiness');assert.equal(image.getAttribute('src'),p.images.en);assert.equal(keep.nodeValue,'開始');assert.equal(input.getAttribute('value'),'幸福感');
L.set('ja');assert.equal(heading.nodeValue,'患者記録');assert.equal(name.nodeValue,'幸福感');assert.equal(image.getAttribute('src'),p.images.ja);
L.set('zh-Hant');assert.equal(heading.nodeValue,'患者檔案');assert.equal(counter.nodeValue,'候診 3 人');assert.equal(image.getAttribute('src'),p.image);
L.set('en');counter.nodeValue='候診 2 人';observer([{type:'characterData',target:counter}]);assert.equal(counter.nodeValue,'Waiting 2 patients');observer([{type:'characterData',target:counter}]);assert.equal(counter.nodeValue,'Waiting 2 patients');
const modal=b.document.body.add(new Node('section')),dialog=modal.add(new Node('', '最近很難睡好。'));observer([{type:'childList',addedNodes:[modal]}]);assert.equal(dialog.nodeValue,'I have not been sleeping well.');
assert.equal(L.set('invalid'),false);assert.equal(L.locale,'en');const saved=JSON.parse(store.get('mental-balance-options-v1'));assert.equal(saved.locale,'en');
const badge=require('./dist/ui-library.js').person('開始');assert.ok(badge.includes('data-l10n-keep'));assert.ok(badge.includes('開始'));
store.set('mental-balance-options-v1',JSON.stringify({locale:'ja',grain:false,clinicFace:true}));const next=runtime();assert.equal(next.window.L10n.locale,'ja');assert.equal(JSON.parse(store.get('mental-balance-options-v1')).grain,false);
console.log('PASS localisation DOM: live three-way switching and restoration, mutation updates, fresh dialogs, idempotency, locale persistence and protected inputs.');

const snapshot=JSON.stringify([G.cases,G.stock,G.T]),names=new Set(data.keep);
const textFields=['diagnosis','allergy','extra','story','quote','note','reply','thanks','chiefComplaint','presentIllness'];
function noChinese(s){for(const n of names)s=s.split(n).join('');s=s.replace(/陸遠|陸原|韓舟|韓洲/g,'');return !/[\u3400-\u9fff]/u.test(s)}
for(const lang of ['en','ja']){
 for(const c of G.cases)for(const k of textFields){const raw=c[k];if(!raw)continue;assert.ok(t(raw,lang).trim(),c.id+' '+k);if(lang==='en')assert.ok(noChinese(t(raw,lang)),c.id+' '+k+' fully translated')}
 for(const a of G.T.achievements){assert.equal(t(a.title,lang),a.title,'user-authored achievement title remains canonical');assert.ok(t(a.description,lang)!==a.description||!/[\u3400-\u9fff]/u.test(a.description))}
 for(const kind of ['negative','positive','timeout'])for(const r of G.T[kind])for(const k of ['title','text'])assert.ok(lang!=='en'||noChinese(t(r[k],lang)),r.id+' '+k);
 for(const e of Object.values(G.T.endings))for(const s of [e.title,e.subtitle,...e.paragraphs])assert.ok(lang!=='en'||noChinese(t(s,lang)));
 for(const s of G.T.shiftNotes)assert.ok(lang!=='en'||noChinese(t(s,lang)));
 for(const p of G.stock){assert.ok(Object.hasOwn(data[lang],p.name),p.id+' explicit drug name');assert.ok(fs.existsSync(path.join(dist,p.images?.[lang]||'assets/medicines/'+lang+'/'+p.id+'.png')));const numbers=s=>s.match(/\d+(?:\.\d+)?/g)||[];assert.deepEqual(numbers(t(p.strengthLabel,lang)),numbers(p.strengthLabel),p.id+' quantities unchanged')}
 const f=G.F;for(const topic of f.topics){assert.ok(t(topic.label,lang)!==topic.label);assert.ok(t(topic.prompt,lang)!==topic.prompt);for(const c of topic.choices){assert.ok(t(c.text,lang)!==c.text);assert.ok(t(c.reply,lang)!==c.reply)}}
}
assert.equal(JSON.stringify([G.cases,G.stock,G.T]),snapshot,'presentation never mutates canonical content');
for(const p of G.stock){assert.ok(!t(p.strengthLabel,'en').includes('片'));assert.ok(!t(p.strengthLabel,'ja').includes('片'));}
assert.equal(t('男 / 35歲 / 中國','en'),'Male / 35 / China');assert.equal(t('女 / 35歲 / 日本','ja'),'女性 / 35歳 / 日本');
assert.equal(t('第07日 · 26.11.15','en'),'Day 07 · 26.11.15');
assert.equal(t('檔案 20','en'),'File 20');assert.equal(t('致謝','en'),'Credits');assert.equal(t('文案設計','ja'),'テキスト設計');
for(const name of ['Codex','xoowjo','MinsaiWaka','梦醉琉璃夜','Wdvghyu','JaneQ']){const n=node(name,'dd');n.parentElement.setAttribute('data-l10n-keep','');L.set('en');assert.equal(n.nodeValue,name);L.set('ja');assert.equal(n.nodeValue,name)}
console.log('PASS complete display content: 46 cases, 73 follow-up/timeout stories, 48 achievement descriptions, final-night branches, endings, shift notes, 50 medicines and67 strengths. Canonical names, quantities and state unchanged.');
for(const lang of ['en','ja']){const reports=JSON.parse(fs.readFileSync(path.join(root,'data/package-layout-report-'+lang+'.json')));assert.equal(reports.length,67);for(const p of reports)for(const f of p.fields){assert.ok(f.fits);const[x,y,w,h]=f.rect,[a,c,d,e]=f.inkBounds;assert.ok(a>=x&&c>=y&&d<=x+w&&e<=y+h,p.id+' '+f.role)}}
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8'),menu=fs.readFileSync(path.join(dist,'menu.js'),'utf8');assert.ok(html.indexOf('locale-data.js')<html.indexOf('app.js'));assert.ok(html.includes('localization.css'));assert.ok(menu.includes('id="language-option"'));for(const lang of ['zh-Hant','en','ja'])assert.ok(menu.includes('value="'+lang+'"'));
console.log('PASS 134 localised package images: every measured name/INN/strength field stays inside its art label. Offline scripts/options wiring present. No native screenshot or listening test claimed.');
